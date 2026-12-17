import {read,walk,verify} from './archive.mjs';
import {hash} from './session.mjs';
import {unzipSync} from 'fflate';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {base} from './data.mjs';
export function validateSite(){
 verify('dist');verify('archive/md-001');verify('archive/site-001');
 const all=walk('dist');
 const data=read('dist/'+base+'/results.json');
 assert.equal(read('dist/inputs/catalog.json').length>=1,true);
 const entry=fs.readFileSync('dist/index.html','utf8');
 assert(!/https?:\/\/(?:localhost|127\.0\.0\.1)|(?:src|href)="\/(?!\/)/.test(entry));
 for(const p of all)assert(!p.includes('.private')&&!p.endsWith('.log')&&!p.includes('node_modules'));
 for(const group of ['control','experimental']){
  const run=data.runs[group];
  assert.equal(hash(fs.readFileSync('dist/'+run.source)),run.sha256);
  const zip=unzipSync(fs.readFileSync('dist/'+run.process));
  assert.equal(hash(zip['original/index.html']),run.sha256);
  for(const k of ['events','draft','report','source','process'])assert(all.includes(run[k]),run[k]);
  assert.equal(run.steps.length,5);
 }
 for(const id of ['MD-001','SITE-001']){
  const zip=unzipSync(fs.readFileSync('dist/downloads/'+id+'.zip'));
  for(const line of Buffer.from(zip.SHA256SUMS).toString().trim().split('\n')){
   const [sum,p]=line.split('  ');
   assert.equal(hash(zip[p]),sum,p);
  }
 }
 console.log('Verified release checksums, original files, work records and downloads.');
}
