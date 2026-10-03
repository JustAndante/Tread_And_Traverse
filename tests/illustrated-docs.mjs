import fs from 'node:fs';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {startPreview} from '../scripts/preview.mjs';
const require=createRequire(import.meta.url);
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const shots=JSON.parse(fs.readFileSync('_data/unreal_shots.json','utf8'));
const files=fs.readdirSync('docs').filter(f=>/\.(en|ru)\.md$/.test(f));
const uses=new Map();
function expandIncludes(text,lang,parents=[]){
  // The bone explanation has intentionally been revised only in Russian.
  text=text.replace(/{% if page.lang == 'ru' %}([\s\S]*?){% else %}([\s\S]*?){% endif %}/g,(_,ru,en)=>lang==='ru'?ru:en)
    .replace(/{% unless page.lang == 'ru' %}([\s\S]*?){% endunless %}/g,(_,en)=>lang==='ru'?'':en);
  return text.replace(/{%\s*include\s+([\w.-]+)\s*%}/g,(tag,file)=>{
    if(parents.includes(file))throw new Error('Recursive include: '+file);
    return expandIncludes(fs.readFileSync('_includes/'+file,'utf8'),lang,[...parents,file]);
  });
}
for(const file of files) {
  const ids=[...expandIncludes(fs.readFileSync(`docs/${file}`,'utf8'),file.endsWith('.ru.md')?'ru':'en').matchAll(/unreal-shot\.html id='([^']+)'/g)].map(m=>m[1]);
  if(ids.length) uses.set(file,ids);
  for(const id of ids) assert(shots[id],`${file}: missing image ${id}`);
}
for(const [id,shot] of Object.entries(shots)) {
  const png=fs.readFileSync('.'+shot.image);
  assert.equal(crypto.createHash('sha256').update(png).digest('hex'),shot.sha256,`${id}: original image changed`);
  assert.equal(png.readUInt32BE(16),shot.width);
  assert.equal(png.readUInt32BE(20),shot.height);
  assert(shot.asset.startsWith('/Game/')||shot.asset.startsWith('/TrackSplineBuilder/')||(shot.kind==='class-defaults'&&/^\/Script\/\w+\.Default__\w+$/.test(shot.asset))||(shot.kind==='pluginbrowser'&&/^[A-Z]:\/.*\/Plugins\/.*\.uplugin$/.test(shot.asset)),`${id}: missing native asset/default-object/plugin-descriptor provenance`);
  if(shot.kind==='pluginbrowser')assert(fs.existsSync(shot.asset)&&shot.enabled===true&&shot.plugin&&shot.nativeCapture.includes('Plugins browser'),`${id}: missing actual enabled-plugin evidence`);
  assert(/^\d{4}-\d{2}-\d{2}$/.test(shot.date),`${id}: invalid capture date`);
  assert(shot.ru.title && shot.en.title && typeof shot.ru.text==='string' && shot.en.text);
  assert(shot.archived===true||[...uses.values()].some(ids=>ids.includes(id)),`${id}: unused image without explicit archive status`);
}
for(const [file,ids] of uses) {
  const pair=file.replace(/\.(en|ru)\.md$/,(_,lang)=>`.${lang==='ru'?'en':'ru'}.md`);
  const ruOnly=new Set(['five-panzer-wheel-debug','five-solver-source-mesh','five-content-folders','five-panzer-assets','five-shared-meshes','five-panzer-isometric','five-panzer-mesh-isometric','five-mesh-track-isometric','five-mesh-connector-isometric','five-mesh-t80hull-isometric','five-input-assets','five-show-plugin-content','five-level-isometric','five-demo-current-ui']);
  if(file.startsWith('track-chaos-vehicle'))ruOnly.add('five-master-components');
  const omittedFromRu = file.startsWith('track-manual-integration') || file.startsWith('track-own-pawn-solver') ? new Set(['five-variant-solver','five-example-builder'])
    : file.startsWith('track-five-examples') ? new Set(['five-variant-solver','five-master-components','five-example-builder'])
    : file.startsWith('track-settings-reference') ? new Set(['five-track-startup'])
    : file.startsWith('track-demo-play') ? new Set(['five-demo-pie']) : new Set();
  const shared = list => list.filter(id => !id.startsWith('reader-') && !id.startsWith('chaos-') && !ruOnly.has(id) && !omittedFromRu.has(id));
  // RU keeps five comparison cards; the detailed Panzer walkthrough lives in Own Pawn.
  const canonical = list => file.startsWith('track-five-examples') ? [...list].sort() : list;
  assert.deepEqual(canonical(shared(uses.get(pair)||[])),canonical(shared(ids)),`${file}: bilingual shared-image coverage/order differs`);
}
const {server,base}=await startPreview(0);
const browser=await chromium.launch({headless:true,...(process.platform==='win32'?{channel:process.env.PLAYWRIGHT_CHANNEL||'msedge'}:{})});
const context=await browser.newContext({viewport:{width:1440,height:1000},reducedMotion:'reduce'});
const page=await context.newPage();
const report={uniqueImages:Object.keys(shots).length,illustratedPages:uses.size,placements:0,checks:[],screens:[],errors:[]};
page.on('pageerror',e=>report.errors.push(e.message));
fs.mkdirSync('test-results/illustrated',{recursive:true});
try {
  for(const [file,ids] of uses) {
    await page.goto(`${base}/docs/${file.replace('.md','.html')}`,{waitUntil:'load'});
    await page.locator('article details').evaluateAll(es=>es.filter(e=>e.querySelector('[data-unreal-shot]')).forEach(e=>e.open=true));
    const figures=await page.locator('[data-unreal-shot]').evaluateAll(async figures=>{
      await Promise.all(figures.map(async f=>{const img=f.querySelector('img');img.loading='eager';await img.decode();}));
      return figures.map(f=>{
        const a=f.querySelector('.unreal-shot__image'),img=a.querySelector('img');
        const text=f.querySelector('figcaption').textContent.trim();
        const rect=f.getBoundingClientRect(),imageRect=img.getBoundingClientRect();
        const style=getComputedStyle(img);
        const contentWidth=imageRect.width-parseFloat(style.borderLeftWidth)-parseFloat(style.borderRightWidth);
        const contentHeight=imageRect.height-parseFloat(style.borderTopWidth)-parseFloat(style.borderBottomWidth);
        return {numbered:!!a.querySelector('.unreal-shot__annotations:not(.shot-measurements):not(.shot-directions)'),directed:!!a.querySelector('.shot-directions'),measured:!!a.querySelector('.shot-measurements'),highlighted:!!a.querySelector('.unreal-shot__highlight'),id:f.dataset.unrealShot,src:img.src,href:a.href,target:a.target,alt:img.alt,width:img.naturalWidth,height:img.naturalHeight,
          text,figureWidth:rect.width,imageWidth:imageRect.width,renderRatio:contentWidth/contentHeight};
      });
    });
    assert.deepEqual(figures.map(f=>f.id),ids,file);
    for(const f of figures) {
      const conciseTrackCaption=file.startsWith('track-')&&file.endsWith('.ru.md');
      assert(f.width>0 && f.height>0 && f.alt.length>5 && f.text.length>(conciseTrackCaption?8:50),file);
      if(f.directed||file.endsWith('.ru.md')&&(f.numbered||f.highlighted||f.measured)){
        const url=new URL(f.href);assert(url.pathname.endsWith('/unreal-shot.html'));
        assert.equal(url.searchParams.get('id'),f.id);
        assert.equal(url.searchParams.get('numbered'),f.numbered?'1':'0');
        assert.equal(url.searchParams.get('highlighted'),f.highlighted?'1':'0');
        assert.equal(url.searchParams.get('measured'),f.measured?'1':'0');
        if(f.directed){assert.equal(url.searchParams.get('directed'),'1');assert.equal(url.searchParams.get('lang'),file.endsWith('.ru.md')?'ru':'en');}
      }else assert.equal(f.href,f.src,`${file}: original full-size target`);
      assert.equal(f.target,'_blank');
      assert.equal(f.width,shots[f.id].width);assert.equal(f.height,shots[f.id].height);
      assert(Math.abs(f.renderRatio-f.width/f.height)<0.01,`${file}: image distorted`);
      assert(f.imageWidth<=f.figureWidth+1,`${file}: image overflows its figure`);
      assert(f.imageWidth<=f.width+1,`${file}: screenshot is upscaled beyond the original`);
    }
    report.placements+=ids.length;
    await page.setViewportSize({width:390,height:844});
    assert.equal(await page.locator('.unreal-shot__source').count(),0,`${file}: obsolete source disclosure`);
    const mobile=await page.evaluate(()=>({width:document.documentElement.scrollWidth,
      bad:[...document.querySelectorAll('[data-unreal-shot]')].filter(f=>f.getBoundingClientRect().right>innerWidth+1).map(f=>f.dataset.unrealShot)}));
    assert(mobile.width<=390 && !mobile.bad.length,`${file}: mobile overflow ${JSON.stringify(mobile)}`);
    report.checks.push({file,images:ids.length,desktop:'PASS',mobile:'PASS'});
    await page.setViewportSize({width:1440,height:1000});
  }
  const examples=[
    ['track-manual-integration.ru','five-master-components'],
    ['track-demo-play.ru','five-demo-current-ui'],
    ['track-wheel-shape.ru','five-track-road-wheels'],
    ['track-links-motion.en','five-track-drive'],['vehicle-weapon-system.ru','t80-weapon-profile'],
    ['weapon-installations.en','t90-fixed-mg'],['weapon-aiming.ru','master-aim-axis-update'],
    ['weapon-troubleshooting.ru','t90-ejection-animation'],['vehicle-weapon-reference.ru','t80-smoke-banks'],
    ['blueprint-authoring.ru','master-event-entry']];
  for(const [file,id] of examples) {
    await page.goto(`${base}/docs/${file}.html`,{waitUntil:'load'});
    const figure=page.locator(`[data-unreal-shot="${id}"]`);
    await figure.scrollIntoViewIfNeeded();await figure.locator('img').evaluate(i=>i.decode());
    await page.evaluate(()=>scrollBy(0,-65));
    const screen=`test-results/illustrated/${file}-${id}.png`;
    await page.screenshot({path:screen});report.screens.push(screen);
  }
  await page.setViewportSize({width:390,height:844});
  await page.goto(`${base}/docs/weapon-troubleshooting.ru.html`,{waitUntil:'load'});
  await page.locator('[data-unreal-shot="t90-case-timing"]').scrollIntoViewIfNeeded();
  await page.locator('[data-unreal-shot] img').evaluateAll(images=>Promise.all(images.map(async image=>{image.loading='eager';await image.decode();})));
  await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
  await page.screenshot({path:'test-results/illustrated/ejection-mobile.png'});report.screens.push('test-results/illustrated/ejection-mobile.png');
  const [popup]=await Promise.all([context.waitForEvent('page'),page.locator('[data-unreal-shot="t90-case-timing"] .unreal-shot__image').click()]);
  await popup.waitForLoadState('load');
  assert((await popup.locator('img').getAttribute('src')).endsWith('/t90-case-timing.png'));
  await popup.close();
  await page.setViewportSize({width:1440,height:1000});
  for(const lang of ['ru','en']) {
    await page.goto(`${base}/docs/blueprint-authoring.${lang}.html`,{waitUntil:'load'});
    const input=page.locator('[data-master-filter]');
    await input.fill('GunnerCamFOVBounds');
    assert.equal(await page.locator('.master-reference-group:visible tbody tr:visible').count(),1);
    await input.fill('definitely_missing_variable');
    assert.equal(await page.locator('.master-reference-group:visible').count(),0);
    await input.press('Escape');
    assert.equal(await page.locator('.master-reference-group tbody tr[hidden]').count(),0);
    await input.fill('CameraZoom');
    assert(await page.locator('.master-reference-group:visible tbody tr:visible').count()>5);
    if(lang==='ru') {
      await page.screenshot({path:'test-results/illustrated/master-variable-search.png'});
      report.screens.push('test-results/illustrated/master-variable-search.png');
    }
  }
  assert.deepEqual(report.errors,[]);
  report.passed=true;
} finally {
  fs.writeFileSync('test-results/illustrated-docs.json',JSON.stringify(report,null,2));
  await browser.close();server.close();
}
console.log(JSON.stringify({uniqueImages:report.uniqueImages,illustratedPages:report.illustratedPages,placements:report.placements,passed:report.passed}));
