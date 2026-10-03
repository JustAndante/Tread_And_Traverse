import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {startPreview} from '../scripts/preview.mjs';
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE||'playwright');
const ids=['reader-panzer-mesh-physics-context','reader-panzer-wheel-class-context','reader-panzer-wheel-setups-context','reader-panzer-ground-context','reader-panzer-quality-context'];
const shots=JSON.parse(fs.readFileSync('_data/unreal_shots.json','utf8'));
for(const id of ids){assert.equal(shots[id].kind,'blueprint-context');assert(shots[id].nativeCapture.includes('no compile/save'));}
const {server,base}=await startPreview(0),browser=await chromium.launch({headless:true,channel:'msedge'});
const page=await browser.newPage({reducedMotion:'reduce'}),folder='test-results/track-own-pawn-evidence';
fs.mkdirSync(folder,{recursive:true});const report={passed:false,layouts:[],semanticLinks:[],screens:[],errors:[]};
page.on('pageerror',e=>report.errors.push(e.message));
const semantics=[
 ['track-manual-integration.ru','Источники прокрутки и их настройка','track-links-motion.ru.html#rotation-sources'],
 ['track-chaos-vehicle.ru','источниках прокрутки Builder','track-links-motion.ru.html#rotation-sources'],
 ['track-physics-solver.ru','Blueprint машин','track-five-examples.ru.html#shared'],
 ['track-physics-solver.ru','классы физических катков','track-manual-integration.ru.html#physics-wheels'],
 ['track-five-examples.ru','Solver → Spline → Builder','track-manual-integration.ru.html#components'],
 ['track-five-examples.ru','параметры Solver','track-manual-integration.ru.html#shape'],
 ['track-manual-integration.ru','Как учесть толщину башмака','track-ground-contact.ru.html#shoe-thickness'],
 ['track-manual-integration.ru','Режимы качества и проверка локального владения','track-quality-network.ru.html#quality-selection']
];
try{
 for(const [file,label,target]of semantics){await page.goto(base+'/docs/'+file+'.html');
  const a=page.locator('article a').filter({hasText:label}).first();assert((await a.getAttribute('href')).endsWith('/docs/'+target));
  await a.click();assert(new URL(page.url()).pathname.endsWith(target.split('#')[0]));
  assert.equal(await page.locator('[id="'+target.split('#')[1]+'"]').count(),1);
  report.semanticLinks.push({file,label,target,passed:true});
 }
 for(const width of [1392,928,390])for(const lang of ['ru','en'])for(const name of ['track-manual-integration','track-five-examples','track-ground-contact']){
  await page.setViewportSize({width,height:1000});await page.goto(base+'/docs/'+name+'.'+lang+'.html');
  await page.locator('article img').evaluateAll(es=>Promise.all(es.map(async e=>{e.loading='eager';await e.decode();})));
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  const text=await page.locator('article').innerText();
  if(name==='track-manual-integration'){
   assert.equal(await page.locator('article h2').count(),5);
   for(const id of ids)assert.equal(await page.locator('[data-unreal-shot="'+id+'"]').count(),1);
   assert.equal(await page.locator('article img[src*="shoe-thickness"]').count(),0,'diagram belongs in topic');
   assert(!text.includes('сырой угол Chaos'));
  }
  if(name==='track-five-examples')assert.equal(await page.locator('[data-unreal-shot="reader-panzer-quality-context"]').count(),1);
  if(name==='track-ground-contact')assert.equal(await page.locator('#shoe-thickness + p + figure img').count(),1);
  report.layouts.push({name,lang,width,passed:true});
  if(lang==='ru'&&[1392,390].includes(width)){
   const selector=name==='track-manual-integration'?'[data-unreal-shot="reader-panzer-wheel-setups-context"]':name==='track-five-examples'?'#runtime-quality':'#shoe-thickness';
   await page.locator(selector).scrollIntoViewIfNeeded();await page.evaluate(()=>scrollBy(0,-90));
   const path=folder+'/'+name+'-'+width+'.png';await page.screenshot({path});report.screens.push(path);
  }
 }
 assert.deepEqual(report.errors,[]);report.passed=true;
}finally{fs.writeFileSync(folder+'/report.json',JSON.stringify(report,null,2)+'\n');await browser.close();await new Promise(r=>server.close(r));}
console.log({passed:report.passed,layouts:report.layouts.length,semanticLinks:report.semanticLinks.length});
