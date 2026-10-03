import fs from 'node:fs';import assert from 'node:assert/strict';import {createRequire} from 'node:module';import {startPreview} from '../scripts/preview.mjs';
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE||'playwright');
const {server,base}=await startPreview(0);const browser=await chromium.launch({headless:true,...(process.platform==='win32'?{channel:'msedge'}:{})});
const page=await browser.newPage({viewport:{width:1524,height:1244},reducedMotion:'reduce'}),folder='test-results/track-chaos-guide';fs.mkdirSync(folder,{recursive:true});
const report={passed:false,checks:[],screens:[],errors:[]};page.on('pageerror',e=>report.errors.push(e.message));
async function open(name){await page.goto(base+'/docs/'+name+'.ru.html');await page.locator('article img').evaluateAll(imgs=>Promise.all(imgs.map(async i=>{i.loading='eager';await i.decode();})));}
async function shot(selector,label,width){
 await page.locator(selector).evaluate(el=>scrollTo(0,el.getBoundingClientRect().top+scrollY-130));
 await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
 const path=folder+'/'+label+'-'+width+'.png';await page.screenshot({path});report.screens.push(path);
}
try{
 await open('track-chaos-vehicle');
 const text=await page.locator('article').innerText();
 for(const term of ['физическое движение машины','32 + 1 = 33 см','33 + 8,7 = 41,7 см','Affected by Engine','Post Physics','добавляет зависимости','RM_Wheel_01','LM_Wheel_01','внутренней и опорной поверхностями','видимые звенья Builder не имеют физической коллизии'])assert(text.includes(term),term);
 assert(!/Set Throttle Input|Set Brake Input|First Side Wheel Count|не увидит|физика может работать|в конструкторе|значение класса.*по умолчанию|не дополнительный шаг/.test(text),'No unrelated control internals, colloquial wording or rejected default residue');
 assert.deepEqual(await page.locator('[data-unreal-shot]').evaluateAll(es=>es.map(e=>e.dataset.unrealShot)),['chaos-wheel-setups-expanded','chaos-affected-engine','chaos-drive-bone','chaos-wheel-source','chaos-ground-contact','chaos-wheel-radius','chaos-solver-radius','chaos-wheel-controller','chaos-abp-owner','chaos-abp-results','chaos-abp-rotation','chaos-abp-bone','chaos-panzer-solver-tick','chaos-mesh-pose-tick']);
 for(const field of ['chaos-wheel-index','road-wheel-contact-radius','solve-every-tick','mesh-pose','differential-drive'])assert(await page.locator('article a[href$="#'+field+'"]').count(),field);
 for(const term of ['VehicleAnimationInstance','TrackDemoVehicle','Make Rotator','Y (Pitch)','Replace Existing','Component Space','Translation Mode = Ignore','Component To Local','Output Pose','угол в градусах'])assert(text.includes(term),term);
 assert.equal(await page.locator('article a[href*="dev.epicgames.com/documentation/en-us/unreal-engine/how-to-set-up-vehicles"]').count(),4);
 const formula=page.locator('article > p').filter({hasText:'Δs = Δφ × R'});assert.equal(await formula.locator('a[href$="track-links-motion.ru.html"]').count(),1);
 assert((await formula.innerText()).includes('Выбранное колесо тем самым становится источником скорости всего борта.'));
 const heads=await page.locator('article [id]').evaluateAll(es=>es.map(e=>e.id));assert.equal(new Set(heads).size,heads.length);
 for(const anchor of ['prerequisites','animated-bones','wheel-setups','example-steering','rpm-component','troubleshooting','tick-order','track-speed-input','rpm-wheel-groups','rpm-purpose','rpm-setup','two-radii'])assert(heads.includes(anchor),anchor);
 assert(heads.includes('animation-blueprint-results')&&heads.includes('mesh-pose-updates'));
 assert.equal(await page.locator('.shot-measurement line').count(),2);
 assert.deepEqual(await page.locator('.shot-measurement text').allTextContents(),['Solver 33 см','Chaos 41,7 см']);
 assert.equal(await page.locator('.shot-measurement rect').count(),0);
 assert.deepEqual(await page.locator('.shot-measurement text').evaluateAll(es=>es.map(e=>({fill:getComputedStyle(e).fill,stroke:getComputedStyle(e).stroke}))),[{fill:'rgb(32, 35, 41)',stroke:'none'},{fill:'rgb(32, 35, 41)',stroke:'none'}]);
 const link=page.locator('[data-unreal-shot="chaos-ground-contact"] .unreal-shot__image');
 const [popup]=await Promise.all([page.waitForEvent('popup'),link.click()]);await popup.locator('#canvas').waitFor({state:'visible'});
 for(const width of [1524,390]){
  await popup.setViewportSize({width,height:width===390?844:1000});await popup.locator('#fit').click();
  assert.equal(await popup.locator('#annotations polygon').count(),2);assert.equal(await popup.locator('#annotations circle').count(),0);
  assert.deepEqual(await popup.locator('#annotations text').allTextContents(),['Solver 33 см','Chaos 41,7 см']);
  assert.equal(await popup.locator('#annotations rect').count(),0);
  assert.deepEqual(await popup.locator('#annotations text').evaluateAll(es=>es.map(e=>({fill:getComputedStyle(e).fill,stroke:getComputedStyle(e).stroke}))),[{fill:'rgb(32, 35, 41)',stroke:'none'},{fill:'rgb(32, 35, 41)',stroke:'none'}]);
  const path=folder+'/radius-viewer-'+width+'.png';await popup.screenshot({path});report.screens.push(path);
 }
 await popup.locator('#actual').click();assert.equal(await popup.locator('#canvas').evaluate(e=>Math.round(e.getBoundingClientRect().width)),1600);await popup.close();
 report.checks.push('14 native figures; explicit two-term vocabulary; preserved praised formula; actual AnimBP consumer/field mapping; two radius arrows preserved in fit/100% viewer; legacy anchors retained');
 for(const width of [1524,1392,390]){
  await page.setViewportSize({width,height:width===390?844:1244});await open('track-chaos-vehicle');
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  for(const [selector,label]of [['article h1','intro'],['#two-radii','radii'],['#animated-bones','animation'],['[data-unreal-shot="chaos-ground-contact"]','contact'],['#animation-blueprint-results','anim-owner'],['[data-unreal-shot="chaos-abp-rotation"]','anim-rotation']])await shot(selector,label,width);
  if(width!==390){const heights=await page.locator('.track-radius-pair img').evaluateAll(es=>es.map(e=>e.getBoundingClientRect().height));assert(Math.abs(heights[0]-heights[1])<1,'horizontal screenshots have equal image heights');}
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 }
 await open('track-links-motion');
 assert.equal(await page.locator('[data-unreal-shot="chaos-speed-nodes"]').count(),1);
 assert((await page.locator('#track-speed-input').evaluate(e=>e.parentElement.innerText)).includes('линейную скорость в см/с'));
 await shot('#track-speed-input','speed-reference',390);
 await open('track-blueprint-nodes');
 const helpers=await page.locator('article').innerText();
 for(const term of ['First Side Wheel Count','RPM-ноды такого входа нет','не фильтрует группу по Affected by Engine','общем сглаженном','По владельцу переданного Chaos Movement'])if(term==='общем сглаженном')assert(helpers.includes('общее сглаженное'));else assert(helpers.includes(term),term);
 assert.equal(await page.locator('[data-unreal-shot="chaos-rpm-nodes"]').count(),1);
 assert(!helpers.includes('не готовая схема звука')&&!helpers.includes('не чередоваться слева и справа'));
 await shot('#rpm-component','rpm-reference',390);
 await open('track-manual-integration');
 assert.equal(await page.locator('#mesh-pose').count(),1);
 assert.equal(await page.locator('[data-unreal-shot="chaos-mesh-pose-tick"]').count(),1);
 assert.equal(await page.locator('article a[href$="#mesh-pose-updates"]').count(),1);
 assert(await page.locator('article a[href$="#rotation-sources"]').count()>=2);
 await open('track-diagnostics-reference');const diagnostics=await page.locator('article').innerText();
 assert(diagnostics.includes('Development')&&diagnostics.includes('Shipping')&&diagnostics.includes('Фиолетовые окружности'));
 assert(!diagnostics.includes('Маркеры')&&!diagnostics.includes('Выберите TrackSolver_L')&&!diagnostics.includes('синие'));
 assert.equal(await page.locator('[data-unreal-shot="chaos-debug-drawing"]').count(),1);
 assert.equal(await page.locator('[data-unreal-shot="reader-debug-panzer"] svg').count(),0);
 await shot('article h1','debug-reference',390);
 await open('track-physics-solver');
 const wheels=await page.locator('#entry-blueprint-wheels').innerText();
 for(const name of ['BP_Wheel_PanzerIV','BP_PanzerIV_Bogies_EndWheel_Front','BP_PanzerIV_Bogies_EndWheel_Rear'])assert(wheels.includes(name),name);
 report.checks.push('Related material relocated: pose action in Own Pawn, explicit speed in motion guide, differential/RPM helpers in node reference, exact wheel class list in Overview');
 assert.deepEqual(report.errors,[]);report.passed=true;
}finally{fs.writeFileSync('test-results/track-chaos-guide.json',JSON.stringify(report,null,2)+'\n');await browser.close();server.close();}
console.log(JSON.stringify(report));
