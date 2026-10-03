import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';

const hash = value => crypto.createHash('sha256').update(value).digest('hex');
const fail = (status, message) => Object.assign(new Error(message), {status});

export function createLocalEditor({projectRoot, siteRoot, prefix}) {
  const token = crypto.randomBytes(24).toString('hex');
  const assetRoot = path.join(projectRoot, 'scripts/local-editor');
  const draftRoot = path.join(projectRoot, '.local-edits');
  const locks = new Map();
  const endpoint = prefix + '/__editor/';

  async function document(page) {
    const match = typeof page === 'string' && page.match(new RegExp('^' + prefix + '/docs/([a-zA-Z0-9_.-]+)\\.html$'));
    if (!match) throw fail(400, 'Недопустимый адрес инструкции.');
    const stem = match[1];
    const source = 'docs/' + stem + '.md';
    const sourcePath = path.join(projectRoot, source);
    const renderedPath = path.join(siteRoot, 'docs', stem + '.html');
    const [sourceBytes, renderedBytes] = await Promise.all([
      fs.readFile(sourcePath).catch(() => { throw fail(404, 'Исходная инструкция не найдена.'); }),
      fs.readFile(renderedPath).catch(() => { throw fail(404, 'Страница не найдена.'); })
    ]);
    return {page, source, sourceHash: hash(sourceBytes), renderedHash: hash(renderedBytes),
      draftPath: path.join(draftRoot, 'drafts', stem + '.json'), stem};
  }

  async function readDraft(file) {
    try { return JSON.parse(await fs.readFile(file, 'utf8')); }
    catch (error) { if (error.code === 'ENOENT') return null; throw error; }
  }

  async function readReview(doc) {
    try {
      const latest=JSON.parse(await fs.readFile(path.join(draftRoot,'review','latest.json'),'utf8'));
      const page=latest.pages?.[doc.page];
      if(latest.version!==1||page?.renderedHash!==doc.renderedHash||typeof page.beforeHtml!=='string'||page.beforeHtml.length>2*1024*1024)return null;
      return {iteration:latest.iteration,beforeHtml:page.beforeHtml,changedImages:page.changedImages||[]};
    } catch { return null; } // Missing/stale review never blocks editing.
  }

  function json(res, status, value) {
    res.writeHead(status, {'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store'});
    res.end(JSON.stringify(value));
  }

  async function body(req) {
    if (!String(req.headers['content-type']).startsWith('application/json')) throw fail(415, 'Нужен JSON.');
    let bytes = 0; const chunks = [];
    for await (const chunk of req) {
      bytes += chunk.length;
      if (bytes > 2 * 1024 * 1024) throw fail(413, 'Черновик слишком большой.');
      chunks.push(chunk);
    }
    try { return JSON.parse(Buffer.concat(chunks).toString('utf8')); }
    catch { throw fail(400, 'Не удалось прочитать черновик.'); }
  }

  function validateEdits(edits) {
    if (!Array.isArray(edits) || edits.length > 1000) throw fail(400, 'Некорректный список правок.');
    const ids = new Set();
    return edits.map(edit => {
      if (!edit || typeof edit.id !== 'string' || !/^[a-zA-Z0-9_-]{1,100}$/.test(edit.id) || ids.has(edit.id)) throw fail(400, 'Некорректный блок.');
      ids.add(edit.id);
      const clean = {id: edit.id};
      for (const key of ['tag', 'location', 'originalHtml', 'editedHtml', 'originalText', 'editedText', 'suggestedMarkdown']) {
        if (typeof edit[key] !== 'string' || edit[key].length > 100000) throw fail(400, 'Некорректное содержимое блока.');
        clean[key] = edit[key];
      }
      return clean;
    });
  }

  async function route(req, res, url) {
    if (!url.pathname.startsWith(endpoint)) return false;
    try {
      const host = new URL('http://' + req.headers.host);
      if (!['127.0.0.1', 'localhost'].includes(host.hostname)) throw fail(403, 'Редактор доступен только локально.');
      const name = url.pathname.slice(endpoint.length);
      if (req.method === 'GET' && ['client.js', 'style.css','review.js','review.css'].includes(name)) {
        const bytes = await fs.readFile(path.join(assetRoot, name));
        res.writeHead(200, {'Content-Type': name.endsWith('.js') ? 'text/javascript; charset=utf-8' : 'text/css; charset=utf-8', 'Cache-Control': 'no-store'});
        res.end(bytes); return true;
      }
      if (req.method === 'GET' && name === 'document') {
        const doc = await document(url.searchParams.get('page'));
        json(res, 200, {page: doc.page, source: doc.source, sourceHash: doc.sourceHash, renderedHash: doc.renderedHash,
          draft: await readDraft(doc.draftPath),review:await readReview(doc)}); return true;
      }
      if (req.method !== 'POST' || name !== 'draft') throw fail(404, 'Неизвестное действие.');
      if (req.headers.origin !== host.origin || req.headers['x-local-editor-token'] !== token) throw fail(403, 'Откройте редактор из локальной страницы.');
      const data = await body(req);
      const doc = await document(data.page);
      const edits = validateEdits(data.edits);
      const previous = locks.get(doc.stem) || Promise.resolve();
      const save = previous.then(async () => {
        const latest = await document(data.page);
        if (data.sourceHash !== latest.sourceHash || data.renderedHash !== latest.renderedHash) throw fail(409, 'Инструкция изменилась на диске. Сохраните свои правки копированием и обновите страницу.');
        const old = await readDraft(doc.draftPath);
        if ((data.revision || null) !== (old?.revision || null)) throw fail(409, 'Черновик сохранён в другом окне. Обновите страницу перед следующей правкой.');
        const draft = {version: 1, page: doc.page, source: doc.source, sourceHash: doc.sourceHash, renderedHash: doc.renderedHash,
          revision: crypto.randomUUID(), savedAt: new Date().toISOString(), title: String(data.title || '').slice(0, 300), edits};
        await fs.mkdir(path.dirname(doc.draftPath), {recursive: true});
        if (old) {
          const history = path.join(draftRoot, 'history', doc.stem);
          await fs.mkdir(history, {recursive: true});
          await fs.writeFile(path.join(history, old.revision + '.json'), JSON.stringify(old, null, 2) + '\n', {flag: 'wx'}).catch(error => { if (error.code !== 'EEXIST') throw error; });
        }
        const temporary = doc.draftPath + '.' + draft.revision + '.tmp';
        await fs.writeFile(temporary, JSON.stringify(draft, null, 2) + '\n');
        await fs.rename(temporary, doc.draftPath);
        return draft;
      });
      locks.set(doc.stem, save.catch(() => {}));
      const saved = await save;
      json(res, 200, {revision: saved.revision, savedAt: saved.savedAt, edits: saved.edits.length});
    } catch (error) { json(res, error.status || 500, {error: error.status ? error.message : 'Не удалось сохранить черновик. Правки остаются на странице.'}); }
    return true;
  }

  function inject(html, page) {
    if (!page.startsWith(prefix + '/docs/') || !page.endsWith('.html')) return html;
    return html.replace('</body>', '<link rel="stylesheet" href="' + endpoint + 'style.css">' +
      '<link rel="stylesheet" href="' + endpoint + 'review.css"><script src="' + endpoint + 'review.js"></script>'+
      '<script src="' + endpoint + 'client.js" data-token="' + token + '" data-prefix="' + prefix + '"></script></body>');
  }

  return {route, inject};
}
