import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {startPreview} from '../scripts/preview.mjs';
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE||'playwright');
const {server,base}=await startPreview(0);
const browser=await chromium.launch({headless:true,...(process.platform==='win32'?{channel:'msedge'}:{})});
const page=await browser.newPage({viewport:{width:1392,height:1100},reducedMotion:'reduce'});
const folder='test-results/track-editorial';fs.mkdirSync(folder,{recursive:true});
const report={passed:false,checks:[],screens:[],errors:[]};page.on('pageerror',e=>report.errors.push(e.message));
async function open(file){await page.goto(`${base}/docs/${file}.ru.html`);await page.locator('article img').evaluateAll(imgs=>Promise.all(imgs.map(async img=>{img.loading='eager';await img.decode();})));}
async function shot(selector,name){await page.locator(selector).evaluate(el=>scrollTo(0,el.getBoundingClientRect().top+scrollY-135));await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));const path=`${folder}/${name}.png`;await page.screenshot({path});report.screens.push(path);}
try{
 const files=['track-physics-solver','track-demo-play','track-five-examples','track-manual-integration'];
 for(const file of files){
  await open(file);const text=await page.locator('article').innerText();
  assert(!/рисовать|чтобы сначала|будет строить|чтобы назначения совпадали|иллюстратив|Числовой пример|на снимке пункт выделен/i.test(text),file);
  if(['track-demo-play','track-manual-integration'].includes(file))assert.equal(await page.locator('article a[href="https://dev.epicgames.com/documentation/unreal-engine/chaos-vehicles"]').count(),1,file);
  if(file==='track-demo-play')assert.equal(await page.locator('article a[href="https://dev.epicgames.com/documentation/unreal-engine/enhanced-input-in-unreal-engine"]').count(),1,file);
 }
 report.checks.push('four pages: rejected phrasing removed; official dependency links present');
 await open('track-physics-solver');
 assert((await page.locator('article').innerText()).includes('Solver автоматически рассчитывает сплайн'));
 for(const ref of ['track-wheel-shape.ru.html','track-wheel-shape.ru.html#bone-hierarchy','track-links-motion.ru.html#mesh-roles','track-manual-integration.ru.html'])assert(await page.locator(`article a[href$="${ref}"]`).count());
 await shot('article h1','overview-desktop');
 await open('track-five-examples');
 assert.equal((await page.locator('h2#panzer-iv').innerText()).replace(/#$/, '').trim(),'Panzer IV');
 assert.equal(await page.locator('h2#setup').count(),0);
 assert.equal(await page.locator('.track-example-parameters').count(),5);
 assert.equal(await page.locator('h3#solver, h3#builder').count(),0);
 await shot('#panzer-iv','panzer-desktop');report.checks.push('five uniform comparison lists; setup content belongs only to Own Pawn');
 await open('track-manual-integration');
 assert.deepEqual(await page.locator('article h2').evaluateAll(es=>es.map(e=>e.id)),['animation','components','shape','links','startup']);
 assert.equal(await page.locator('#bindings').count(),1);assert.equal(await page.locator('h2#bindings').count(),0);
 assert.equal(await page.locator('article a[href$="#animated-bones"]').count(),4);
 assert.equal(await page.locator('article a[href$="#animation-blueprint-results"]').count(),1);
 const groups=await page.locator('article').evaluate(article=>{
  const sections={};let current;
  for(const el of article.children){if(el.tagName==='H2'){current=el.id;sections[current]='';}else if(current)sections[current]+=el.textContent+'\n';}
  return sections;
 });
 assert(groups.shape.includes('Source Mesh Component')&&groups.shape.includes('Automatic Initialization')&&groups.shape.includes('TrackSolver_L'));
 assert(!groups.shape.includes('Source Spline')&&!groups.shape.includes('Auto-Created Track ISM Name'));
 assert(groups.links.includes('Source Spline')&&groups.links.includes('Auto-Created Track ISM Name')&&groups.links.includes('Рекомендуемый источник прокрутки — Chaos Wheel'));
 assert(!groups.links.includes('Source Mesh Component')&&!groups.links.includes('Automatic Initialization'));
 assert(groups.startup.includes('Play')&&!groups.startup.includes('Automatic Initialization'));
 for(const id of ['shape','links','builder-output','startup'])await shot('#'+id,'manual-'+id+'-desktop');
 report.checks.push('component-owned sections: Solver bindings/geometry/startup then Builder spline/links/ISM then Play; legacy anchors retained');
 const captions=JSON.parse(fs.readFileSync('_data/unreal_shot_captions.json','utf8'));
 let count=0;for(const [id,c]of Object.entries(captions))if(/^(five|reader|chaos)-/.test(id)){
  const text=c.ru.title+' '+c.ru.text;assert(text.length<180,id+': verbose caption');
  assert(!/выберите|включите|задайте|назначьте|на снимке|скрин|иллюстратив|геометрия демо-карты/i.test(text),id);count++;
 }
 assert.equal(count,78);report.checks.push('78 concise RU Track captions: subject/context and necessary legends, no repeated instructions');
 await page.setViewportSize({width:390,height:844});
 for(const file of files){await open(file);assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),file+' mobile overflow');}
 await shot('#shape','manual-solver-mobile');await shot('#links','manual-builder-mobile');
 assert.deepEqual(report.errors,[]);report.passed=true;
}finally{fs.writeFileSync(folder+'/report.json',JSON.stringify(report,null,2));await browser.close();server.close();}
console.log(JSON.stringify(report));
