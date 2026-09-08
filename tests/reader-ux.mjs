import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {startPreview} from '../scripts/preview.mjs';
const require=createRequire(import.meta.url);
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const {server,base}=await startPreview(0);
const browser=await chromium.launch({headless:true,...(process.platform==='win32'?{channel:process.env.PLAYWRIGHT_CHANNEL||'msedge'}:{})});
const context=await browser.newContext({viewport:{width:1440,height:1000},reducedMotion:'reduce'});
const page=await context.newPage();
const evidence={pages:[],searches:[],screens:[],errors:[],failures:[]};
page.on('pageerror',e=>evidence.errors.push({url:page.url(),message:e.message}));
fs.mkdirSync('test-results',{recursive:true});
const paths=['/ru/','/en/',...fs.readdirSync('_site/docs').filter(f=>f.endsWith('.html')).map(f=>'/docs/'+f)];
async function goto(path) {const r=await page.goto(base+path,{waitUntil:'load'});assert.equal(r.status(),200,path);}
async function screenshot(name) {await page.evaluate(()=>document.fonts.ready);await page.screenshot({path:'test-results/'+name+'.png'});evidence.screens.push(name);}
async function search(query) {
  await page.locator('[data-doc-search]').fill(query);
  await page.waitForFunction(q=>document.querySelector('[data-doc-search-results]').dataset.query===q.toLocaleLowerCase().replace(/ё/g,'е') && /^(Найдено:|Results:)/.test(document.querySelector('[data-doc-search-status]').textContent),query);
  const result=await page.locator('[data-doc-search-results] a').evaluateAll(links=>links.map(a=>({title:a.querySelector('strong').textContent,href:a.href})));
  evidence.searches.push({query,result});return result;
}
try {
  for(const path of paths) {
    await goto(path);
    const result=await page.evaluate(()=>{
      const root=document.querySelector('[data-doc-article]')||document.querySelector('main');
      const ids=[...document.querySelectorAll('[id]')].map(e=>e.id);
      return {ids,duplicates:ids.filter((id,i)=>ids.indexOf(id)!==i),width:document.documentElement.scrollWidth,
        tables:root.querySelectorAll('table').length,
        tableColumnMismatches:[...root.querySelectorAll('table')].flatMap((table,index)=>{
          const columns=row=>[...row.cells].reduce((n,c)=>n+c.colSpan,0);
          const header=table.tHead?.rows[0];
          return header?[...table.tBodies].flatMap(body=>[...body.rows].filter(row=>columns(row)!==columns(header)).map(row=>({table:index,header:columns(header),body:columns(row),text:row.innerText.slice(0,100)}))):[];
        }),
        rawTables:[...root.querySelectorAll('p')].filter(p=>/^\s*\|\s*(Node|Нода|Setting|Параметр)\s*\|/.test(p.textContent)).length,
        languages:[...document.querySelectorAll('[data-language-link]')].map(a=>({lang:a.hreflang,href:a.href})),
        links:[...root.querySelectorAll('a[href]')].map(a=>a.href)};
    });
    evidence.pages.push({path,...result});
    if(result.duplicates.length)evidence.failures.push({path,duplicateIds:result.duplicates});
    if(result.rawTables)evidence.failures.push({path,rawTables:result.rawTables});
    if(result.tableColumnMismatches.length)evidence.failures.push({path,tableColumnMismatches:result.tableColumnMismatches});
    if(result.width>1440)evidence.failures.push({path,overflow:result.width});
    if(/vehicle-weapon-blueprint-nodes/.test(path))assert.equal(result.tables,27);
    if(/\.(ru|en)\.html/.test(path))for(const link of result.languages)assert.equal(new URL(link.href).pathname,new URL(base+path.replace(/\.(ru|en)\.html/,'.'+link.lang+'.html')).pathname);
  }
  const pageMap=new Map(evidence.pages.map(p=>[new URL(base+p.path).pathname,p]));
  for(const p of evidence.pages)for(const href of p.links) {
    const url=new URL(href);if(!href.startsWith(base))continue;
    const target=pageMap.get(url.pathname);
    if(target && url.hash && !target.ids.includes(decodeURIComponent(url.hash.slice(1))))evidence.failures.push({from:p.path,brokenAnchor:url.pathname+url.hash});
    if(!target && url.pathname.endsWith('.html'))evidence.failures.push({from:p.path,missingPage:url.pathname});
  }
  await goto('/docs/weapon-installations.ru.html');
  let found=await search('Установка на родителе');
  assert(found[0].href.includes('weapon-installations.ru.html#entry-'));
  found=await search('перезаряд');assert(found.length>0);
  await goto('/docs/vehicle-weapon-blueprint-nodes.ru.html');
  found=await search('Configure Weapon Axis Aim And Stabilization');
  assert(found[0].href.includes('#entry-configure-weapon-axis-aim-and-stabilization'));
  await page.locator('[data-doc-search]').press('ArrowDown');
  assert(await page.locator('[data-doc-search-results] a').first().evaluate(a=>a===document.activeElement));
  await page.keyboard.press('Enter');
  await page.waitForFunction(()=>location.hash.startsWith('#entry-'));
  await page.waitForFunction(()=>document.querySelector('[data-language-link][hreflang=en]').hash===location.hash);
  await screenshot('weapon-node-desktop');
  await page.locator('tr:target .bp-node-preview summary').click();
  await screenshot('weapon-node-preview');
  await page.locator('[data-language-link][hreflang=en]').click();
  await page.waitForLoadState('load');
  assert(page.url().includes('vehicle-weapon-blueprint-nodes.en.html#entry-'));
  await page.waitForFunction(()=>{const t=document.getElementById(location.hash.slice(1));return t&&t.getBoundingClientRect().top>=0&&t.getBoundingClientRect().top<innerHeight;});
  assert(await page.locator('[data-doc-outline] a').count()>20);
  await page.locator('[data-theme-toggle]').click();await screenshot('weapon-node-dark');
  await goto('/docs/vehicle-weapon-system.ru.html');await screenshot('weapon-start-desktop');
  await page.locator('[data-theme-toggle]').click();await screenshot('weapon-start-light');
  await page.setViewportSize({width:1200,height:900});
  await goto('/docs/track-settings-reference.ru.html');
  assert.equal(await page.locator('[data-doc-sidebar]').getAttribute('open'),null);
  assert(await page.locator('[data-doc-article]').evaluate(a=>a.getBoundingClientRect().top)<300);
  await screenshot('solver-reference-1200');
  await page.setViewportSize({width:390,height:844});
  await goto('/docs/vehicle-weapon-system.ru.html');
  assert(await page.locator('.site-header').evaluate(e=>e.getBoundingClientRect().height)<140);
  await screenshot('weapon-start-mobile');
  await page.evaluate(()=>scrollTo(0,1800));
  await page.locator('[data-doc-toggle=product]').click();
  assert(await page.locator('[data-doc-search]').isVisible());
  assert(await page.locator('.doc-mobile-open').evaluate(e=>e.getBoundingClientRect().top)>=0);
  await screenshot('mobile-search-panel');
  await page.keyboard.press('Escape');
  assert.equal(await page.locator('.doc-mobile-open').count(),0);
  assert(await page.locator('[data-doc-toggle=product]').evaluate(e=>e===document.activeElement));
  await page.locator('[data-doc-toggle=product]').click();
  await page.locator('[data-product-sidebar] > summary').click();
  await page.waitForFunction(()=>!document.querySelector('.doc-mobile-open'));
  assert.equal(await page.locator('[data-doc-toggle=product]').getAttribute('aria-expanded'),'false');
  await page.locator('[data-doc-toggle=outline]').click();
  await page.locator('[data-doc-outline] summary').first().click();
  await screenshot('mobile-outline');
  for(const path of ['/docs/vehicle-weapon-blueprint-nodes.ru.html','/docs/track-settings-reference.ru.html','/docs/weapon-installations.en.html']) {
    await goto(path);
    assert(await page.evaluate(()=>document.documentElement.scrollWidth)<=390,path+' mobile overflow');
  }
  await goto('/docs/vehicle-weapon-blueprint-nodes.ru.html#entry-configure-weapon-axis-aim-and-stabilization');
  await page.waitForFunction(()=>document.querySelector('tr:target')?.getBoundingClientRect().top<innerHeight);
  await screenshot('weapon-nodes-mobile');
  await page.locator('tr:target .bp-node-preview summary').click();await screenshot('weapon-nodes-mobile-preview');
  assert.deepEqual(evidence.errors,[]);
  assert.deepEqual(evidence.failures,[]);
  evidence.passed=true;
} catch(error) {evidence.error=error.stack;throw error;}
finally {
  fs.writeFileSync('test-results/reader-ux.json',JSON.stringify(evidence,null,2));
  console.log(JSON.stringify({pages:evidence.pages.length,failures:evidence.failures,passed:evidence.passed||false,error:evidence.error},null,2));
  await browser.close();await new Promise(resolve=>server.close(resolve));
}
