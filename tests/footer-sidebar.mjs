import fs from 'node:fs';import assert from 'node:assert/strict';import {createRequire} from 'node:module';import {startPreview} from '../scripts/preview.mjs';
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE||'playwright');
const {server,base}=await startPreview(0),browser=await chromium.launch({headless:true,...(process.platform==='win32'?{channel:'msedge'}:{})});
const page=await browser.newPage({reducedMotion:'reduce'}),folder='test-results/footer-sidebar';fs.mkdirSync(folder,{recursive:true});
const report={passed:false,layouts:[],screens:[],errors:[]};page.on('pageerror',e=>report.errors.push(e.message));
const settle=()=>page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
async function bounds(){return page.evaluate(()=>{const s=document.querySelector('.product-sidebar'),f=document.querySelector('.site-footer'),b=s.getBoundingClientRect();return {top:b.top,bottom:b.bottom,height:b.height,footerTop:f.getBoundingClientRect().top,position:getComputedStyle(s).position,overlap:parseFloat(s.style.getPropertyValue('--doc-footer-overlap'))||0};});}
try{
 for(const lang of ['ru','en'])for(const width of [1920,1428,1100,760]){
  await page.setViewportSize({width,height:1000});await page.goto(base+'/docs/track-settings-reference.'+lang+'.html');
  await page.locator('article img').evaluateAll(es=>Promise.all(es.map(async e=>{e.loading='eager';await e.decode();})));
  await page.evaluate(()=>scrollTo(0,0));await settle();const start=await bounds();assert.equal(start.overlap,0);assert.equal(start.position,'fixed');
  await page.evaluate(()=>{const f=document.querySelector('.site-footer');scrollTo(0,f.getBoundingClientRect().top+scrollY-innerHeight+160);});await settle();
  const first=await bounds();assert(Math.abs(first.bottom-first.footerTop)<2,JSON.stringify(first));assert(Math.abs(first.height-start.height)<1);assert(Math.abs(first.top-start.top+160)<2);
  await page.evaluate(()=>scrollBy(0,120));await settle();const later=await bounds();assert(Math.abs(later.bottom-later.footerTop)<2);assert(later.top<first.top-115);
  const path=folder+'/'+lang+'-'+width+'.png';await page.screenshot({path});report.screens.push(path);report.layouts.push({lang,width,start,first,later});
  await page.evaluate(()=>scrollTo(0,0));await settle();assert.equal((await bounds()).overlap,0);
 }
 await page.setViewportSize({width:390,height:844});await page.goto(base+'/docs/track-settings-reference.ru.html');await page.evaluate(()=>scrollTo(0,document.body.scrollHeight));await settle();assert.equal((await bounds()).overlap,0);
 assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));assert.deepEqual(report.errors,[]);report.passed=true;
}finally{fs.writeFileSync(folder+'/report.json',JSON.stringify(report,null,2));await browser.close();server.close();}
console.log(JSON.stringify({passed:report.passed,layouts:report.layouts.length,errors:report.errors}));
