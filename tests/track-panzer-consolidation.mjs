import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {startPreview} from '../scripts/preview.mjs';
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE||'playwright');
const {server,base}=await startPreview(0);
const browser=await chromium.launch({headless:true,...(process.platform==='win32'?{channel:'msedge'}:{})});
const page=await browser.newPage({viewport:{width:1392,height:1100},reducedMotion:'reduce'});
const folder='test-results/track-panzer-consolidation';fs.mkdirSync(folder,{recursive:true});
const report={passed:false,checks:[],screens:[],errors:[]};
page.on('pageerror',e=>report.errors.push(e.message));
async function open(file){await page.goto(`${base}/docs/${file}.ru.html`);await page.locator('article img').evaluateAll(imgs=>Promise.all(imgs.map(async img=>{img.loading='eager';await img.decode();})));}
async function shot(selector,name){const path=`${folder}/${name}.png`;await page.locator(selector).first().screenshot({path,style:'.site-header, .doc-tools { visibility: hidden !important; }'});report.screens.push(path);}
try{
 await open('track-five-examples');
 assert.equal(await page.locator('h1').innerText(),'Пять примеров');
 const expected=[
  ['panzer-iv',[8,33,4,18,51,45,101]],['t34',[5,56,null,null,47,51,107]],
  ['panther',[9,44,null,null,56,49,107]],['churchill',[11,26,6,15,48,52,110]],['sherman',[6,39,3,19,53,44,99]]
 ];
 for(const [id,values] of expected){
  const list=page.locator(`h2#${id} + p + p + .track-example-parameters`);
  assert.equal(await list.locator(':scope > ol > li').count(),4,id);
  const groups=await list.locator(':scope > ol > li > p > strong').allTextContents();
  assert.deepEqual(groups,['Нижние катки — Road Wheels','Верхние ролики — Top Rollers','Крайние катки — End Wheels','Звенья — Builder'],id);
  const text=(await list.innerText()).replaceAll('\u00a0',' ');
  const fields=['Road Wheel Count','Road Wheel Contact Radius','Top Roller Count','Top Roller Contact Radius','Front End Wheel Wrap Radius','Rear Drive Wheel Wrap Radius','Link Count'];
  for(let i=0;i<fields.length;i++){
   if(values[i]===null)assert(!text.includes(fields[i]),id+': disabled rollers have no active count/radius');
   else assert(text.includes(fields[i]+' — '+values[i]),id+': '+fields[i]);
  }
  assert(text.includes('Generate Top Rollers — '+(values[2]===null?'выключен':'включён')));
 }
 assert.equal(await page.locator('[data-unreal-shot="reader-solver-fields"], [data-unreal-shot="five-master-components"], [data-unreal-shot="five-example-builder"]').count(),0,'no duplicate setup walkthrough');
 for(const id of ['setup','solver','builder','reuse','demo-setup'])assert.equal(await page.locator('#'+id).count(),1,'legacy '+id);
 for(const width of [1392,928,390]){
  await page.setViewportSize({width,height:1100});
  const gaps=await page.locator('.track-example-parameters').first().evaluate(el=>{
   const groups=[...el.querySelector('ol').children];return groups.slice(1).map((li,i)=>li.getBoundingClientRect().top-groups[i].getBoundingClientRect().bottom);
  });
  assert(gaps.every(g=>g>=12&&Math.abs(g-gaps[0])<1),'consistent separation between groups: '+gaps);
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  await shot('.track-example-parameters','parameters-'+width);
 }
 report.checks.push('five uniform numbered/nested lists; all known values preserved; consistent spacing at three widths; legacy anchors retained');
 await page.setViewportSize({width:1392,height:1100});await open('track-manual-integration');
 const text=await page.locator('article').innerText();
 for(const value of ['BP_PanzerIV','VehicleMesh','LM_Wheel_','TopWheel','_L','LF_Wheel_00','LB_Wheel_99','SM_Track','Link Count = 101','Planar Track','Chaos Wheel Index = 12','Distribute Evenly Around Spline'])assert(text.includes(value),value);
 assert(text.includes('для своей модели задайте её кости'));
 for(const value of ['Components','Details → Animation','Animation Mode = Use Animation Blueprint','Anim Class'])assert(text.includes(value),value);
 const solver=await page.locator('.track-setup-steps').first().innerText();
 for(const value of ['33 см','18 см','51 см','45 см'])assert(solver.includes(value));
 assert.equal(await page.locator('.track-setup-steps').first().locator(':scope > ol > li').count(),6);
 assert.deepEqual(await page.locator('[data-unreal-shot="reader-solver-fields"] .unreal-shot__callout').allTextContents(),['1','2','3','4','4','5','6','5','6']);
 await shot('.track-builder-steps','builder-example');
 report.checks.push('Panzer bones/geometry/Builder example consolidated into component-owned guide; explicit Animation Blueprint assignment');
 await open('track-physics-solver');
 const overview=await page.locator('article').innerText();
 assert(overview.includes('В расчёте физики машины система не участвует.'));
 assert(overview.includes('Solver автоматически рассчитывает контур')&&overview.includes('записывает её в Spline Component')&&overview.includes('вдоль этого сплайна'));
 report.checks.push('contour geometry distinguished from spline representation; system wording');
 assert.deepEqual(report.errors,[]);report.passed=true;
}finally{fs.writeFileSync(folder+'/report.json',JSON.stringify(report,null,2));await browser.close();server.close();}
console.log(JSON.stringify(report));
