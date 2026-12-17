import {chromium,webkit,firefox} from 'playwright';
import {indexProjects} from './catalog.mjs';
import assert from 'node:assert/strict';
import {fileOp,preview} from './session.mjs';
import {compare} from './pixels.mjs';
import {PNG} from 'pngjs';
import fs from 'node:fs';
export const population=indexProjects(Array.from({length:120},(_,i)=>({
 id:'sample-'+(i+1),name:'Example '+(i+1),category:i%2?'Tools':'Research',
 summary:'测试项目 '+(i+1),version:'1.0.0',experiments:[]
})));
assert.throws(()=>indexProjects([population[0],population[0]]));
const virtual=new Map([['inputs/test','readonly']]);
for(const path of ['../xxxx','../../','x/../y','inputs/test','C:/app','CON','x\\y'])assert.throws(()=>fileOp(virtual,{path,action:'write',content:'x'}));
assert.equal(virtual.get('inputs/test'),'readonly');
const specimen=d=>{
 const img=new PNG({width:128,height:128});
 PNG.sync.write(img);
 for(let i=0;i<128;i++)for(let j=0;j<128;j++){
  const k=(i+j*128)*4;
  img.data[k]=((i-d)*19+j*11)%251;
  img.data[k+3]=255;
 }
 return PNG.sync.write(img);
};
const proof=compare([specimen(0),specimen(8),specimen(0)],[{name:'fixture',x:64,y:64,radius:15,range:16,expected:8}]);
assert.equal(proof.movement[0].observed,8);
assert.equal(proof.restore.pixels,0);
export async function testLib(){
 const browser=await chromium.launch();
 try{
 const files=new Map([
  ['index.html','<!doctype html><script src="inputs/runtime.js"></script><iframe></iframe>'],
  ['inputs/runtime.js',fs.readFileSync('.tmp/runtime.js','utf8')],
  ['inputs/catalog.json',JSON.stringify(population)],
  ['inputs/mock.html','<!DOCTYPE html><body><i>123</i></body>']
 ]);
 const res=await preview(browser,files,{path:'index.html',width:600,height:400,script:`(async()=>{
const run={source:'inputs/mock.html',probe:{find:'123',template:'{value}',initial:123,min:100,max:124}},f=document.querySelector('iframe');
const a=Lab.blind('MD-001'),v=a.choose('tie');
const answer=[(await Lab.catalog()).length,a.prior,Lab.blind('MD-001').prior,v===a.choose('B'),a.order[0]!==a.order[1],Lab.last('MD-001').choice];
await Lab.render(f,run,115);
answer.push(f.getAttribute('sandbox'),f.srcdoc.includes('115'));
await Lab.render(f,run,123);answer.push(f.srcdoc.includes('123'));
try{await Lab.render(f,run,-1);answer.push(false)}catch{answer.push(true)}
return answer;
})()`});
 // Playwright's block-service-workers init script itself touches navigator
 // inside an opaque-origin frame. Do not suppress application errors.
 assert.deepEqual(res.errors.filter(s=>!s.startsWith("Failed to read the 'serviceWorker' property from 'Navigator': Service worker is disabled because the context is sandboxed")),[]);
 assert.deepEqual(res.result,[120,false,true,true,true,'tie','allow-scripts',true,true,true]);
 }finally{await browser.close()}
 for(const engine of [chromium,firefox,webkit]){
  const browser=await engine.launch();
  console.log(engine.name(),browser.version());
  await browser.close();
 }
}
if(process.argv[1]?.endsWith('contract-test.mjs'))await testLib();
