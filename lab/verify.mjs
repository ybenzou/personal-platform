import assert from 'node:assert/strict';
import fs from 'node:fs';
import {verify,read,walk} from './archive.mjs';
import {hash} from './session.mjs';
if(!process.argv.includes('--pair'))verify('archive/interrupted');
const roots=process.argv.includes('--pair')?['archive/md-001']:['archive/md-001','archive/site-001'];
for(const dir of roots){
 verify(dir);
 const p=read(dir+'/protocol.json');
 for(const [file,expected] of Object.entries(p.runner))assert.equal(hash(fs.readFileSync('lab/'+file+'.mjs')),expected);
 assert.equal(p.jobSha256,hash(p.job));assert.equal(p.commonSha256,hash(p.common));
 for(const group of p.order){
  const root=dir+'/'+group,m=read(root+'/manifest.json');
  assert.equal(m.jobSha256,p.jobSha256);
  assert.deepEqual(m.instructionSources,[]);
  assert.equal(m.extra,group==='control'?null:p.extra);
  assert.equal(m.model,p.model);
  for(const [file,h] of Object.entries(m.outputs))assert.equal(hash(fs.readFileSync(root+'/original/'+file)),h);
  for(const name of walk(root+'/snapshots'))assert.equal(hash(fs.readFileSync(root+'/snapshots/'+name)),name.split('.')[0]);
  const ev=read(root+'/events.json');
  assert.deepEqual(ev[0].enabled,[]);
  for(const e of ev.filter(e=>e.type==='tool'&&e.success)){
   assert(['lab_file','lab_preview'].includes(e.tool));
   if(e.args.path?.startsWith('inputs/math-design/')){
    assert.notEqual(group,'control');
    assert.equal(hash(e.response),p.skill[e.args.path]);
   }
  }
  console.log(p.id,group,m.status,m.tools+' calls',m.outputs['index.html']);
 }
}
