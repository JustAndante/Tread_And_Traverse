import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {startPreview} from '../scripts/preview.mjs';
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE||'playwright');
const files=fs.readdirSync('docs').filter(f=>/^track-.*\.ru\.md$/.test(f));
const {server,base}=await startPreview(0);
const browser=await chromium.launch({headless:true,...(process.platform==='win32'?{channel:'msedge'}:{})});
const page=await browser.newPage({viewport:{width:1355,height:1244},reducedMotion:'reduce'});
const report={pages:[],links:0,errors:[],screens:[],passed:false};
const folder='test-results/track-russian-docs';fs.mkdirSync(folder,{recursive:true});
page.on('pageerror',e=>report.errors.push(e.message));
const cache=new Map();
try{
 for(const file of files){
  const url=`${base}/docs/${file.replace('.md','.html')}`;
  await page.goto(url,{waitUntil:'load'});
  const data=await page.locator('[data-doc-article]').evaluate(article=>({
   ids:[...article.querySelectorAll('[id]')].map(e=>e.id),
   links:[...article.querySelectorAll('a[href]')].map(e=>e.href),
   text:article.innerText
  }));
  assert.equal(new Set(data.ids).size,data.ids.length,`${file}: duplicate anchors`);
  for(const id of data.ids)assert(!/\s/.test(id),`${file}: whitespace in anchor ${id}`);
  assert(!/Корень машины|Имена в настройках|Ниже — реальные|Сделайте сплайны|родитель называется|не команды плагина/.test(data.text),`${file}: rejected wording`);
  for(const href of data.links){
   const link=new URL(href);if(link.origin!==new URL(base).origin)continue;
   const disk=path.join('_site',decodeURIComponent(link.pathname.replace(new URL(base).pathname.replace(/\/$/,''),'')));
   assert(fs.existsSync(disk),`${file}: missing ${href}`);
   if(link.hash){
    if(!cache.has(disk))cache.set(disk,fs.readFileSync(disk,'utf8'));
    const id=decodeURIComponent(link.hash.slice(1));
    const dynamicLocal=link.pathname===new URL(url).pathname&&data.ids.includes(id);
    assert(dynamicLocal||cache.get(disk).includes(`id="${id}"`),`${file}: missing fragment ${href}`);
   }
   report.links++;
  }
  for(const width of [1355,390]){
   await page.setViewportSize({width,height:width===390?844:1244});
   await page.locator('[data-doc-article] img').evaluateAll(images=>Promise.all(images.map(async img=>{img.loading='eager';await img.decode();})));
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),`${file} ${width}: page overflow`);
  }
  report.pages.push(file);
 }
 await page.setViewportSize({width:1355,height:1244});
 for(const[file,selector,label]of[
  ['track-physics-solver','.track-vehicle-gallery','panzer-views'],
  ['track-physics-solver','.track-mesh-gallery','mesh-gallery'],
  ['track-physics-solver','[data-unreal-shot="five-level-isometric"]','level'],
  ['track-physics-solver','#input-assets','input-assets'],
  ['track-demo-play','[data-unreal-shot="five-show-plugin-content"]','plugin-content-menu'],
  ['track-demo-play','#play','current-ui'],
  ['track-wheel-shape','[data-unreal-shot="five-panzer-wheel-debug"]','debug'],
  ['track-wheel-shape','#bone-hierarchy','bones'],
  ['track-wheel-shape','#panzer-bone-example','bone-names'],
  ['track-manual-integration','#components','components'],
  ['track-manual-integration','#shape','solver-fields'],
  ['track-builder-settings','#output-components','output']]){
   await page.goto(`${base}/docs/${file}.ru.html`,{waitUntil:'load'});
   await page.locator('[data-doc-article] img').evaluateAll(images=>Promise.all(images.map(async img=>{img.loading='eager';await img.decode();})));
   await page.locator(selector).evaluate(el=>scrollTo(0,el.getBoundingClientRect().top+scrollY-130));
   await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
   const screen=`${folder}/${label}.png`;await page.screenshot({path:screen});report.screens.push(screen);
 }
 await page.setViewportSize({width:390,height:844});
 await page.goto(`${base}/docs/track-wheel-shape.ru.html#panzer-bone-example`,{waitUntil:'load'});
 await page.screenshot({path:`${folder}/bone-names-mobile.png`});
 const manual=await page.goto(`${base}/docs/track-manual-integration.ru.html`);assert(manual.ok());
 assert.equal(await page.locator('h2#components + p + table tbody tr').count(),3,'Manual integration must require only Spline, Solver, Builder');
 for(const field of ['road-wheel-count','road-wheel-contact-radius','top-roller-bone-prefix','top-roller-bone-suffix','top-roller-count','top-roller-contact-radius','front-end-wheel-bone','front-end-wheel-wrap-radius','rear-drive-wheel-bone','rear-drive-wheel-wrap-radius']){
  assert(await page.locator(`[data-doc-article] a[href$="#${field}"]`).count(),`Missing exact field link: ${field}`);
 }
 await page.setViewportSize({width:1440,height:1000});
 await page.goto(`${base}/docs/track-physics-solver.ru.html`,{waitUntil:'load'});
 const gallery=await page.locator('.track-mesh-gallery figure').evaluateAll(items=>items.map(item=>item.getBoundingClientRect().toJSON()));
 assert.equal(gallery.length,3);
 assert(gallery.every(item=>Math.abs(item.top-gallery[0].top)<1),'Three shared meshes must form one desktop row');
 assert(gallery[0].right<gallery[1].left&&gallery[1].right<gallery[2].left,'Mesh figures must not overlap');
 const overview=await page.locator('[data-doc-article]').innerText();
 for(const asset of ['IA_MoveForward','IA_Turn','IA_Handbrake','IA_LookYaw','IA_LookPitch','IA_Zoom','IA_SelectLayout1','IA_SelectLayout5']) assert(overview.includes(asset),`Missing input asset ${asset}`);
 assert.deepEqual(report.errors,[]);report.passed=true;
}finally{
 fs.writeFileSync('test-results/track-russian-docs.json',JSON.stringify(report,null,2)+'\n');
 await browser.close();await new Promise(resolve=>server.close(resolve));
}
console.log(JSON.stringify({pages:report.pages.length,links:report.links,passed:report.passed}));
