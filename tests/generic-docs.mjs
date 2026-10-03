import fs from 'node:fs';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {startPreview} from '../scripts/preview.mjs';
const require=createRequire(import.meta.url);
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const decisions={
  'blueprint-authoring':'Labelled example consumer; native BP/API names preserved, inheritance optional.',
  'roadmap':'Generic demo-vehicle test matrix; no unfinished example claimed as tuned.',
  'track-blueprint-nodes':'Distinct authored/automatic lifecycle; no universal mandatory node chain.',
  'track-builder-settings':'Per-field reference, optional Solver/connectors, orientation and motion explained.',
  'track-chaos-vehicle':'Plugin-only Chaos data boundary; Epic owns generic vehicle setup.',
  'track-diagnostics-reference':'Solver editor-only drawing only; no removed diagnostics component or recorder.',
  'track-ground-contact':'Automatic Solver route only; independent from Chaos collision and authored spline.',
  'track-links-motion':'Real link/connector pair; Planar rationale; Chaos/manual speed; labelled steering example.',
  'track-physics-solver':'RU: component roles and current plugin-content tour with native folder/asset captures. EN retains the generic overview.',
  'track-five-examples':'Five individual layout analyses backed by actual wheel, Solver and Builder settings.',
  'track-demo-play':'Installation, demo map and Play controls; input/collision architecture is linked in Overview, with no manual project Config requirement.',
  'track-manual-integration':'Separate own-Pawn route; included master components are not re-added in quick start.',
  'track-own-pawn-solver':'Own-Pawn Solver chapter; saved Panzer IV deltas are distinguished from native defaults and universal setup.',
  'track-own-pawn-builder':'Own-Pawn Builder chapter; skeletal-bone travel, radius source, ISM outputs and per-side verification.',
  'track-terms':'Bilingual running-gear vocabulary and Solver/Builder/Chaos responsibilities, linked from first-use terms.',
  'track-quality-network':'Generic local ownership policy; included Panzer IV settings are an example, not a universal preset.',
  'track-settings-reference':'Editable Solver fields covered; source defaults distinguished from five-variant demo settings.',
  'track-troubleshooting':'Generic symptoms; optional five-variant steering/RPM integration separated.',
  'track-wheel-shape':'Bone roles and actual Panzer IV prefix/index/suffix mapping; no required parent chain.',
  'vehicle-weapon-blueprint-nodes':'Native searchable API retained; generic vehicle prose and example consumer.',
  'vehicle-weapon-reference':'Generic owner contract, ammo/reload responsibilities and labelled example profiles.',
  'vehicle-weapon-system':'Own Pawn route; native asset class names retained, example inheritance optional.',
  'weapon-aiming':'Own Pawn update order; master graph explicitly an integration example.',
  'weapon-installations':'T-80 primary axis example; T-90 fixed socket is distinctive case.',
  'weapon-replication':'Generic component integration and local/viewer responsibility.',
  'weapon-troubleshooting':'Generic weapon symptoms; T-90 delayed ejection is a labelled special case.',
  'weapon-ui':'Custom widget workflow; BP_UI_Base is an example consumer.'
};
const files=['index.md','ru/index.md','en/index.md',...fs.readdirSync('docs').filter(f=>/\.(en|ru)\.md$/.test(f)).map(f=>'docs/'+f)];
const report={pages:[],screens:[],layoutChecks:[],passed:false};
for(const lang of ['ru','en']){
  const diagnostics=fs.readFileSync(`docs/track-diagnostics-reference.${lang}.md`,'utf8');
  assert(diagnostics.includes('Draw Wheel Guide Circles')&&diagnostics.includes('Draw Solved Track Loop'));
  assert(!/Track Physics Diagnostics|Record Detailed Diagnostics|Copy-Ready Diagnostic Log|track-diagnostics-defaults/.test(diagnostics));
}
for(const file of files){
  const text=fs.readFileSync(file,'utf8');
  const stem=file.replace(/^docs\//,'').replace(/\.(ru|en)\.md$/,'');
  const decision=file.endsWith('index.md')?'Generic language/product navigation; movement and visual tracks separated.':decisions[stem];
  assert(decision,'Missing editorial decision: '+file);
  assert(!/Leopard|готовые танки|готовых танка|all three tanks|component-flow\.svg/i.test(text),file+': stale model/pipeline assumption');
  report.pages.push({file,sha256:crypto.createHash('sha256').update(text).digest('hex'),decision,status:'DONE'});
}
const {server,base}=await startPreview(0);
const browser=await chromium.launch({headless:true,...(process.platform==='win32'?{channel:process.env.PLAYWRIGHT_CHANNEL||'msedge'}:{})});
const context=await browser.newContext({viewport:{width:1440,height:1000},reducedMotion:'reduce'});
const page=await context.newPage();
fs.mkdirSync('test-results/generic',{recursive:true});
try{
  const targets=[['track-physics-solver','#demo-setup'],['track-five-examples','#panther'],['track-demo-play','#play'],['track-chaos-vehicle','#wheel-setups'],['track-manual-integration','#components'],['track-links-motion','.mesh-role-pair'],['track-wheel-shape','#bone-hierarchy']];
  for(const lang of ['ru','en'])for(const [stem,selector] of targets){
    await page.goto(`${base}/docs/${stem}.${lang}.html`,{waitUntil:'load'});
    const article=page.locator('[data-doc-article]');
    assert(await article.locator(selector).count(),stem+': missing new section');
    assert(await page.locator(`[data-product-sidebar] a[href$="track-chaos-vehicle.${lang}.html"]`).count(),stem+': Chaos navigation missing');
    if(stem==='track-physics-solver')assert.equal(await page.locator('[data-unreal-shot^="five-"]').count(),lang==='ru'?9:0);
    if(stem==='track-demo-play')assert.deepEqual(await page.locator('[data-unreal-shot^="five-"]').evaluateAll(items=>items.map(item=>item.dataset.unrealShot)),['five-show-plugin-content','five-browser-map','five-demo-current-ui']);
    if(stem==='track-links-motion')assert.equal(await page.locator('.mesh-role-pair [data-unreal-shot]').count(),2);
    for(const width of [1440,390])for(const theme of ['light','dark']){
      await page.setViewportSize({width,height:width===390?844:1000});
      await page.evaluate(t=>document.documentElement.dataset.theme=t,theme);
      await page.locator('[data-unreal-shot] img').evaluateAll(imgs=>Promise.all(imgs.map(async i=>{i.loading='eager';await i.decode();})));
      // Align the reviewed section, not merely the nearest already-visible pixel.
      await page.locator(selector).first().evaluate(e=>e.scrollIntoView({block:'start'}));
      await page.evaluate(()=>scrollBy(0,-90));
      const bounds=await page.evaluate(()=>({scroll:document.documentElement.scrollWidth,bad:[...document.querySelectorAll('.mesh-role-pair figure,.unreal-shot')].filter(e=>e.getBoundingClientRect().right>innerWidth+1).length}));
      assert(bounds.scroll<=width&&!bounds.bad,`${stem}.${lang} ${width}: overflow ${JSON.stringify(bounds)}`);
      report.layoutChecks.push({page:stem+'.'+lang,width,theme,status:'PASS'});
      if(lang==='ru'){
        const image=`test-results/generic/${stem}-${width}-${theme}.png`;
        await page.screenshot({path:image});report.screens.push(image);
      }
    }
  }
  report.passed=true;
}finally{
  fs.writeFileSync('test-results/generic-docs.json',JSON.stringify(report,null,2)+'\n');
  await browser.close();server.close();
}
console.log(JSON.stringify({reviewedPages:report.pages.length,layoutChecks:report.layoutChecks.length,passed:report.passed}));
