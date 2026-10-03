import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {createServer} from 'node:http';
const require=createRequire(import.meta.url);
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const shots=JSON.parse(fs.readFileSync('_data/track_node_shots.json','utf8'));
const site=path.resolve('_site'),basePath='/Tread_And_Traverse',folder='test-results/track-native-nodes';
fs.mkdirSync(folder,{recursive:true});
const server=createServer((req,res)=>{let url;try{url=new URL(req.url,'http://local');}catch{res.writeHead(400).end();return;}
 const relative=decodeURIComponent(url.pathname).replace(basePath,'');const file=path.resolve(site,'.'+relative);
 if(!file.startsWith(site+path.sep)||!fs.existsSync(file)||fs.statSync(file).isDirectory()){res.writeHead(404).end();return;}
 const mime={'.html':'text/html','.js':'text/javascript','.json':'application/json','.css':'text/css','.png':'image/png','.svg':'image/svg+xml'};
 res.setHeader('Content-Type',mime[path.extname(file)]||'application/octet-stream');res.end(fs.readFileSync(file));});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const base='http://127.0.0.1:'+server.address().port+basePath;
const browser=await chromium.launch({headless:true,...(process.platform==='win32'?{channel:'msedge'}:{})});
const page=await browser.newPage({viewport:{width:1524,height:1100}});
const report={passed:false,nodes:Object.keys(shots).length,layouts:[],screens:[],errors:[]};
page.on('pageerror',e=>report.errors.push(e.message));
page.on('response',r=>{if(r.status()>=400)report.errors.push(r.status()+' '+r.url());});
async function screenshot(label){const file=folder+'/'+label+'.png';await page.screenshot({path:file});report.screens.push(file);}
try{
 assert.equal(Object.keys(shots).length,26);
 for(const [name,shot] of Object.entries(shots)){
  assert(shot.capture.includes('Native Unreal Engine 5.4 K2'));assert.equal(shot.scale,1.5);
  const bytes=fs.readFileSync('.'+shot.image);assert.equal(bytes.readUInt32BE(16),shot.width);assert.equal(bytes.readUInt32BE(20),shot.height);
  assert.equal(crypto.createHash('sha256').update(bytes).digest('hex'),shot.sha256);
  assert(shot.pins.some(pin=>!pin.hidden),name+' native pins missing');
 }
 for(const lang of ['ru','en'])for(const width of [1920,1428,1100,760,390]){
  await page.setViewportSize({width,height:width===390?844:1100});
  await page.goto(base+'/docs/track-blueprint-nodes.'+lang+'.html');
  await page.locator('.bp-native-shot').first().waitFor();
  assert.equal(await page.locator('script[src*="blueprint-nodes.js"]').count(),0,'reconstructed node renderer is not loaded');
  assert.equal(await page.locator('.bp-mini-node').count(),0);
  assert.equal(await page.locator('.bp-native-preview, .bp-node-preview').count(),0,'Track node images must not be collapsed');
  assert.equal(await page.locator('.bp-mini-node').count(),0);
  assert.equal(await page.locator('.bp-native-node-table .bp-native-shot').count(),26);
  assert.equal(await page.locator('.bp-native-node-table .bp-node-cell > code').count(),26);
  assert.equal(await page.locator('.bp-native-node-table .bp-node-cell > code').first().isVisible(),false,'node name must not be repeated above its native screenshot');
  assert.equal(await page.locator('.bp-native-node-table td:first-child').evaluateAll(cells=>cells.filter(cell=>cell.querySelector('.bp-native-shot')).every(cell=>{
   const image=cell.querySelector('.bp-native-shot'),link=cell.querySelector('.doc-permalink');
   return !!link&&link.compareDocumentPosition(image)&Node.DOCUMENT_POSITION_FOLLOWING;
  })),true,'table permalink must precede each inline node image');
  const seen=await page.locator('.bp-native-node-table .bp-native-shot').evaluateAll(es=>es.map(e=>e.dataset.nativeNode));
  assert.equal(new Set(seen).size,26);
  for(const name of seen)assert(shots[name],name);
  for(const img of await page.locator('.bp-native-shot img').all()){
   await img.scrollIntoViewIfNeeded();await img.evaluate(e=>e.decode());
   const result=await img.evaluate(e=>({w:e.naturalWidth,h:e.naturalHeight,width:e.getBoundingClientRect().width,right:e.getBoundingClientRect().right,left:e.getBoundingClientRect().left}));
   const name=await img.locator('..').getAttribute('data-native-node');
   assert.equal(result.w,shots[name].width);assert.equal(result.h,shots[name].height);
   assert(result.width>200&&result.left>=0&&result.right<=width,name+' screenshot clipped at '+width);
  }
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  for(const anchor of (lang==='ru'?['rebuild-track','set-track-speed','update-track-offset','generate-controls-from-wheel-rig','builder-nodes']:['builder-nodes','solver-nodes']))assert.equal(await page.locator('#'+anchor).count(),1);
  report.layouts.push({lang,width,previews:26,overflow:false});
  await page.locator('.bp-native-node-table a[data-native-node="Rebuild Track"]').first().scrollIntoViewIfNeeded();
  if(lang==='ru')await screenshot('ru-'+width+'-builder');
 }
 await page.setViewportSize({width:1524,height:1100});await page.goto(base+'/docs/track-blueprint-nodes.ru.html');
 const preview=page.locator('.bp-native-node-table a[data-native-node="Rebuild Track"]').first();
 const [popup]=await Promise.all([page.waitForEvent('popup'),preview.click()]);
 await popup.waitForLoadState();assert.equal((await popup.locator('img').getAttribute('src')).endsWith('/track-node-rebuild-track.png'),true);
 await popup.close();
 for(const [name,id]of [['stateless','rebuild-track-from-spline'],['quality','set-external-runtime-quality']]){
  await page.locator('a[href$="track-node-'+id+'.png"]').scrollIntoViewIfNeeded();await screenshot('ru-'+name);
 }
 await page.locator('#differential-drive').scrollIntoViewIfNeeded();await screenshot('ru-helpers');
 await page.goto(base+'/docs/vehicle-weapon-blueprint-nodes.ru.html');
 assert(await page.locator('.bp-mini-node').count()>100,'unrelated weapon previews retained');
 assert.equal(await page.locator('.bp-native-shot').count(),0);
 assert.deepEqual(report.errors,[]);report.passed=true;
}catch(error){report.error=error.stack;throw error;}
finally{fs.writeFileSync(folder+'/report.json',JSON.stringify(report,null,2));console.log(JSON.stringify(report));await browser.close();await new Promise(resolve=>server.close(resolve));}
