import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {startPreview} from '../scripts/preview.mjs';
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE||'playwright');
const {server,base}=await startPreview(0);
const browser=await chromium.launch({headless:true,...(process.platform==='win32'?{channel:'msedge'}:{})});
const page=await browser.newPage({viewport:{width:1392,height:1100},reducedMotion:'reduce'});
const targetPage=await browser.newPage();
const output='test-results/track-terminology-install';fs.mkdirSync(output,{recursive:true});
const report={passed:false,articles:[],layouts:[],errors:[]};
const names=fs.readdirSync('docs').filter(f=>/^track-.*\.ru\.md$/.test(f)).map(f=>f.replace(/\.md$/,'.html'));
const forbidden=/(?<![\p{L}\p{N}_])(?:трак[а-яё]*|башмак[а-яё]*|танк[а-яё]*|кол[её]с[а-яё]*)(?![\p{L}\p{N}_])/iu;
page.on('pageerror',e=>report.errors.push(e.message));
try{
 for(const name of names){
  await page.goto(base+'/docs/'+name);
  const visible=(await page.locator('article').innerText()).replace(/колесо мыши/giu,'');
  assert(!forbidden.test(visible),name+': obsolete RU terminology');
  assert(!/(?:одно|выбранное|физическое|переднее|заднее|крайнее|ведущее|это) каток/iu.test(visible),name+': roller agreement');
  const links=await page.locator('article a').evaluateAll(es=>es.filter(a=>a.pathname.startsWith('/Tread_And_Traverse/docs/')).map(a=>({href:a.href,text:a.innerText})));
  for(const {href}of links){
   const u=new URL(href),relative=u.pathname.replace('/Tread_And_Traverse/','');
   assert(fs.existsSync('_site/'+relative),name+': missing internal target '+relative);
   if(u.hash){
    const html=fs.readFileSync('_site/'+relative,'utf8'),id=decodeURIComponent(u.hash.slice(1));
    if(!html.includes('id="'+id+'"')){
     // Blueprint table entry anchors are added by the existing native-node reader.
     await targetPage.goto(base+'/'+relative);
     assert(await targetPage.evaluate(id=>Boolean(document.getElementById(id)),id),name+': missing anchor '+id);
    }
   }
  }
  report.articles.push({name,links:links.length});
 }
 await page.goto(base+'/docs/track-physics-solver.ru.html');
 for (const term of ['solver','builder','track']) {
  assert(await page.locator(`article a[href$="/track-terms.ru.html#${term}"]`).count(), 'first-use term link: '+term);
 }
 await page.goto(base+'/docs/track-terms.ru.html');
 assert((await page.locator('article').innerText()).includes('двух компонентов'));
 await page.goto(base+'/docs/track-wheel-shape.ru.html');
 assert.equal(await page.locator('[id="форма-по-колёсам"]').count(),1);
 assert((await page.locator('article').innerText()).includes('кости катков и элементов подвески'));
 for(const locale of ['ru','en'])for(const width of [1392,390]){
  await page.setViewportSize({width,height:1100});
  await page.goto(base+'/docs/track-demo-play.'+locale+'.html');
  await page.locator('article img').evaluateAll(images=>images.forEach(i=>i.loading='eager'));
  await page.waitForFunction(()=>[...document.querySelectorAll('article img')].every(i=>i.complete&&i.naturalWidth>0));
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'installation overflow');
  for(const id of ['reader-plugin-track-spline-builder','reader-plugin-chaos-vehicles','reader-plugin-enhanced-input']){
   const image=page.locator('article img[src*="/'+id+'.png"]');assert.equal(await image.count(),1,id);
   const box=await image.boundingBox();assert(box.width>0&&box.x>=0&&box.x+box.width<=width+1,id+': image bounds');
  }
  assert.equal(await page.locator('h3#fab-install,h3#enable-track-plugin,h3#enable-dependencies').count(),3);
  assert(await page.locator('article a[href$="#installingpluginsfromfab"]').count());
  assert(await page.locator('article a[href$="#enablingaplugin"]').count());
  await page.screenshot({path:output+'/install-'+locale+'-'+width+'.png',fullPage:true});
  report.layouts.push({locale,width});
 }
 assert.deepEqual(report.errors,[]);report.passed=true;
}finally{
 fs.writeFileSync(output+'/report.json',JSON.stringify(report,null,2)+'\n');
 await browser.close();await new Promise(r=>server.close(r));
}
console.log({passed:report.passed,articles:report.articles.length,layouts:report.layouts.length});
