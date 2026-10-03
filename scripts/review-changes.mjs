// Local review snapshots: generated data stays outside the published site.
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {pathToFileURL} from 'node:url';
const hash=bytes=>crypto.createHash('sha256').update(bytes).digest('hex');
const prefix='/Tread_And_Traverse';
const comparableHtml=html=>(html||'').replace(/>\s+</g,'><').trim();
function mediaDecorations(html=''){
 const result={};
 for(const figure of html.matchAll(/<figure\b[^>]*>[\s\S]*?<\/figure>/gi)){
  const src=figure[0].match(/<img\b[^>]*\bsrc="([^"]+)"/i)?.[1];
  if(!src)continue;
  const overlays=[...figure[0].matchAll(/<svg\b[^>]*class="[^"]*shot-directions[^"]*"[\s\S]*?<\/svg>/gi)].map(m=>m[0]).join('');
  if(overlays)result[src]=hash(overlays);
 }
 return result;
}
async function writeJson(file,data){
 await fs.mkdir(path.dirname(file),{recursive:true});
 const temporary=file+'.tmp';await fs.writeFile(temporary,JSON.stringify(data,null,2)+'\n');
 await fs.rename(temporary,file);
}
export async function snapshotSite(root){
 const site=path.resolve(root,'_site'),pages={};
 for(const name of await fs.readdir(path.join(site,'docs'))){
  if(!/^[\w.-]+\.(ru|en)\.html$/.test(name))continue;
  const html=await fs.readFile(path.join(site,'docs',name),'utf8');
  const article=html.match(/<article\b[^>]*data-doc-article[^>]*>[\s\S]*?<\/article>/i)?.[0];
  if(!article)continue;
  const media={};
  for(const match of article.matchAll(/<img\b[^>]*\bsrc="([^"]+)"/gi)){
   const src=match[1];if(!src.startsWith(prefix+'/'))continue;
   const file=path.resolve(site,src.slice(prefix.length+1));
   if(!file.startsWith(site+path.sep))continue;
   try{media[src]=hash(await fs.readFile(file));}catch{media[src]=null;}
  }
  pages[prefix+'/docs/'+name]={html:article,renderedHash:hash(html),media,decorations:mediaDecorations(article)};
 }
 return pages;
}
export async function beginReview(root,label='Documentation iteration',{baselineRoot=root}={}){
 const baseline={version:1,iteration:{id:crypto.randomUUID(),label,startedAt:new Date().toISOString()},pages:await snapshotSite(baselineRoot)};
 if(!Object.keys(baseline.pages).length)throw new Error('No built documentation articles in baseline; build the site before starting review');
 await writeJson(path.join(root,'.local-edits/review/baseline.json'),baseline);
 return {pages:Object.keys(baseline.pages).length,iteration:baseline.iteration};
}
export async function finishReview(root){
 const folder=path.join(root,'.local-edits/review');
 const baseline=JSON.parse(await fs.readFile(path.join(folder,'baseline.json'),'utf8'));
 if(baseline.version!==1||!Object.keys(baseline.pages||{}).length)throw new Error('Unsupported or empty review baseline');
 const current=await snapshotSite(root),pages={};
 for(const [route,after]of Object.entries(current)){
  const before=baseline.pages[route];
  const beforeDecorations=before?.decorations||mediaDecorations(before?.html);
  const changedImages=Object.entries(after.media).filter(([src,value])=>value!==before?.media?.[src]||after.decorations[src]!==beforeDecorations[src]).map(([src])=>src);
  if(comparableHtml(before?.html)===comparableHtml(after.html)&&!changedImages.length)continue;
  pages[route]={beforeHtml:before?.html||'<article data-doc-article></article>',renderedHash:after.renderedHash,changedImages};
 }
 const latest={version:1,iteration:{...baseline.iteration,finishedAt:new Date().toISOString()},pages};
 await writeJson(path.join(folder,'latest.json'),latest);
 return {pages:Object.keys(pages).length,iteration:latest.iteration};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(path.resolve(process.argv[1])).href){
 const command=process.argv[2],root=process.cwd(),args=process.argv.slice(3);
 const beforeRoot=args.find(a=>a.startsWith('--before-root='))?.slice(14);
 if(command==='begin')console.log(await beginReview(root,args.find(a=>!a.startsWith('--'))||undefined,{baselineRoot:beforeRoot||root}));
 else if(command==='finish')console.log(await finishReview(root));
 else throw new Error('Usage: node scripts/review-changes.mjs begin [label] | finish');
}
