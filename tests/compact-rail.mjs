import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {startPreview} from '../scripts/preview.mjs';
const {chromium} = createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE || 'playwright');
const {server, base} = await startPreview(0);
const browser = await chromium.launch({headless:true, ...(process.platform==='win32'?{channel:'msedge'}:{})});
const context = await browser.newContext({viewport:{width:960,height:1000},reducedMotion:'reduce'});
const page = await context.newPage();
const folder = 'test-results/compact-rail';
fs.mkdirSync(folder,{recursive:true});
const report = {passed:false, checks:[], layouts:[], screens:[], errors:[]};
page.on('pageerror',e=>report.errors.push(e.message));
async function open(name='track-physics-solver',lang='ru') {
  const r = await page.goto(base+'/docs/'+name+'.'+lang+'.html');
  assert.equal(r.status(),200);
  await page.evaluate(()=>document.fonts.ready);
}
async function shot(name) {
  const path=folder+'/'+name+'.png';
  await page.screenshot({path});
  report.screens.push(path);
}
const toggle=page.locator('[data-rail-toggle]');
const rail=page.locator('[data-product-rail]');
const menu=page.locator('[data-product-sidebar]');
async function expanded(value) {
  await page.waitForFunction(v=>document.body.classList.contains('is-rail-expanded')===v,value);
  await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
  assert.equal(await toggle.getAttribute('aria-expanded'),String(value));
  assert.equal(await menu.isVisible(),value);
  if (value) assert.notEqual(await page.locator('.product-sidebar').evaluate(el=>getComputedStyle(el).backgroundColor),'rgba(0, 0, 0, 0)','expanded overlay must remain readable');
}
async function width(w,h=1000) {
  await page.setViewportSize({width:w,height:h});
  if (page.url()==='about:blank') return;
  await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
  await page.waitForFunction(()=>Math.abs(parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--doc-header-height'))-document.querySelector('.site-header').getBoundingClientRect().height)<2);
}
try {
  for (const lang of ['ru','en']) {
    await width(960);
    await open('track-physics-solver',lang);
    assert.equal(await rail.locator('.product-rail__group').count(),5);
    assert.equal(await rail.locator('.product-rail__group[aria-current=true]').count(),1);
    assert.equal(await menu.isVisible(),false);
    assert.equal(await page.locator('[data-doc-search]').count(),1);
    assert.equal(await page.locator('.product-nav').count(),1);
    const style=await page.evaluate(()=>{
      const rail=document.querySelector('.product-sidebar'),button=document.querySelector('.product-rail__group[aria-current=true]');
      const r=rail.getBoundingClientRect(),b=button.getBoundingClientRect(),s=getComputedStyle(rail),v=getComputedStyle(button),t=getComputedStyle(document.querySelector('[data-rail-toggle]'));
      return {background:s.backgroundColor,border:s.borderRightWidth,shadow:s.boxShadow,inset:b.left>r.left&&b.right<r.right,radius:parseFloat(v.borderRadius),selection:v.backgroundColor,selectionShadow:v.boxShadow,toggleBorder:t.borderTopWidth};
    });
    assert.equal(style.background,'rgba(0, 0, 0, 0)');
    assert.equal(style.border,'0px');assert.equal(style.shadow,'none');
    assert(style.inset&&style.radius>=6);assert.notEqual(style.selection,'rgba(0, 0, 0, 0)');
    assert.equal(style.selectionShadow,'none');assert.equal(style.toggleBorder,'0px');
    await toggle.click();
    await expanded(true);
    assert(await page.locator('.product-nav a.is-active').isVisible());
    await page.keyboard.press('Escape');
    await expanded(false);
    assert(await toggle.evaluate(el=>el===document.activeElement));
    await toggle.press('Enter');
    await expanded(true);
    await toggle.click();
    await expanded(false);

    await rail.locator('.product-rail__group').last().click();
    await expanded(true);
    assert(await page.locator('.product-nav__group').last().locator('summary').evaluate(el=>el===document.activeElement));
    const bounds=await page.locator('.product-nav__group').last().locator('summary').boundingBox();
    assert(bounds.y>=0 && bounds.y+bounds.height<1000);
    await page.locator('article h1').click();
    await expanded(false);
    await rail.locator('[data-rail-search]').click();
    await expanded(true);
    const search=page.locator('[data-doc-search]');
    assert(await search.evaluate(el=>el===document.activeElement));
    await search.fill('Target Spline');
    await page.locator('[data-doc-search-results] a').first().waitFor({state:'visible'});
    assert((await page.locator('[data-doc-search-results] a').count())>0);
    await page.keyboard.press('Escape');
    await expanded(false);
    assert(await rail.locator('[data-rail-search]').evaluate(el=>el===document.activeElement));
    await rail.locator('[data-doc-toggle=outline]').click();
    assert(await page.locator('[data-doc-sidebar]').isVisible());
    await page.keyboard.press('Escape');
    assert.equal(await page.locator('.doc-mobile-open').count(),0);
    assert(await rail.locator('[data-doc-toggle=outline]').evaluate(el=>el===document.activeElement));
    report.checks.push(lang+': five groups, bottom expand/collapse, keyboard/Escape/outside close, single original search/menu, outline');
  }
  await open('track-physics-solver');
  for(const w of [673,768,928,960,1114,1200,1280]) {
    await width(w);
    assert(await rail.isVisible(),String(w));
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),String(w)+' overflow');
    const layout=await page.evaluate(()=>{
      const r=document.querySelector('.product-sidebar').getBoundingClientRect();
      const a=document.querySelector('article').getBoundingClientRect();
      const b=document.querySelector('[data-rail-toggle]').getBoundingClientRect();
      const h=document.querySelector('.site-header').getBoundingClientRect();
      return {railWidth:r.width,railTop:r.top,headerBottom:h.bottom,articleLeft:a.left,buttonBottom:b.bottom,articleWidth:a.width};
    });
    assert.equal(layout.railWidth,56);
    assert(layout.articleLeft>=56 && layout.articleWidth>500);
    assert(Math.abs(layout.railTop-layout.headerBottom)<2);
    assert.equal(layout.buttonBottom,1000);
    report.layouts.push({width:w,...layout});
    if([768,960,1200].includes(w)) await shot('collapsed-'+w);
    if(w===960) {
      await rail.locator('.product-rail__group').nth(1).hover();await shot('hover-960');
      await page.locator('article h1').hover();
      await toggle.click();await expanded(true);await shot('expanded-960');await toggle.click();
      await page.locator('[data-theme-toggle]').click();await shot('light-960');
      await page.locator('[data-theme-toggle]').click();
    }
  }
  await width(960,560);
  await rail.locator('[data-rail-groups]').evaluate(el=>el.scrollTop=el.scrollHeight);
  let b=await toggle.boundingBox();assert.equal(b.y+b.height,560);
  await toggle.click();await expanded(true);
  await menu.evaluate(el=>el.scrollTop=el.scrollHeight);
  b=await toggle.boundingBox();assert.equal(b.y+b.height,560);
  await shot('expanded-short');
  await toggle.click();
  await width(1281);
  assert.equal(await rail.isVisible(),false);
  assert(await menu.isVisible());
  await width(1392);
  assert.equal(await toggle.isVisible(),false);
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  await shot('wide-1392');
  await width(960);
  await toggle.click();await expanded(true);
  await width(390,844);
  assert.equal(await rail.isVisible(),false);
  assert.equal(await menu.isVisible(),false);
  assert(await page.locator('.doc-tools [data-doc-toggle=product]').evaluate(el=>el===document.activeElement));
  await page.locator('.doc-tools [data-doc-toggle=product]').click();
  assert(await menu.isVisible());
  await page.keyboard.press('Escape');
  assert.equal(await menu.isVisible(),false);
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  await shot('phone-390');
  await width(960);
  assert(await rail.isVisible());
  assert.equal(await menu.isVisible(),false);
  await rail.locator('.product-rail__group').last().focus();
  await width(1392);
  assert(await page.locator('[data-product-sidebar] > summary').evaluate(el=>el===document.activeElement));
  report.checks.push('673–1280px compact; short-window bottom control; wide/phone modes and focused resize recovery');

  await width(960);
  await open('track-blueprint-nodes');
  assert.equal(await rail.locator('.product-rail__group[aria-current=true]').innerText(),'Справочник');
  await toggle.click();await expanded(true);
  await page.locator('.product-nav a.is-active').waitFor({state:'visible'});
  await shot('active-reference-expanded');
  await open('vehicle-weapon-system');
  assert.equal(await rail.count(),0);
  assert.equal(await page.locator('body.has-compact-rail').count(),0);
  assert(await menu.isVisible());
  await width(390,844);
  await page.locator('.doc-tools [data-doc-toggle=product]').click();
  assert(await menu.isVisible());
  await page.keyboard.press('Escape');
  assert.equal(await menu.isVisible(),false);
  report.checks.push('active group reflects current article; other product keeps existing sidebar/mobile behavior');
  assert.deepEqual(report.errors,[]);
  report.passed=true;
} finally {
  fs.writeFileSync(folder+'/report.json',JSON.stringify(report,null,2)+'\n');
  await browser.close();server.close();
}
console.log(JSON.stringify({passed:report.passed,checks:report.checks,layouts:report.layouts.length,errors:report.errors}));
