import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {startPreview} from '../scripts/preview.mjs';
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE||'playwright');
const {server,base}=await startPreview(0);
const browser=await chromium.launch({headless:true,...(process.platform==='win32'?{channel:'msedge'}:{})});
const page=await browser.newPage({viewport:{width:1392,height:1244},reducedMotion:'reduce'});
const folder='test-results/track-start-review';fs.mkdirSync(folder,{recursive:true});
const report={passed:false,content:[],layouts:[],screens:[],errors:[]};
page.on('pageerror',e=>report.errors.push(e.message));
async function open(file){
 await page.goto(`${base}/docs/${file}.ru.html`);
 await page.locator('article img').evaluateAll(imgs=>Promise.all(imgs.map(async img=>{img.loading='eager';await img.decode();})));
}
async function screenshot(selector,name){
 const path=`${folder}/${name}.png`;
 // Element captures taller than the viewport must not include floating page chrome.
 await page.locator(selector).first().screenshot({path,style:'.site-header, .doc-tools { visibility: hidden !important; }'});report.screens.push(path);
}
async function scales(selector){return page.locator(selector).evaluateAll(imgs=>imgs.map(img=>{
 const r=img.getBoundingClientRect(),s=getComputedStyle(img);
 return {width:r.width,height:r.height,scale:(r.width-parseFloat(s.borderLeftWidth)-parseFloat(s.borderRightWidth))/img.naturalWidth};
}));}
try{
 const pages=['track-physics-solver','track-demo-play','track-five-examples','track-manual-integration'];
 for(const file of pages){
  await open(file);
  const nav=await page.locator('.product-nav__group').first().locator('a').evaluateAll(as=>as.map(a=>a.getAttribute('href').split('/').pop()));
  assert.deepEqual(nav,pages.map(p=>p+'.ru.html'));
  assert(!/Сохранённые точки|точки сохранены|управляющие точки/.test(await page.locator('article').innerText()),file+': unexplained Solver internals');
 }
 await open('track-physics-solver');
 assert.equal(await page.locator('[data-unreal-shot="five-content-folders"]').count(),0);
 const overview=await page.locator('article').innerText();
 assert(!overview.includes('Обязательные зависимости'));
 for(const text of ['IMC_TrackDemo','DemoShared','VehicleCore','Гусеница следует за ходом подвески'])assert(overview.includes(text));
 report.content.push('Overview introduces the visual result and demo route; asset inventory retained without duplicated dependency paragraph');
 await open('track-five-examples');
 assert.deepEqual(await page.locator('article h2').evaluateAll(es=>es.map(e=>e.id)),['shared','panzer-iv','t34','panther','churchill','sherman','reuse']);
 assert(!(await page.locator('article').innerText()).includes('На отладочном виде номера'));
 assert.equal(await page.locator('.track-vehicle-gallery').count(),5);
 report.content.push('Five consistent comparisons; detailed walkthrough consolidated into Own Pawn');
 await open('track-manual-integration');
 const text=await page.locator('article').innerText();
 assert(text.includes('обязательная зависимость')&&!/Если в Pawn нет|другой.*систем|Is Valid/.test(text));
 assert(text.includes('WheeledVehiclePawn')&&text.includes('ChaosWheeledVehicleMovementComponent'));
 assert(text.includes('Chaos Wheel')&&text.includes('Skeletal Bone')&&text.includes('В текущем демо используется'));
 assert.equal(await page.locator('.track-setup-steps').first().locator(':scope > ol > li').count(),6);
 assert.equal(await page.locator('.track-setup-steps').first().locator(':scope > ol > li > ul').count(),6);
 assert.equal(await page.locator('.track-builder-steps > ol > li').count(),4);
 assert((await page.locator('#builder-geometry + p').innerText()).includes('Panzer IV'));
 const ownership=await page.locator('article [data-unreal-shot]').evaluateAll(figures=>figures.map(f=>{
  let start=f,node;
  while(start&&!start.matches('article')){
   node=start.previousElementSibling;while(node&&node.tagName!=='H2')node=node.previousElementSibling;
   if(node)break;start=start.parentElement;
  }
  return [f.dataset.unrealShot,node?.id || 'prerequisites'];
 }));
 assert.deepEqual(ownership,[['reader-plugin-chaos-vehicles','prerequisites'],['reader-plugin-enhanced-input','prerequisites'],['reader-panzer-mesh-physics-context','animation'],['reader-panzer-wheel-class-context','animation'],['reader-panzer-wheel-setups-context','animation'],['reader-panzer-animation-context','animation'],['chaos-mesh-pose-tick','animation'],['five-master-components','components'],['reader-solver-fields','shape'],['reader-debug-panzer','shape'],['reader-panzer-ground-context','shape'],['reader-startup','shape'],['chaos-panzer-solver-tick','shape'],['reader-panzer-quality-context','shape'],['reader-builder-bindings','links'],['reader-builder-fields','links'],['reader-builder-connectors','links'],['reader-auto-output','links']]);
 report.content.push('Explicit required Chaos path; separate bindings; Panzer label; descriptive numbered fields; default-enabled startup');
 await open('track-settings-reference');
 const definition=await page.locator('#control-points').evaluate(h=>h.nextElementSibling.innerText+' '+h.nextElementSibling.nextElementSibling.innerText);
 assert(definition.includes('исходные опоры')&&definition.includes('Точки сплайна')&&definition.includes('итоговую линию')&&definition.includes('Target Spline'));
 report.content.push('Control Points defined separately from output spline points at linked reference anchor');
 await open('track-chaos-vehicle');
 const chaos=await page.locator('article').innerText();
 assert(chaos.includes('32 + 1 = 33 см')&&chaos.includes('33 + 8,7 = 41,7 см'));
 assert(!chaos.includes('Set Throttle Input')&&!chaos.includes('Set Brake Input'));
 assert(!/Если в Pawn нет|без этого компонента|компонент Chaos Movement не требуется|вашей системой движения/.test(chaos));
 report.content.push('Chaos guide explains wheel data/radius roles; generic driving setup and explicit-speed API moved out');
 // Effective CSS viewport widths at 100/125/150/200% of a 1392px window, plus phone.
 for(const width of [1392,1114,928,696,390]){
  await page.setViewportSize({width,height:1244});
  for(const file of ['track-physics-solver','track-demo-play','track-manual-integration']){
   await open(file);
   const selector=file==='track-manual-integration'?'.track-debug-settings':'.track-plugin-content-guide';
   const pair=await scales(selector+' img');assert.equal(pair.length,2);
   if(file==='track-manual-integration')assert(Math.abs(pair[0].width-pair[1].width)<1,'stacked images share width');
   else if(width>760)assert(Math.abs(pair[0].height-pair[1].height)<1,'horizontal images share height');
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),`${file} ${width}: overflow`);
   const edges=await page.locator(selector+' img').evaluateAll(imgs=>imgs.map(img=>{const r=img.getBoundingClientRect();return {top:r.top,left:r.left};}));
   if(file==='track-manual-integration')assert(Math.abs(edges[0].left-edges[1].left)<1,'stacked images share left edge');
   else if(width>760)assert(Math.abs(edges[0].top-edges[1].top)<1,'horizontal images share top edge');
   if(file==='track-manual-integration'){
    const annotations=await page.locator(selector+' .unreal-shot__annotations').evaluateAll(svgs=>svgs.map(svg=>{
     const img=svg.parentElement.querySelector('img').getBoundingClientRect();
     const circles=[...svg.querySelectorAll('circle')].map(c=>c.getBoundingClientRect().toJSON());
     const inside=circles.every(c=>c.left>=img.left-1&&c.right<=img.right+1&&c.top>=img.top-1&&c.bottom<=img.bottom+1);
     const overlaps=circles.some((a,i)=>circles.slice(i+1).some(b=>Math.hypot((a.left+a.right-b.left-b.right)/2,(a.top+a.bottom-b.top-b.bottom)/2)<(a.width+b.width)/2));
     return {inside,overlaps,width:circles[0].width,count:circles.length};
    }));
    assert.deepEqual(annotations.map(a=>a.count),[9,4]);
    assert(annotations.every(a=>a.inside&&!a.overlaps),JSON.stringify(annotations));
    for(let i=0;i<2;i++)assert(Math.abs(annotations[i].width/pair[i].scale-40)<0.1,'native marker dimensions retained');
   }
   report.layouts.push({file,width,scales:pair.map(p=>p.scale),passed:true});
   if([1392,928,390].includes(width))await screenshot(selector,`${file}-${width}`);
  }
 }
 await page.setViewportSize({width:1392,height:1244});await open('track-manual-integration');
 await screenshot('.track-setup-steps','solver-description');
 await screenshot('[data-unreal-shot="reader-builder-fields"]','builder-fields');
 await page.setViewportSize({width:390,height:844});await open('track-manual-integration');
 assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 await screenshot('.track-setup-steps','solver-description-mobile');
 assert.deepEqual(report.errors,[]);report.passed=true;
}finally{fs.writeFileSync(folder+'/report.json',JSON.stringify(report,null,2));await browser.close();server.close();}
console.log(JSON.stringify({passed:report.passed,content:report.content,layouts:report.layouts.length,screens:report.screens}));
