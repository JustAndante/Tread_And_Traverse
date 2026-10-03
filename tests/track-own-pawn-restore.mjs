import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {startPreview} from '../scripts/preview.mjs';
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE||'playwright');
const {server,base}=await startPreview(0);
const browser=await chromium.launch({headless:true,...(process.platform==='win32'?{channel:'msedge'}:{})});
const page=await browser.newPage({viewport:{width:1392,height:1100},reducedMotion:'reduce'});
const folder='test-results/track-own-pawn-restore';fs.mkdirSync(folder,{recursive:true});
const report={passed:false,checks:[],screens:[],errors:[]};page.on('pageerror',e=>report.errors.push(e.message));
async function open(file){await page.goto(`${base}/docs/${file}.ru.html`);await page.locator('article img').evaluateAll(imgs=>Promise.all(imgs.map(async i=>{i.loading='eager';await i.decode();})));}
async function shot(selector,name){const path=`${folder}/${name}.png`;await page.locator(selector).first().screenshot({path,style:'.site-header, .doc-tools { visibility: hidden !important; }'});report.screens.push(path);}
async function original(selector,dimensions){
 const a=page.locator(selector).first(),url=await a.getAttribute('href');
 assert.equal(await a.getAttribute('target'),'_blank');
 const [popup]=await Promise.all([page.waitForEvent('popup'),a.click()]);
 await popup.waitForLoadState('load');assert(popup.url().endsWith(url));
 await popup.locator('img').waitFor({state:'visible'});
 const size=await popup.locator('img').evaluate(async i=>{await i.decode();return [i.naturalWidth,i.naturalHeight];});
 assert.deepEqual(size,dimensions);await popup.close();
}
try{
 await open('track-physics-solver');
 const intro=page.locator('article > p').filter({hasText:'автоматически рассчитывает сплайн'});
 assert.equal(await intro.getByRole('link',{name:'Solver',exact:true}).count(),1);
 const assets=page.locator('#examples + p');
 for(const name of ['Panzer IV','Skeletal Mesh','Skeleton','Animation Blueprint','Physics Asset','Blueprint машины','колёс'])assert.equal(await assets.getByRole('link',{name,exact:true}).count(),1,name);
 await original('.track-settings-menu-shot .unreal-shot__image',[650,1250]);
 report.checks.push('overview Solver and asset links; native Settings image opens in a separate page');
 await open('track-five-examples');
 const preamble=await page.locator('article').evaluate(a=>{let t='';for(const e of a.children){if(e.tagName==='H2')break;t+=e.innerText;}return t;});
 assert(!preamble.includes('радиусы физических колёс'));
 assert.equal(await page.locator('.track-example-parameters').count(),5);
 await open('track-manual-integration');
 const text=await page.locator('article').innerText();
 assert.equal(await page.getByRole('link',{name:'Установка Track Spline Builder',exact:true}).count(),0);
 for(const value of ['рекомендуемую схему с Animation Blueprint','другой способ анимации','не анимируют Skeletal Mesh','По умолчанию в Solver уже включены','начиная с нуля, а не номер в имени кости','Blueprint самого Pawn','Mesh (VehicleMesh)','LM_Wheel_01','не используется расчётом гусеницы'])assert(text.includes(value),value);
 assert(!text.includes('Настоятельно рекомендуется'));
 assert(!text.includes('02_PanzerIV_Demo/Blueprint/Pawn/BP_PanzerIV'));
 assert(!text.includes('Номера 1–6 на снимке Details'));
 assert.equal(await page.locator('[data-unreal-shot="reader-panzer-animation-context"]').count(),1);
 assert.equal(await page.locator('[data-unreal-shot="chaos-mesh-pose-tick"]').count(),1);
 assert(text.includes('установите Visibility Based Anim Tick Option = Always Tick Pose and Refresh Bones'));
 assert.deepEqual(await page.locator('article h2').evaluateAll(es=>es.map(e=>[e.id,e.innerText.replace(/#$/,'').trim()])),[['animation','1. Подготовка анимации'],['components','2. Компоненты'],['shape','3. Solver: связи и сплайн'],['links','4. Builder: связи, звенья и прокрутка'],['startup','5. Запуск и проверка']]);
 const ordering=await page.locator('article').evaluate(a=>[...a.querySelectorAll('[id],[data-unreal-shot]')].map(e=>e.id||e.dataset.unrealShot||''));
 assert(ordering.indexOf('reader-panzer-animation-context')<ordering.indexOf('mesh-pose'));
 assert(ordering.indexOf('chaos-mesh-pose-tick')<ordering.indexOf('components'));
 assert(ordering.indexOf('solver-tick')<ordering.indexOf('chaos-panzer-solver-tick')&&ordering.indexOf('chaos-panzer-solver-tick')<ordering.indexOf('links'));
 const tick=await page.locator('#solver-tick + p').innerText();assert(tick.includes('TrackSolver_L')&&tick.includes('установите Tick Group = Post Physics'));
 assert(!text.includes('менять Tick Group Solver')&&!text.includes('номера 1–4 соответствуют')&&!text.includes('Первый каток выбран для определённости'));
 assert.equal(await page.locator('article a[href$="track-links-motion.ru.html#link-count-spacing"]').count(),1);
 assert(await page.locator('article a[href$="track-chaos-vehicle.ru.html#wheel-setups"]').count()>=2);
 const ownIntro=page.locator('article > p').filter({hasText:'Значения примера указаны'});
 for(const name of ['кости','размеры колёс','параметры звеньев'])assert.equal(await ownIntro.getByRole('link',{name,exact:true}).count(),1,name);
 await original('[data-unreal-shot="reader-panzer-animation-context"] .unreal-shot__image',[2559,808]);
 assert.equal(await page.locator('.track-wheel-fields').count(),0);
 const solver=page.locator('.track-setup-steps').first();
 assert.equal(await solver.locator(':scope > ol > li').count(),6);
 for(const name of ['Target Spline','Track Builder','Source Mesh Component','Road Wheel Prefix','Road Wheel Suffix','Road Wheel Count','Road Wheel Contact Radius','Generate Top Rollers','Top Roller Bone Prefix','Top Roller Bone Suffix','Top Roller Count','Top Roller Contact Radius','Front End Wheel Bone','Front End Wheel Wrap Radius','Rear Drive Wheel Bone','Rear Drive Wheel Wrap Radius'])assert.equal(await solver.getByRole('link',{name,exact:true}).count(),1,name);
 const markers=await page.locator('[data-unreal-shot="reader-solver-fields"] .unreal-shot__callout').allTextContents();
 assert.deepEqual([...new Set(markers)],['1','2','3','4','5','6']);
 assert.equal(await page.locator('.track-builder-steps > ol > li').count(),4);
 await original('[data-unreal-shot="reader-solver-fields"] .unreal-shot__image',[1100,1130]);
 report.checks.push('five owned setup steps; Mesh pose and Solver Post Physics actions have their own native images; six Solver/four Builder groups and linked spacing/index reference; proactive useful links');
 for(const width of [1524,1392,390]){
  await page.setViewportSize({width,height:1100});await open('track-manual-integration');
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  await shot('[data-unreal-shot="reader-panzer-animation-context"]','animation-'+width);
  for(const anchor of ['animation','mesh-pose','solver-tick']){
   await page.locator('#'+anchor).evaluate(el=>scrollTo(0,el.getBoundingClientRect().top+scrollY-130));
   const path=folder+'/flow-'+anchor+'-'+width+'.png';await page.screenshot({path});report.screens.push(path);
  }
  if(width===1524){
   await page.locator('article h1').scrollIntoViewIfNeeded();
   await page.locator('.doc-sidebar .doc-nav-group').evaluateAll(es=>es.forEach(e=>e.open=true));
   const groups=page.locator('.doc-sidebar .doc-nav-group > summary');
   const styles=await groups.evaluateAll(es=>es.map(e=>({font:getComputedStyle(e).fontSize,line:getComputedStyle(e).lineHeight,left:e.getBoundingClientRect().left})));
   assert(styles.length>0&&styles.every(s=>s.font==='14.08px'&&s.line==='21.12px'));
   assert(styles.every(s=>Math.abs(s.left-styles[0].left)<1));
   await shot('.doc-sidebar','outline-'+width);
  }
  await shot('.track-setup-steps','solver-'+width);await shot('.track-builder-steps','builder-'+width);
  for(const selector of ['.track-debug-settings img']){
   const sizes=await page.locator(selector).evaluateAll(imgs=>imgs.map(i=>({w:i.width,h:i.height,nw:i.naturalWidth,nh:i.naturalHeight})));
   assert(Math.abs(sizes[0].w-sizes[1].w)<1);
   assert(sizes.every(i=>Math.abs(i.h/i.w-i.nh/i.nw)<.005),'native aspect ratios');
  }
 }
 assert.deepEqual(report.errors,[]);report.passed=true;
}finally{fs.writeFileSync(folder+'/report.json',JSON.stringify(report,null,2));await browser.close();server.close();}
console.log(JSON.stringify(report));
