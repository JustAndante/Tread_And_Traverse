import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';

// Guard the source, so generated Markdown cannot silently break Jekyll tables.
const errors=[];
const definitions=JSON.parse(fs.readFileSync('assets/js/blueprint-nodes.js','utf8').match(/var nodes = (\{.*\});/)[1]);
for(const lang of ['ru','en']) {
  const file='docs/vehicle-weapon-blueprint-nodes.'+lang+'.md';
  const source=fs.readFileSync(file,'utf8');
  const names=[...source.matchAll(/^\| \x60([^\x60]+)\x60 \|/gm)].map(m=>m[1]);
  for(const name of names)if(!definitions[name])errors.push(file+' missing node preview: '+name);
  assert.equal(names.length,111,file+' curated-node count changed; review the API update explicitly');
}
for(const file of fs.readdirSync('docs').filter(f=>f.endsWith('.md'))) {
  const lines=fs.readFileSync(path.join('docs',file),'utf8').split(/\r?\n/);
  let fenced=false;
  for(let i=0;i<lines.length;i++) {
    if(/^\s*(```|~~~)/.test(lines[i]))fenced=!fenced;
    if(fenced)continue;
    if(i && /^#{1,6}\s/.test(lines[i]) && /^\|.*\|\s*$/.test(lines[i-1]))errors.push(file+':'+(i+1)+' missing blank line after table');
  }
}
for(const product of ['weapon','track']) {
  const tasks=product==='weapon'?['installations','aiming','ui','replication','troubleshooting']:['chaos-vehicle','wheel-shape','ground-contact','links-motion','quality-network','troubleshooting'];
  for(const task of tasks)for(const lang of ['ru','en']) {
    const file='docs/'+product+'-'+task+'.'+lang+'.md', source=fs.readFileSync(file,'utf8');
    for(const marker of ['task-outcome','{#prerequisites}','page-nav'])if(!source.includes(marker))errors.push(file+' missing '+marker);
  }
}
assert.deepEqual(errors,[]);
console.log('Source checks passed: table boundaries, 111 RU/EN node previews and 22 bilingual task-page structures.');
