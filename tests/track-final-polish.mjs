import fs from 'node:fs';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import {createRequire} from 'node:module';
import {startPreview} from '../scripts/preview.mjs';

const {chromium} = createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE || 'playwright');
const folder = 'test-results/track-final-polish';
fs.mkdirSync(folder, {recursive: true});
const report = {passed: false, checks: [], layouts: [], contracts: [], screens: [], errors: []};
const files = ['track-chaos-vehicle', 'track-wheel-shape', 'track-ground-contact', 'track-links-motion',
  'track-quality-network', 'track-troubleshooting', 'track-builder-settings', 'track-settings-reference',
  'track-diagnostics-reference', 'track-blueprint-nodes'];
const registry = JSON.parse(fs.readFileSync('_data/unreal_shots.json', 'utf8'));
const {server, base} = await startPreview(0);
const browser = await chromium.launch({headless: true, ...(process.platform === 'win32' ? {channel: 'msedge'} : {})});
const context = await browser.newContext({viewport: {width: 1392, height: 1000}, reducedMotion: 'reduce'});
context.on('page', p => p.on('pageerror', e => report.errors.push(e.message)));
const page = await context.newPage();
const read = p => fs.readFileSync(p, 'utf8');
const sha = v => crypto.createHash('sha256').update(v).digest('hex');
function contract(t) {
  const ids = [...t.matchAll(/\{#([^}]+)\}|<a id="([^"]+)"/g)].map(m => m[1] || m[2]);
  let defaults = false;
  const fields = [], values = [];
  for (const row of t.split('\n').filter(l => l.startsWith('|'))) {
    const cols = row.replace(/\{\{.*?\}\}/g, 'URL').split('|').slice(1, -1).map(c => c.trim());
    if (['Параметр', 'Поле', 'Нода', 'Задача'].includes(cols[0])) defaults = cols[1] === 'По умолчанию';
    if (cols[0]?.includes(String.fromCharCode(96))) {
      fields.push(cols[0]);
      if (defaults) values.push([cols[0], cols[1]]);
    }
  }
  return {ids, fields, values};
}
async function open(name) {
  await page.goto(base + '/docs/' + name + '.ru.html');
  await page.locator('article img').evaluateAll(imgs => Promise.all(imgs.map(async img => {
    img.loading = 'eager'; await img.decode();
  })));
}
async function capture(target, name) {
  const path = folder + '/' + name + '.png';
  await target.screenshot({path});
  report.screens.push(path);
}
async function viewer(id, numbered, highlighted) {
  const link = page.locator('[data-unreal-shot="' + id + '"] .unreal-shot__image').first();
  const [popup] = await Promise.all([page.waitForEvent('popup'), link.click()]);
  await popup.locator('#canvas').waitFor({state: 'visible'});
  const data = registry[id];
  assert.equal(await popup.locator('#annotations circle').count(), numbered ? data.callouts.length : 0);
  assert.equal(await popup.locator('#annotations rect').count(), highlighted ? data.highlights.length : 0);
  if (numbered) {
    assert.deepEqual(await popup.locator('#annotations text').allTextContents(),
      data.callouts.map((m, i) => String(m.number ?? i + 1)));
  }
  assert((await popup.locator('#original').getAttribute('href')).endsWith(data.image));
  for (const width of [1392, 390]) {
    await popup.setViewportSize({width, height: width === 390 ? 844 : 1000});
    await popup.locator('#fit').click();
    await popup.waitForFunction(() => {
      const c = document.getElementById('canvas').getBoundingClientRect();
      const v = document.getElementById('viewport').getBoundingClientRect();
      return c.width > 0 && c.right <= v.right + 1 && c.bottom <= v.bottom + 1;
    });
    const aligned = await popup.evaluate(() => {
      const i = document.getElementById('shot').getBoundingClientRect();
      const s = document.getElementById('annotations').getBoundingClientRect();
      return ['x', 'y', 'width', 'height'].every(k => Math.abs(i[k] - s[k]) < .1)
        && document.documentElement.scrollWidth <= innerWidth;
    });
    assert(aligned, id + ': overlay/image bounds at ' + width);
    if (id === 'five-show-plugin-content' || id === 'reader-solver-fields') {
      await capture(popup, id + '-' + width);
    }
  }
  await popup.locator('#actual').click();
  const size = await popup.locator('#canvas').boundingBox();
  assert.equal(size.width, data.width);
  assert.equal(size.height, data.height);
  assert.equal(await popup.locator('#actual').getAttribute('aria-pressed'), 'true');
  report.checks.push(id + ': separate tab retains exact markers/highlights; fitted desktop/mobile and 100%');
  await popup.close();
}
try {
  if (process.argv[2]) {
    const baseline = JSON.parse(read(process.argv[2]));
    for (const [file, before] of Object.entries(baseline.contracts)) {
      const after = contract(read(file));
      assert.deepEqual(before.ids.filter(id => !after.ids.includes(id)), [], file + ': removed anchor');
      if (/settings|reference|nodes/.test(file)) {
        assert.deepEqual(after.fields, before.fields, file + ': changed field/node names');
        assert.deepEqual(after.values, before.values, file + ': changed defaults');
      }
      report.contracts.push(file);
    }
    const b = baseline.preservation;
    for (const [file, hash] of Object.entries(b.english)) assert.equal(sha(fs.readFileSync('docs/' + file)), hash, file);
    const pngs = fs.readdirSync('assets/images/unreal').filter(f => f.endsWith('.png')).sort()
      .map(f => [f, sha(fs.readFileSync('assets/images/unreal/' + f))]);
    assert.equal(pngs.length, b.imageCount);
    assert.equal(sha(pngs.map(p => p.join(':')).join('\n')), b.imageHash);
    assert.equal(sha(fs.readFileSync('_data/unreal_shots.json')), b.captionHash);
    report.preservation = {nativePngs: pngs.length, englishPages: Object.keys(b.english).length, registryUnchanged: true};
  }

  const own = read('docs/track-manual-integration.ru.md');
  const end = own.indexOf('### Другой борт');
  assert(end > own.indexOf("id='reader-auto-output'"));
  assert(end < own.indexOf('## 5. Запуск и проверка'));
  assert(!own.slice(0, end).includes('_R'));
  assert(!own.includes('адаптация готовой машины'));
  assert(!own.includes('следующем расчёте'));
  assert(own.includes('При запуске **Play**') || own.includes('При запуске Play'));
  await open('track-manual-integration');
  const optional = page.locator('article > p').filter({hasText: 'Если используется другой способ анимации'});
  assert.equal(await optional.locator('a[href$="#animated-bones"]').count(),1);
  assert.equal(await optional.locator('a[href$="#animation-blueprint-results"]').count(),1);
  const source = page.locator('#builder-source + p');
  assert((await source.innerText()).includes('TrackSpline_L'));
  report.checks.push('seven Start comments: linked AnimBP caveat, left-side-only setup, concrete startup, other side after complete Builder/ISM setup');

  await viewer('reader-solver-fields', true, false);
  await open('track-demo-play');
  await viewer('reader-content-browser', false, true);
  await viewer('five-show-plugin-content', false, true);
  await open('track-manual-integration');
  await viewer('reader-debug-panzer', true, false);
  const invalid = await context.newPage();
  await invalid.goto(base + '/unreal-shot.html?id=unknown-id&highlighted=1');
  await invalid.getByRole('alert').waitFor();
  assert((await invalid.getByRole('alert').innerText()).includes('Снимок не найден'));
  assert.equal(await invalid.locator('#canvas:visible').count(), 0);
  await invalid.close();

  for (const file of files) {
    await open(file);
    for (const width of [1392, 390]) {
      await page.setViewportSize({width, height: width === 390 ? 844 : 1000});
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), file + ': overflow ' + width);
      report.layouts.push({page: file, width});
      if (['track-ground-contact', 'track-quality-network', 'track-blueprint-nodes'].includes(file)) {
        await page.evaluate(() => scrollTo(0, 0));
        await capture(page, file + '-' + width);
      }
    }
  }
  await open('track-manual-integration');
  await page.locator('#other-side').evaluate(el => scrollTo(0, el.getBoundingClientRect().top + scrollY - 130));
  await capture(page, 'other-side-390');
  await open('track-diagnostics-reference');
  await page.setViewportSize({width: 1392, height: 1000});
  await page.locator('[data-unreal-shot="reader-debug-panzer"]').scrollIntoViewIfNeeded();
  await capture(page, 'diagnostics-1392');
  assert.deepEqual(report.errors, []);
  report.passed = true;
} finally {
  fs.writeFileSync(folder + '/report.json', JSON.stringify(report, null, 2) + '\n');
  await browser.close();
  server.close();
}
console.log(JSON.stringify({passed: report.passed, checks: report.checks.length,
  layouts: report.layouts.length, contracts: report.contracts.length, preservation: report.preservation}));
