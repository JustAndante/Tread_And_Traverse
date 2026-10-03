import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {startPreview} from '../scripts/preview.mjs';

const {chromium} = createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE || 'playwright');
const {server, base} = await startPreview(0);
const browser = await chromium.launch({headless:true, ...(process.platform === 'win32' ? {channel:'msedge'} : {})});
const page = await browser.newPage({viewport:{width:1392,height:1100}, reducedMotion:'reduce'});
const output = 'test-results/track-start-finalization';
fs.mkdirSync(output,{recursive:true});
const report = {passed:false, pages:[], flowLinks:[], screens:[], errors:[]};
page.on('pageerror', e => report.errors.push(e.message));
const names = ['track-physics-solver.ru','track-demo-play.ru','track-five-examples.ru','track-manual-integration.ru',
  'track-manual-integration.en','track-links-motion.ru','track-links-motion.en'];
const prefix = new URL(base).pathname;

try {
  for (const width of [1392,390]) {
    await page.setViewportSize({width,height:1100});
    for (const name of names) {
      await page.goto(`${base}/docs/${name}.html`);
      await page.waitForFunction(() => !document.querySelector('.local-editor__primary')?.disabled);
      const text = await page.locator('article').innerText();
      assert(!text.includes('Далее перечисление'), `${name}: editorial placeholder`);
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${name} ${width}: overflow`);
      assert.equal(await page.locator('article a[href*="127.0.0.1"],article a[href*="localhost"]').count(),0);
      if (name === 'track-physics-solver.ru') {
        assert(text.includes('Гусеница следует за ходом подвески'));
        assert(text.includes('Blueprint машин'));
        assert.equal(await page.locator('article > ul').first().locator(':scope > li').count(),2);
        assert.equal(await page.locator('article > ul').first().locator('a').allTextContents().then(a=>a.slice(0,2).join(',')), 'Solver,сплайн');
        assert(await page.locator('article a[href$="#animation"]').count());
      }
      if (name === 'track-demo-play.ru') {
        assert(!text.includes('В Play можно выбрать одну из пяти машин'));
        assert(text.includes('В текущем пакете он включён и в дескрипторе плагина'));
        assert(!text.includes('Сам расчёт гусеницы не зависит от Enhanced Input'));
      }
      if (name === 'track-five-examples.ru') {
        assert(text.includes('из расчёта на один борт'));
        assert(text.includes('прочие настройки Chaos Vehicles'));
        assert(await page.locator('article a[href$="#wheel-setups"]').count());
      }
      if (name.startsWith('track-manual-integration')) {
        const firstStep = name.endsWith('.ru') ? '#animation' : '#components';
        assert.equal(await page.locator('h2#first-drive-checklist').count(),0,'no parallel checklist section');
        assert.equal(await page.locator('a#first-drive-checklist').count(),1,'old published anchor remains');
        assert.equal(await page.locator('article h2').count(),5,'one five-stage process');
        assert.equal(await page.locator('#chaos-component').evaluate(h=>{let n=h.previousElementSibling;while(n&&n.tagName!=='H2')n=n.previousElementSibling;return n?.id;}),firstStep.slice(1),'inherited components belong to first setup stage');
        const section = await page.locator(firstStep).evaluate(h => {
          const nodes = []; for(let node=h.nextElementSibling;node&&node.tagName!=='H2';node=node.nextElementSibling)nodes.push(node);
          return {text:nodes.map(node=>node.innerText).join('\n'),
            links:nodes.flatMap(node=>[...node.querySelectorAll('a[href]')].map(a=>a.href))};
        });
        for(const word of ['WheeledVehiclePawn','VehicleMovementComp','ChaosWheeledVehicleMovementComponent','Wheel Setups','Physics Asset']) assert(section.text.includes(word),`${name}: ${word}`);
        assert(!text.includes('До первой поездки')&&!text.includes('Before the first drive'),'checklist title removed');
        assert(await page.locator(`a[href="${firstStep}"]`).count(), `${name}: setup stage discoverable`);
        const checks = await page.evaluate(async ({links,prefix}) => {
          const result = []; const cache = new Map();
          for(const link of [...new Set(links)]) {
            const url = new URL(link); if(url.origin !== location.origin || !url.pathname.startsWith(prefix)) continue;
            if(!cache.has(url.pathname)) {
              const response = await fetch(url.pathname);
              cache.set(url.pathname,{status:response.status, doc:new DOMParser().parseFromString(await response.text(),'text/html')});
            }
            const {status,doc} = cache.get(url.pathname);
            const targetDoc = url.pathname === location.pathname ? document : doc;
            result.push({url:url.pathname+url.hash,status,anchor:!url.hash||!!targetDoc.getElementById(decodeURIComponent(url.hash.slice(1)))});
          }
          return result;
        },{links:section.links,prefix});
        assert(checks.every(check=>check.status===200&&check.anchor),JSON.stringify(checks.filter(c=>c.status!==200||!c.anchor)));
        if(width===1392) report.flowLinks.push(...checks);
        if(name.endsWith('.ru')) {
          assert(text.includes('В этом разделе описан рекомендуемый способ подключения'));
          assert(text.includes('Второй компонент движения вручную добавлять не нужно'));
          assert(text.includes('Подготовка Pawn и анимации'));
          assert(text.includes('В Blueprint класса ChaosVehicleWheel'),'fresh user edit preserved in physical-wheel step');
          assert.equal((text.match(/В Blueprint класса ChaosVehicleWheel/g)||[]).length,1);
          assert(text.includes('Ground Contact Offset'));
          assert(text.includes('Если Blueprint остановил это колесо в воздухе, останавливается и прокрутка гусеницы'));
          const path = `${output}/own-pawn-${width}.png`;
          await page.screenshot({path}); report.screens.push(path);
          await page.locator('#chaos-component').scrollIntoViewIfNeeded();
          const componentPath = `${output}/chaos-component-${width}.png`;
          await page.screenshot({path:componentPath}); report.screens.push(componentPath);
        }
      }
      if(name.startsWith('track-links-motion')) {
        assert(text.includes('Skeletal Bone')&&text.includes('LM_Wheel_01')&&text.includes('VehicleMesh'));
        assert(!text.includes('left Builder uses Rotation Source = Chaos Wheel'));
      }
      report.pages.push({name,width,passed:true});
    }
  }
  assert.deepEqual(report.errors,[]);
  report.passed = true;
} finally {
  fs.writeFileSync(`${output}/report.json`,JSON.stringify(report,null,2)+'\n');
  await browser.close(); await new Promise(resolve=>server.close(resolve));
}
console.log(JSON.stringify({passed:report.passed,pages:report.pages.length,links:report.flowLinks.length,screens:report.screens},null,2));
