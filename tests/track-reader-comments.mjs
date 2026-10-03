import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {startPreview} from '../scripts/preview.mjs';
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE||'playwright');
const {server,base}=await startPreview(0);
const browser=await chromium.launch({headless:true,...(process.platform==='win32'?{channel:'msedge'}:{})});
const page=await browser.newPage({viewport:{width:1377,height:1244},reducedMotion:'reduce'});
const report={passed:false,checks:[],screens:[]},folder='test-results/track-reader-comments';fs.mkdirSync(folder,{recursive:true});
async function open(file){await page.goto(`${base}/docs/${file}.ru.html`);await page.locator('article img').evaluateAll(imgs=>Promise.all(imgs.map(async i=>{i.loading='eager';await i.decode();})));}
async function shot(selector,name){await page.locator(selector).first().evaluate(el=>scrollTo(0,el.getBoundingClientRect().top+scrollY-135));await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));const path=`${folder}/${name}.png`;await page.screenshot({path});report.screens.push(path);}
try{
 await open('track-physics-solver');
 const slots=await page.locator('.track-vehicle-gallery .unreal-shot__image').evaluateAll(es=>es.map(e=>e.getBoundingClientRect().toJSON()));
 assert.equal(slots.length,2);assert(Math.abs(slots[0].top-slots[1].top)<1&&Math.abs(slots[0].bottom-slots[1].bottom)<1);
 const heads=await page.locator('article h2').evaluateAll(es=>es.map(e=>e.id));assert.deepEqual(heads.slice(2,5),['demo-setup','input-assets','other-assets']);
 assert(!(await page.locator('article').innerText()).includes('SM_T80Hull'));
 assert.equal(await page.locator('.track-plugin-content-guide .unreal-shot__highlight').count(),2);
 const links=await page.locator('#own-vehicle + ol a').evaluateAll(es=>es.map(e=>e.getAttribute('href').split('/').pop()));
 assert.deepEqual(links,['track-demo-play.ru.html','track-five-examples.ru.html','track-manual-integration.ru.html']);
 report.checks.push('overview alignment/order/neutral hull/menu highlights');
 await open('track-five-examples');
 assert.equal(await page.locator('.track-vehicle-gallery').count(),5);
 for(const gallery of await page.locator('.track-vehicle-gallery').all())assert.equal(await gallery.locator('figure').count(),2);
 assert.equal(await page.locator('.track-example-parameters > ol > li > ul').count(),20);
 assert(!(await page.locator('article').innerText()).includes('Regenerate Saved Controls On Start'));
 await shot('#panzer-iv','panzer-pair');
 await open('track-manual-integration');
 const marks=await page.locator('.track-debug-settings [data-unreal-shot="reader-debug-panzer"] .unreal-shot__callout').allTextContents();
 assert.deepEqual(marks.sort(),['3','4','5','6']);
 await shot('.track-debug-settings','panzer-annotations');
 report.checks.push('five paired debug views; nested fields; four wheel markers; automatic generation');
 await open('track-manual-integration');await shot('#bindings','bindings');await shot('[data-unreal-shot="reader-auto-output"]','auto-output');await shot('#links','builder');
 for(const a of await page.locator('article a').all()){if((await a.innerText())==='Automatic Initialization')assert((await a.getAttribute('href')).endsWith('#automatic-initialization'));}
 for(const text of ['ChaosVehiclesPlugin','обязательная зависимость','Рекомендуемый источник прокрутки','Chaos Wheel'])assert((await page.locator('article').innerText()).includes(text));
 assert(!(await page.locator('article').innerText()).includes('согласовывать'));
 report.checks.push('explicit bindings/automatic ISM/startup/required Chaos path');
 for(const file of ['track-physics-solver','track-five-examples','track-demo-play','track-manual-integration']){
  await page.setViewportSize({width:390,height:844});await open(file);
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  await shot(file==='track-five-examples'?'.track-example-parameters':file==='track-manual-integration'?'#bindings':file==='track-demo-play'?'.track-plugin-content-guide':'.track-vehicle-gallery',file+'-mobile');
 }
 report.checks.push('four mobile pages without overflow');report.passed=true;
}finally{fs.writeFileSync('test-results/track-reader-comments.json',JSON.stringify(report,null,2));await browser.close();server.close();}
console.log(JSON.stringify(report));
