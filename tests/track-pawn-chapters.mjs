import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {startPreview} from '../scripts/preview.mjs';
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE||'playwright');
const deltas=JSON.parse(fs.readFileSync('_data/track_panzer_deltas.json','utf8'));
const captions=JSON.parse(fs.readFileSync('_data/unreal_shots.json','utf8'));
const annotations=JSON.parse(fs.readFileSync('_data/unreal_shot_annotations.json','utf8'));
const report={passed:false,values:[],links:0,layouts:[],bookmarks:[],overlays:[],errors:[]};
const output='test-results/track-pawn-chapters';fs.mkdirSync(output,{recursive:true});
const nice=v=>v==='True'?'On':v==='False'?'Off':v===''?'—':v.startsWith('/Script/Engine.StaticMesh')?v.match(/\.([^.' ]+)'$/)?.[1]||v:/^[-+]?\d+(\.\d+)?$/.test(v)?String(Number(Number(v).toFixed(6))):v;
const evidencePath=process.env.TRACK_PAWN_EVIDENCE;
const evidence=evidencePath?JSON.parse(fs.readFileSync(evidencePath,'utf8')):null;
function struct(v){let d=0,s=0,o={};const b=v.slice(1,-1);for(let i=0;i<=b.length;i++){if(b[i]==='(')d++;if(b[i]===')')d--;if(i===b.length||(b[i]===','&&!d)){const p=b.slice(s,i),n=p.indexOf('=');if(n>0)o[p.slice(0,n)]=p.slice(n+1);s=i+1;}}return o;}
assert.equal(deltas.rows.length,92,'Changed parameter inventory drift; review actual example explicitly');
if(evidence){
 assert.equal(evidence.success,true);
 for(const row of deltas.rows){
  const kind=row.kind,index=kind==='solver'?0:1,component=kind==='solver'?'TrackSolver_L':'TrackBuilder_L';
  const read=props=>{const parts=row.name.split('.'),p=props.find(p=>p.name===parts[0]);assert(p,row.name);return parts.length===1?p.value:struct(p.value)[parts[1]]??(parts[1]==='OrientationMode'?'SplineRotation':parts[1].startsWith('b')?'False':'0');};
  assert.equal(row.before,read(evidence.inventory[index].objects[''].properties),row.name+': native default');
  assert.equal(row.value,read(evidence.inventory[2].objects[component].properties),row.name+': saved example');
  assert.notEqual(row.before,row.value,row.name+': unchanged row');
 }
}
for(const locale of ['ru','en'])for(const kind of ['solver','builder']){
 const source=fs.readFileSync(`docs/track-own-pawn-${kind}.${locale}.md`,'utf8');
 for(const row of deltas.rows.filter(r=>r.kind===kind)){
  assert(source.includes('`'+row.label+'`'),locale+': missing field '+row.name);
  const tableRow=source.split(/\r?\n/).find(l=>l.startsWith('|')&&l.includes('`'+row.label+'`')&&l.includes(nice(row.before)+' → '+nice(row.value)));
  assert(tableRow,locale+': missing exact default→example '+row.name);
 }
 report.values.push({locale,kind,count:deltas.rows.filter(r=>r.kind===kind).length,nativeEvidence:Boolean(evidence)});
}
const {server,base}=await startPreview(0);
const browser=await chromium.launch({headless:true,channel:process.platform==='win32'?'msedge':undefined});
const page=await browser.newPage({viewport:{width:1392,height:1050},reducedMotion:'reduce'});
const targetPage=await browser.newPage();
page.on('pageerror',e=>report.errors.push(e.message));
try{
 const chapters=['track-manual-integration','track-own-pawn-solver','track-own-pawn-builder'];
 for(const locale of ['ru','en']){
  for(const route of [...chapters,'track-terms','track-five-examples','track-ground-contact']){
   const response=await page.goto(`${base}/docs/${route}.${locale}.html`);assert.equal(response.status(),200);
   if(chapters.includes(route)){
    assert.equal(await page.locator('.pawn-chapters a').count(),0);
    assert.equal(await page.locator('.pawn-nav-children a').count(),3);
    assert.equal(await page.locator('.pawn-nav-children a[aria-current="page"]').count(),1);
   }
   const links=await page.locator('article a[href]').evaluateAll(es=>es.map(e=>e.href).filter(h=>new URL(h).pathname.startsWith('/Tread_And_Traverse/docs/')));
   for(const href of links){
    const u=new URL(href),file=path.join('_site',u.pathname.slice('/Tread_And_Traverse/'.length));assert(fs.existsSync(file),href);
    if(u.hash){
     const id=decodeURIComponent(u.hash.slice(1));
     if(!fs.readFileSync(file,'utf8').includes('id="'+id+'"')){
      await targetPage.goto(href);assert(await targetPage.evaluate(id=>Boolean(document.getElementById(id)),id),href);
     }
    }
   }
   report.links+=links.length;
  }
  await page.goto(`${base}/docs/track-manual-integration.${locale}.html`);
  const text=await page.locator('article').innerText();assert(text.includes('20'));assert(/return rollers|upper rollers|верхние ролики/i.test(text));
  assert.equal(await page.locator('#shape').getAttribute('data-pawn-chapter-target'),'');
  for(const [id,chapter]of [['shape','solver'],['ground-contact','solver'],['solver-tick','solver'],['links','builder'],['builder-source','builder'],['verify','builder']]){
   await page.goto(`${base}/docs/track-manual-integration.${locale}.html#${id}`);
   await page.waitForURL(`**/track-own-pawn-${chapter}.${locale}.html#${id}`);
   assert.equal(await page.locator(`[id="${id}"]`).count(),1);
   report.bookmarks.push({locale,id,chapter});
  }
  await page.goto(`${base}/docs/track-terms.${locale}.html`);
  for(const id of ['rollers','track','links-connectors','solver','builder'])assert.equal(await page.locator(`[id="${id}"]`).count(),1);
  await page.goto(`${base}/docs/track-five-examples.${locale}.html`);
  const termLinks=page.locator('article > p:nth-of-type(2) a');
  assert.equal(await termLinks.count(),3,'First-use links should point to the three named terms');
  assert((await termLinks.evaluateAll(es=>es.map(e=>e.getAttribute('href')))).every(h=>h.includes('track-terms.'+locale+'.html#')),'Term labels should not link to setup sections');
  assert(await page.locator('article a[href*="dev.epicgames.com"][href*="how-to-set-up-vehicles"]').count());
 }
 for(const [route,id]of [['track-manual-integration','reader-panzer-mesh-physics-context'],['track-manual-integration','reader-panzer-wheel-road-current'],['track-manual-integration','reader-panzer-wheel-front-current'],['track-manual-integration','reader-panzer-wheel-rear-current'],['track-manual-integration','reader-panzer-wheel-array-current'],['track-own-pawn-solver','reader-panzer-ground-context'],['track-own-pawn-solver','reader-panzer-solver-upper-tuning'],['track-own-pawn-solver','reader-panzer-solver-chain-tuning'],['track-own-pawn-builder','reader-panzer-builder-current']]){
  await page.goto(`${base}/docs/${route}.ru.html`);
  const figure=page.locator(`[data-unreal-shot="${id}"]`);await figure.scrollIntoViewIfNeeded();await figure.locator('img').evaluate(i=>i.decode());
  assert.equal(await figure.locator('.shot-directions line').count(),annotations[id].arrows.length+annotations[id].underlines.length);
  const href=await figure.locator('a.unreal-shot__image').getAttribute('href');
  const popup=await browser.newPage();await popup.goto(new URL(href,base).href);
  await popup.locator('#annotations.shot-directions').waitFor();
  assert.equal(await popup.locator('#annotations.shot-directions line').count(),annotations[id].arrows.length+annotations[id].underlines.length);
  assert((await popup.locator('#original').getAttribute('href')).endsWith(captions[id].image));
  await popup.close();
  await page.evaluate(()=>scrollBy(0,-75));await page.screenshot({path:`${output}/cue-${id}.png`});
  report.overlays.push(id);
 }
 for(const locale of ['ru','en'])for(const route of [...chapters,'track-terms','track-ground-contact'])for(const width of [1392,390]){
  await page.setViewportSize({width,height:1050});await page.goto(`${base}/docs/${route}.${locale}.html`);
  await page.locator('article img').evaluateAll(es=>es.forEach(i=>i.loading='eager'));
  await page.waitForFunction(()=>[...document.querySelectorAll('article img')].every(i=>i.complete&&i.naturalWidth>0));
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),route+': overflow '+width);
  await page.screenshot({path:`${output}/${route}-${locale}-${width}.png`,fullPage:true});report.layouts.push({route,locale,width});
 }
 assert.deepEqual(report.errors,[]);report.passed=true;
}finally{fs.writeFileSync(output+'/report.json',JSON.stringify(report,null,2)+'\n');await browser.close();await new Promise(r=>server.close(r));}
console.log({passed:report.passed,values:report.values,links:report.links,layouts:report.layouts.length,bookmarks:report.bookmarks.length,overlays:report.overlays.length});
