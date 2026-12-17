import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {hash} from './session.mjs';
import {zipSync,unzipSync} from 'fflate';
export const read=p=>JSON.parse(fs.readFileSync(p,'utf8'));
export const write=(p,s)=>{fs.mkdirSync(path.dirname(p),{recursive:true});fs.writeFileSync(p,s)};
export const json=(p,data)=>write(p,JSON.stringify(data,null,2)+'\n');
export const walk=(root,p='')=>fs.readdirSync(path.join(root,p),{withFileTypes:true}).sort((a,b)=>a.name<b.name?-1:1).flatMap(x=>{
 const f=p?p+'/'+x.name:x.name;
 assert(!x.isSymbolicLink(),'No symlinks: '+f);
 return x.isDirectory()?walk(root,f):[f];
});
export const sums=root=>Object.fromEntries(walk(root).filter(p=>p!=='SHA256SUMS').map(p=>[p,hash(fs.readFileSync(root+'/'+p))]));
export const checksum=root=>Object.entries(sums(root)).map(([p,h])=>h+'  '+p+'\n').join('');
export const seal=root=>fs.writeFileSync(root+'/SHA256SUMS',checksum(root),{flag:'wx'});
export const verify=root=>assert.equal(checksum(root),fs.readFileSync(root+'/SHA256SUMS','utf8'),root+' integrity');
export function bundle(root,dest){
 const files=Object.fromEntries(walk(root).map(k=>[k,fs.readFileSync(root+'/'+k)]));
 const bytes=zipSync(files,{level:6,mtime:new Date(2020,0,1)});
 const extracted=unzipSync(bytes);
 for(const k of Object.keys(files))assert.equal(hash(extracted[k]),hash(files[k]));
 write(dest,bytes);
}
export function scan(s){
 assert(!/(?:[a-z]:[\\/]+(?:Users|Yuanben|Program Files)|BEGIN [A-Z ]*PRIVATE KEY|(?:sk-|ghp_|github_pat_)[\w-]{20,}|Authorization:\s*Bearer|@(?:gmail|outlook)\.com)/i.test(s),'Check sensitive content before publishing');
}
export function importRun(src,dest){
 assert(!fs.existsSync(dest),'Archive is immutable');
 const protocol=read(src+'/protocol.json');
 assert.equal(hash(protocol.job),protocol.jobSha256);
 assert.equal(hash(protocol.common),protocol.commonSha256);
 const outputs={},sessions=new Set();
 for(const name of protocol.order){
  const dir=src+'/'+name;
  const events=fs.readFileSync(dir+'/events.jsonl','utf8').trim().split('\n').map(JSON.parse);
  const session=events.find(e=>e.type==='session');
  assert.equal(session.model,protocol.model);
  assert.deepEqual(events[0].enabled,[]);
  assert.deepEqual(session.instructionSources,[]);
  assert(!sessions.has(session.thread));
  sessions.add(session.thread);
  const originals=read(dir+'/final.json'), files={},copies=new Map();
  for(const e of events) {
   if(!e.snapshot)continue;
   const bytes=fs.readFileSync(dir+'/'+e.snapshot);
   assert.equal(hash(bytes),e.snapshot.split('.')[0]);
   if(e.tool==='lab_file'){
    files[e.args.path]=bytes.toString();
    scan(files[e.args.path]);
   }
   copies.set(e.snapshot,bytes);
  }
  assert.deepEqual(files,originals);
  scan(JSON.stringify(events));
  const info={...session,status:events.at(-1).status||'incomplete',elapsedMs:events.at(-1).ms,
   tools:events.filter(e=>e.type==='tool').length,usage:events.findLast(e=>e.type==='usage')?.usage??null,
   jobSha256:protocol.jobSha256,commonSha256:protocol.commonSha256,
   extra:name!=='control'?protocol.extra:null,
   outputs:Object.fromEntries(Object.entries(files).map(([f,v])=>[f,hash(v)]))};
  outputs[name]={files,copies,events,info};
 }
 scan(JSON.stringify(protocol));json(dest+'/protocol.json',protocol);
 if(protocol.id==='SITE-001'){
  const inputs=read('.private/site-inputs.json');
  for(const [p,h] of Object.entries(protocol.inputs)){
   assert(p.startsWith('inputs/')&&!p.includes('..'));assert.equal(hash(inputs[p]),h);
   write(dest+'/'+p,inputs[p]);
  }
 }
 for(const [name,{files,copies,events,info}] of Object.entries(outputs)){
  const root=dest+'/'+name;
  for(const [p,s] of Object.entries(files))write(root+'/original/'+p,s);
  for(const [p,s] of copies)write(root+'/snapshots/'+p,s);
  json(root+'/events.json',events);json(root+'/manifest.json',info);
 }
 seal(dest);verify(dest);
}
