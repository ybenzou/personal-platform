import './verify.mjs';
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {read,write,json,walk,seal,bundle,scan} from './archive.mjs';
import {materialize,siteBase} from './data.mjs';
import {hash} from './session.mjs';
const dist='dist',md='archive/md-001',host='archive/site-001',project='projects/math-design/experiments/MD-001';
const cp=(a,b)=>fs.cpSync(a,b,{recursive:true});
function exportOriginal(folder,target){
 for(const file of walk(folder)){
  if(file==='index.html'||file.startsWith('public/'))cp(folder+'/'+file,target+'/'+file);
 }
}
const inputs=materialize();
fs.rmSync(dist,{recursive:true,force:true});fs.mkdirSync(dist);
for(const [file,value] of Object.entries(inputs))write(dist+'/'+file,value);
json(dist+'/inputs/site.json',siteBase);
exportOriginal('site',dist);
cp('node_modules/animejs/lib/anime.min.js',dist+'/public/anime.min.js');
cp('node_modules/animejs/LICENSE.md',dist+'/public/anime-LICENSE.md');
cp('vendor/math-design',dist+'/inputs/math-design');
write(dist+'/.nojekyll','');
cp(md+'/protocol.json',dist+'/evidence/protocol.json');
cp('lab/MathDesign-LICENSE.txt',dist+'/evidence/MathDesign-LICENSE.txt');
const runs=JSON.parse(inputs['inputs/experiments/MD-001/results.json']).runs;
json(dist+'/evidence/geometry.json',Object.fromEntries(Object.entries(runs).map(([key,run])=>[key,run.geometry])));
for(const group of ['control','experimental','site']){
 const folder=group==='site'?host+'/host':md+'/'+group;
 const prefix=dist+'/evidence/'+group;
 const events=read(folder+'/events.json');
 const draft=events.find(e=>e.tool==='lab_preview'&&e.success)?.snapshot;
 cp(folder+'/events.json',prefix+'/events.json');
 if(draft)cp(folder+'/snapshots/'+draft,prefix+'/draft.png');
 if(group!=='site'){
  for(const item of runs[group].history)cp(folder+'/snapshots/'+item.previewHash+'.png',dist+'/'+item.image);
  cp(project+'/measurements/'+group+'/report.json',prefix+'/report.json');
  const pack='.tmp/share-'+group;
  fs.rmSync(pack,{force:true,recursive:true});
  cp(folder,pack);cp('lab/MathDesign-LICENSE.txt',pack+'/MathDesign-LICENSE.txt');
  seal(pack);bundle(pack,dist+'/downloads/'+group+'.zip');
 }
}
const makeArchive=(id,source,context)=>{
 const dest='.tmp/'+id;
 fs.rmSync(dest,{recursive:true,force:true});
 cp(source,dest+'/'+source);
 cp(context,dest+'/'+context);
 for(const f of ['README.md','package.json','package-lock.json','tsconfig.json','src','lab','vendor'])cp(f,dest+'/'+f);
 if(id==='SITE-001'){
  cp('projects',dest+'/projects');
  cp(md,dest+'/'+md);

 }
 seal(dest);
 bundle(dest,dist+'/downloads/'+id+'.zip');
};
makeArchive('MD-001',md,'projects');
makeArchive('SITE-001',host,'site');
for(const f of walk(dist))if(/\.(md|html|txt|js|css|json|svg)$/.test(f))scan(fs.readFileSync(path.join(dist,f),'utf8'));
seal(dist);
console.log('Static build ready.',walk(dist).length,'files');
