import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {startPreview} from '../scripts/preview.mjs';
const require=createRequire(import.meta.url);
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const {server,base}=await startPreview(0);
const browser=await chromium.launch({headless:true,...(process.platform==='win32'?{channel:process.env.PLAYWRIGHT_CHANNEL||'msedge'}:{})});
const page=await browser.newPage({viewport:{width:1438,height:1272},reducedMotion:'reduce'});
const report={layouts:[],links:[],errors:[],passed:false};
page.on('pageerror',error=>report.errors.push(error.message));
fs.mkdirSync('test-results/track-quickstart',{recursive:true});
try{
  for(const lang of ['ru','en']){
    const url=`${base}/docs/track-physics-solver.${lang}.html`;
    await page.goto(url,{waitUntil:'load'});
    const text=await page.locator('[data-doc-article]').innerText();
    if(lang==='ru'){
      assert(!/маршрут|звень|дошколь|Control Rig/.test(text),'Rejected wording in quick start');
      assert.match(await page.locator('a[data-search-page][href$="track-links-motion.ru.html"]').innerText(),/Траки/,'Track navigation terminology');
      assert(text.includes('обоих бортов')&&text.includes('RB_Wheel_07'),'Both-side setup');
      assert(!/AnimBP|ошибочного понижения|нижние опорные катки/.test(text),'Advanced details returned to quick start');
    }
    assert.equal(await page.locator('.unreal-shot__source').count(),0,'Obsolete source disclosure');
    assert.equal(await page.locator('.track-component-roles tbody tr').count(),4);
    assert.equal(await page.locator('.track-connector-comparison [data-unreal-shot]').count(),2);
    assert.equal(await page.locator('[data-unreal-shot="t80-track-drive"]').count(),1);
    assert.equal(await page.locator('[data-unreal-shot="t80-track-solver-bindings"]').count(),1);
    assert.equal(await page.locator('[data-unreal-shot="t80-track-end-wheels"]').count(),1);
    const links=await page.locator('[data-doc-article] a[href*="-reference."][href*="#"], [data-doc-article] a[href*="track-builder-settings."][href*="#"]').evaluateAll(nodes=>[...new Set(nodes.map(node=>node.href))]);
    assert(links.length>=19,'Expected direct field links');
    const grouped=Map.groupBy(links,link=>link.split('#')[0]);
    for(const [target,urls] of grouped){
      await page.goto(target,{waitUntil:'load'});
      for(const link of urls){
        const id=decodeURIComponent(new URL(link).hash.slice(1));
        assert(await page.evaluate(value=>!!document.getElementById(value),id),`Missing field anchor ${link}`);
        report.links.push({url:link,exists:true});
      }
    }
    for(const width of [1438,390]){
      await page.setViewportSize({width,height:width===390?844:1272});
      await page.goto(url,{waitUntil:'load'});
      await page.locator('[data-unreal-shot] img').evaluateAll(images=>Promise.all(images.map(async image=>{image.loading='eager';await image.decode();})));
      for(const [name,selector] of [['intro','.track-component-roles'],['bones','#shape-route'],['end-wheels','[data-unreal-shot="t80-track-end-wheels"]'],['connectors','.track-connector-comparison'],['drive','[data-unreal-shot="t80-track-drive"]']]){
        await page.locator(selector).first().evaluate(element=>{
          document.documentElement.style.scrollBehavior='auto';
          window.scrollTo(0,window.scrollY+element.getBoundingClientRect().top-100);
        });
        await page.waitForFunction(s=>{const y=document.querySelector(s).getBoundingClientRect().top;return y>70&&y<130;},selector);
        assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),`${lang} ${width} ${name}: overflow`);
        const screenshot=`test-results/track-quickstart/${lang}-${width}-${name}.png`;
        await page.screenshot({path:screenshot});
        report.layouts.push({lang,width,section:name,screenshot,passed:true});
      }
      await page.goto(url,{waitUntil:'load'});
      await page.locator(`a[href$="track-builder-settings.${lang}.html#use-fixed-link-count"]`).click();
      await page.waitForFunction(()=>{const element=document.getElementById('use-fixed-link-count');if(!element)return false;const y=element.closest('tr').getBoundingClientRect().top;return y>=65&&y<innerHeight-70;});
      await page.screenshot({path:`test-results/track-quickstart/${lang}-${width}-field-link.png`});
      report.layouts.push({lang,width,section:'field-link',passed:true});
      for(const anchor of ['rotation-sources','wheel-index']){
        await page.goto(url,{waitUntil:'load'});
        await page.locator(`a[href$="track-links-motion.${lang}.html#${anchor}"]`).click();
        await page.waitForFunction(id=>{
          const element=document.getElementById(id);if(!element)return false;
          const y=element.getBoundingClientRect().top;return y>=65&&y<innerHeight-70;
        },anchor);
        report.layouts.push({lang,width,section:anchor+'-link',passed:true});
      }
    }
  }
  assert.deepEqual(report.errors,[]);
  report.passed=true;
}finally{
  fs.writeFileSync('test-results/track-quickstart.json',JSON.stringify(report,null,2)+'\n');
  await browser.close();server.close();
}
console.log(JSON.stringify({layouts:report.layouts.length,fieldLinks:report.links.length,errors:report.errors,passed:report.passed}));
