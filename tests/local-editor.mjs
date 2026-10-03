import fs from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {startPreview} from '../scripts/preview.mjs';
const require=createRequire(import.meta.url);
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const fixture=path.resolve('test-results/local-editor-fixture-'+Date.now());
const route='/Tread_And_Traverse/docs/sample.ru.html';
const source='---\nlang: ru\n---\n# Пример\n\nИсходный абзац с **жирным** текстом.\n';
await fs.mkdir(path.join(fixture,'docs'),{recursive:true});
await fs.mkdir(path.join(fixture,'_site/docs'),{recursive:true});
await fs.mkdir(path.join(fixture,'scripts/local-editor'),{recursive:true});
for(const name of ['client.js','style.css','review.js','review.css'])await fs.copyFile('scripts/local-editor/'+name,path.join(fixture,'scripts/local-editor',name));
await fs.writeFile(path.join(fixture,'docs/sample.ru.md'),source);
await fs.writeFile(path.join(fixture,'_site/docs/sample.ru.html'),`<!doctype html><html lang="ru"><head><meta charset="utf-8"><style>body{font:16px system-ui;margin:40px;background:#111;color:#eee}article{max-width:800px}td,th{padding:15px;border:1px solid #444}table{border-collapse:collapse}</style></head><body><article data-doc-article>
<h1 id="title">Пример</h1><p>Исходный абзац с <strong>жирным</strong> текстом.</p>
<h2 id="table">Таблица<a class="doc-permalink" href="#table">#</a></h2>
<table><thead><tr><th>Название</th><th>Описание</th></tr></thead><tbody><tr><td><a id="cell"></a>Строка<a class="doc-permalink" href="#cell">#</a></td><td>Значение</td></tr></tbody></table>
<ul><li>Первый пункт<ul><li>Вложенный пункт</li></ul></li></ul><figure><img width="100" height="60" alt="Снимок" src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='100' height='60'%3E%3C/svg%3E"><figcaption><strong>Подпись.</strong> Описание снимка.</figcaption></figure>
</article></body></html>`);
const server=await startPreview(0,{projectRoot:fixture});
const base=server.base.slice(0,-'/Tread_And_Traverse'.length);
const browser=await chromium.launch({headless:true,...(process.platform==='win32'?{channel:'msedge'}:{})});
const page=await browser.newPage({viewport:{width:1428,height:1000}});
const errors=[];page.on('pageerror',error=>errors.push(error.message));
const report={passed:false,checks:[]};
try{
 await page.goto(base+route);await page.getByRole('button',{name:'Редактировать',exact:true}).waitFor();
 await page.waitForFunction(()=>!document.querySelector('.local-editor__primary').disabled);
 assert.equal(await page.locator('.local-editor-block').count(),10);
 await page.getByRole('button',{name:'Редактировать',exact:true}).click();
 const paragraph=page.locator('article > p .local-editor-block');
 await paragraph.fill('Мой новый абзац');
 await paragraph.evaluate(element=>{const range=document.createRange();range.selectNodeContents(element);const selection=getSelection();selection.removeAllRanges();selection.addRange(range);element.focus();});
 await page.getByRole('button',{name:'Жирный',exact:true}).click();
 assert.equal(await paragraph.locator('b,strong').count(),1);
 await page.getByRole('button',{name:'Ссылка',exact:true}).click();
 await page.locator('.local-editor__dialog input').fill('https://example.com/instruction');
 await page.getByRole('button',{name:'Применить',exact:true}).click();
 assert.equal(await paragraph.locator('a').getAttribute('href'),'https://example.com/instruction');
 await page.locator('tbody td').nth(1).locator('.local-editor-block').fill('Новое значение таблицы');
 await page.locator('figcaption .local-editor-block').fill('Новая подпись');
 await page.getByRole('button',{name:'Сохранить черновик',exact:true}).click();
 await page.getByText('Черновик сохранён. Напиши в чате «дофинализируй мои правки».',{exact:true}).waitFor();
 const saved=JSON.parse(await fs.readFile(path.join(fixture,'.local-edits/drafts/sample.ru.json'),'utf8'));
 assert.equal(saved.edits.length,3);assert(saved.edits[0].suggestedMarkdown.includes('**'));
 assert.equal(await fs.readFile(path.join(fixture,'docs/sample.ru.md'),'utf8'),source);
 report.checks.push('rich-text-link-table-caption-durable-save-source-unchanged');
 await page.reload();await page.getByText('Сохранённый черновик открыт.',{exact:true}).waitFor();
 assert.equal(await paragraph.textContent(),'Мой новый абзац');
 assert.equal(await page.locator('tbody td').nth(1).locator('.local-editor-block').textContent(),'Новое значение таблицы');
 assert.equal(await page.locator('#cell').count(),1);assert.equal(await page.locator('h2 > .doc-permalink').count(),1);
 assert.equal(await page.locator('ul ul li').textContent(),'Вложенный пункт');
 report.checks.push('reload-with-markup-anchors-and-nested-list-preserved');
 await page.getByRole('button',{name:'Редактировать',exact:true}).click();await paragraph.fill('Несохранённая версия');
 await page.getByRole('button',{name:'Отменить',exact:true}).click();assert.equal(await paragraph.textContent(),'Мой новый абзац');
 report.checks.push('cancel-restores-saved-draft');
 await page.getByRole('button',{name:'Редактировать',exact:true}).click();await paragraph.fill('Восстановить после закрытия');
 await page.evaluate(()=>window.onbeforeunload=null);page.once('dialog',dialog=>dialog.accept());await page.reload();
 await page.getByText('Несохранённые правки восстановлены.',{exact:true}).waitFor();assert.equal(await paragraph.textContent(),'Восстановить после закрытия');
 await page.getByRole('button',{name:'Отменить',exact:true}).click();report.checks.push('unsaved-session-recovery');
 const token=await page.locator('script[data-token]').getAttribute('data-token');
 const doc=await (await fetch(base+'/Tread_And_Traverse/__editor/document?page='+encodeURIComponent(route))).json();
 const payload={page:route,title:'Пример',sourceHash:doc.sourceHash,renderedHash:doc.renderedHash,revision:doc.draft.revision,edits:doc.draft.edits};
 const post=(body,origin=base,auth=token)=>fetch(base+'/Tread_And_Traverse/__editor/draft',{method:'POST',headers:{'Content-Type':'application/json','Origin':origin,'X-Local-Editor-Token':auth},body:JSON.stringify(body)});
 assert.equal((await post(payload,'https://foreign.example')).status,403);assert.equal((await post(payload,base,'invalid')).status,403);
 assert.equal((await post({...payload,page:'/Tread_And_Traverse/docs/../../outside.html'})).status,400);
 const newer=await post(payload);assert.equal(newer.status,200);
 assert.equal((await post(payload)).status,409);
 assert.equal((await fs.readdir(path.join(fixture,'.local-edits/history/sample.ru'))).length,1);
 await fs.appendFile(path.join(fixture,'docs/sample.ru.md'),'\nИзменение на диске.\n');
 const newRevision=(await newer.json()).revision;
 assert.equal((await post({...payload,revision:newRevision})).status,409);
 report.checks.push('origin-token-path-concurrent-save-source-conflict-and-history');
 for(const width of [1428,760,390]){
  await page.setViewportSize({width,height:844});
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  const bounds=await page.locator('.local-editor').boundingBox();assert(bounds.x>=0&&bounds.x+bounds.width<=width);
 }
 report.checks.push('responsive-editor-toolbar');
 const actual=await startPreview(0);
 try{
  for(const name of ['track-physics-solver.ru','track-manual-integration.ru','track-settings-reference.ru','track-diagnostics-reference.ru','track-blueprint-nodes.ru','track-blueprint-nodes.en']){
   await page.setViewportSize({width:1428,height:1100});await page.goto(actual.base+'/docs/'+name+'.html');
   await page.waitForFunction(()=>document.querySelector('.local-editor__primary')&&!document.querySelector('.local-editor__primary').disabled);
   const original=await fs.readFile('_site/docs/'+name+'.html','utf8');
   const sameText=await page.evaluate(html=>{
    const clean=root=>{const copy=root.cloneNode(true);copy.querySelectorAll('.doc-permalink,.mobile-table-label,[data-search-ignore]').forEach(e=>e.remove());return copy.textContent.replace(/\s+/g,' ').trim();};
    return clean(new DOMParser().parseFromString(html,'text/html').querySelector('[data-doc-article]'))===clean(document.querySelector('[data-doc-article]'));
   },original);assert(sameText,name+' article content changed while preparing editor');
   const editing=page.locator('.local-editor button').filter({hasText:/^(Редактировать|Edit page)$/});await editing.click();
   assert(await page.locator('.local-editor-block[contenteditable="true"]').count()>15);
   if(name==='track-blueprint-nodes.ru')assert.equal(await page.locator('.bp-native-shot').count(),26);
   for(const width of [1428,390]){
    await page.setViewportSize({width,height:1100});assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),name+' editor overflow at '+width);
    if(name==='track-physics-solver.ru')await page.screenshot({path:'test-results/local-editor-page-'+width+'.png'});
   }
   await page.locator('.local-editor button').filter({hasText:/^(Отменить|Cancel)$/}).click();
  }
  report.checks.push('six-real-doc-pages-text-preservation-native-images-and-desktop-mobile-layout');
 }finally{await new Promise(resolve=>actual.server.close(resolve));}
 assert.deepEqual(errors,[]);report.passed=true;
 await page.screenshot({path:'test-results/local-editor.png',fullPage:true});
}finally{
 await fs.writeFile('test-results/local-editor-report.json',JSON.stringify(report,null,2));
 console.log(JSON.stringify(report));await browser.close();await new Promise(resolve=>server.server.close(resolve));
}
