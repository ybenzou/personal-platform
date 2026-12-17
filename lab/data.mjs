import fs from 'node:fs';
import {read,json,write,scan} from './archive.mjs';
import {catalog} from './catalog.mjs';
import {history} from './history.mjs';
import {hash} from './session.mjs';
import assert from 'node:assert/strict';
const root='archive/md-001',project='projects/math-design/experiments/MD-001';
export const base='inputs/experiments/MD-001';
export const siteBase=read('site/intro.json');
export function materialize(){
 const p=read(root+'/protocol.json');
 const files={'inputs/runtime.js':fs.readFileSync('.tmp/runtime.js','utf8'),'inputs/catalog.json':JSON.stringify(catalog()),'inputs/site.json':JSON.stringify(siteBase)};
 const trial={...read('site/study.json'),model:p.model,effort:p.effort,minutes:p.minutes,order:p.order,skill:'MathDesign 1.0.0',commit:p.commit,protocol:'evidence/protocol.json',archive:'downloads/MD-001.zip'};
 for(const name of ['control','experimental']){
  const folder=root+'/'+name,manifest=read(folder+'/manifest.json');
  const geometry=read(project+'/geometry.json')[name];
  const source=base+'/'+name+'.html';
  files[source]=fs.readFileSync(folder+'/original/index.html','utf8');
  assert.equal(hash(files[source]),geometry.sourceHash);
  assert.equal(geometry.sourceHash,manifest.outputs['index.html']);
  const events=read(folder+'/events.json');
  const copy=trial.runs[name];
  geometry.paths.forEach((p,i)=>p.name=i?'Hindwing':'Forewing');
  Object.assign(geometry,{logic:copy.logic,continuity:copy.continuity});
  trial.runs[name]={...copy,history:history(name),
    source,sha256:geometry.sourceHash,events:'evidence/'+name+'/events.json',process:'downloads/'+name+'.zip',
    draft:base+'/'+name+'-draft.html',report:'evidence/geometry.json',
    seconds:Math.round(manifest.elapsedMs/1000),calls:manifest.tools,tokens:manifest.usage?.totalTokens??null,
    geometry};
  const first=fs.readFileSync(folder+'/snapshots/'+geometry.timeline[0].hash,'utf8');
  files[trial.runs[name].draft]=name==='experimental'?'<!DOCTYPE html><meta charset="utf-8"><style>body{margin:0}svg{display:block;width:100vw;height:100vh}</style>'+first:first;
  assert(events.some(e=>e.tool==='lab_preview'&&e.success));
 }
 files[base+'/results.json']=JSON.stringify(trial,null,2);
 Object.values(files).forEach(scan);return files;
}
if(process.argv[1]?.endsWith('data.mjs'))json('.private/site-inputs.json',materialize());
