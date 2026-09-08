// Import original native Unreal PNGs; no compositing, image editing or BP writes.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
const directories=process.argv.slice(2);
if(!directories.length) throw new Error('Usage: node scripts/import-unreal-shots.mjs capture-directory [newer-directory ...]');
const captions=JSON.parse(fs.readFileSync('_data/unreal_shot_captions.json','utf8'));
const previous=fs.existsSync('_data/unreal_shots.json')?JSON.parse(fs.readFileSync('_data/unreal_shots.json','utf8')):{};
const captures=new Map();
for(const directory of directories) {
  const report=JSON.parse(fs.readFileSync(path.join(directory,'capture-evidence.json'),'utf8'));
  for(const capture of report.captures||[]) if(capture.request?.id && capture.image) captures.set(capture.request.id,capture);
}
const data={};
fs.mkdirSync('assets/images/unreal',{recursive:true});
for(const [id,locales] of Object.entries(captions)) {
  const capture=captures.get(id);
  if(!capture?.capture?.startsWith('Native Unreal Engine')) throw new Error(`Missing native provenance: ${id}`);
  const png=fs.readFileSync(capture.image);
  if(png.subarray(0,8).toString('hex')!=='89504e470d0a1a0a') throw new Error(`Invalid PNG: ${id}`);
  const destination=`assets/images/unreal/${id}.png`;
  fs.copyFileSync(capture.image,destination);
  const request=capture.request;
  const nativeDefaults=request.asset.startsWith('/Script/');
  const date=request.date||previous[id]?.date||fs.statSync(capture.image).mtime.toISOString().slice(0,10);
  data[id]={image:`/${destination}`,width:png.readUInt32BE(16),height:png.readUInt32BE(20),
    asset:request.asset,location:nativeDefaults?'Native Class Defaults → Details':request.graph?`Graph: ${request.graph}`:request.kind==='mesh'?'Static Mesh asset → preview scene':request.kind==='components'?'Components':request.component?`Component: ${request.component} → Details`:'Asset / Class Defaults → Details',
    kind:nativeDefaults?'class-defaults':request.kind||'details',date,engine:'5.4',
    sha256:crypto.createHash('sha256').update(png).digest('hex'),
    sourceObject:capture.object,request,...locales};
}
fs.writeFileSync('_data/unreal_shots.json',JSON.stringify(data,null,2)+'\n');
console.log(`${Object.keys(data).length} native Unreal images imported with provenance and bilingual captions.`);
