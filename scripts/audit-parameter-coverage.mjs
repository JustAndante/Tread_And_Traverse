import fs from 'node:fs';
import path from 'node:path';
const project=process.argv[2];
if(!project)throw Error('Pass the Unreal project directory.');
const inventoryOption=process.argv.find(arg=>arg.startsWith('--inventory='));
const inventoryPath=inventoryOption?.slice('--inventory='.length)||path.join(project,'Saved/Codex/IllustratedDocs_20260906/pilot/capture-evidence.json');
if(inventoryOption&&!fs.existsSync(inventoryPath))throw Error('Inventory file not found: '+inventoryPath);
const inventory=fs.existsSync(inventoryPath)?JSON.parse(fs.readFileSync(inventoryPath,'utf8')):null;
const reflectedLabels=new Map();
for(const entry of inventory?.inventory||[])for(const object of Object.values(entry.objects||{})){
  for(const property of object.properties||[])if(property.label)reflectedLabels.set(property.name,property.label);
}
const normalize=s=>s.toLowerCase().replace(/[^a-z0-9]/g,'');
function declarations(file) {
  const s=fs.readFileSync(file,'utf8'), result=[];
  for(const m of s.matchAll(/UPROPERTY\s*\(/g)) {
    let pos=m.index+m[0].length, depth=1, quote=false, escape=false;
    for(;pos<s.length&&depth;pos++){const c=s[pos];if(escape){escape=false;continue;}if(c==='\\'&&quote){escape=true;continue;}if(c==='"'){quote=!quote;continue;}if(!quote){if(c==='(')depth++;if(c===')')depth--;}}
    const spec=s.slice(m.index,pos);
    if(!/EditAnywhere|EditDefaultsOnly/.test(spec))continue;
    const fullDecl=s.slice(pos,s.indexOf(';',pos));
    const decl=fullDecl.split('=')[0].trim();
    const name=decl.match(/(\w+)\s*$/)?.[1];
    const prefix=s.slice(0,m.index).trimEnd();
    const comment=prefix.endsWith('*/')?prefix.slice(prefix.lastIndexOf('/**')+3,-2).replace(/\s*\*\s*/g,' ').replace(/\s+/g,' ').trim():'';
    if(name)result.push({name,label:spec.match(/DisplayName\s*=\s*"([^"]+)"/)?.[1],description:spec.match(/ToolTip\s*=\s*"([^"]+)"/)?.[1]||comment,defaultValue:fullDecl.slice(fullDecl.indexOf('=')+1).trim()});
  }
  return result;
}
const header=path.join(project,'Plugins/TrackSplineBuilder/Source/TrackSplineBuilder/Public');
const report={};
for(const [kind,file] of [['solver','TrackPhysicsSolverComponent.h'],['builder','TrackSplineBuilderComponent.h'],['builderSettings','TrackSplineBuilderTypes.h']]){
  let props=declarations(path.join(header,file));
  if(kind==='builderSettings'){
    const source=fs.readFileSync(path.join(header,file),'utf8');
    const settings=source.slice(source.indexOf('struct TRACKSPLINEBUILDER_API FTrackSplineBuildSettings'));
    props=props.filter(p=>new RegExp('\\b'+p.name+'\\s*=').test(settings));
  }
  report[kind]={declaredEditable:props.length,locales:{}};
  for(const lang of ['ru','en']){
    const text=normalize(fs.readFileSync('docs/track-'+(kind==='solver'?'settings-reference':'builder-settings')+'.'+lang+'.md','utf8'));
    report[kind].locales[lang]={missing:props.map(p=>({...p,label:p.label||reflectedLabels.get(p.name)||p.name.replace(/^b(?=[A-Z])/,'').replace(/([a-z])([A-Z])/g,'$1 $2')})).filter(p=>!text.includes(normalize(p.label))&&!text.includes(normalize(p.name)))};
  }
}
fs.mkdirSync('test-results',{recursive:true});
fs.writeFileSync('test-results/parameter-coverage.json',JSON.stringify(report,null,2)+'\n');
if(process.argv.includes('--details'))console.log(JSON.stringify(report,null,2));
else for(const [kind,r] of Object.entries(report))console.log(kind+': '+r.declaredEditable+' editable fields; missing '+Object.entries(r.locales).map(([lang,l])=>lang+'='+l.missing.length).join(', '));
if(process.argv.includes('--assert')&&Object.values(report).some(r=>Object.values(r.locales).some(l=>l.missing.length)))process.exitCode=1;
