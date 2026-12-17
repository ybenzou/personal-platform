import assert from 'node:assert/strict';
import fs from 'node:fs';
import {chromium} from 'playwright';
import {read} from './archive.mjs';
import {hash} from './session.mjs';
const base='https://ybenzou.github.io/personal-platform/';
const browser=await chromium.launch();
try{
 const page=await browser.newPage(),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.on('response',r=>{if(r.status()>=400)errors.push([r.status(),r.url()])});
 const res=await page.goto(base,{waitUntil:'networkidle',timeout:60000});assert.equal(res.status(),200);
 await page.waitForFunction(()=>!!window.Lab);
 for(const path of ['index.html','inputs/catalog.json','inputs/runtime.js','inputs/experiments/MD-001/results.json','inputs/site.json','inputs/experiments/MD-001/control.html','inputs/experiments/MD-001/experimental.html']){
  const r=await page.request.get(base+path);
  assert.equal(r.status(),200,path);
  assert.equal(hash(await r.body()),hash(fs.readFileSync('dist/'+path)),path);
 }
 for(const key of ['MD-001','SITE-001','control','experimental']){
  const r=await page.request.head(base+'downloads/'+key+'.zip');
  assert.equal(r.status(),200,key);
 }
 console.log('Live',await page.title(),(await page.locator('body').innerText()).slice(0,180));
 await page.goto(base+'#project/math-design');await page.reload({waitUntil:'networkidle'});
 await page.waitForSelector('.sequence.ready',{timeout:20000});
 for(const key of ['experimental','control']){
  if(key==='control')await page.locator('.compare').click();
  await page.locator('.sequence.ready').waitFor();
  const start=await page.locator('.sequence').getAttribute('data-index');
  await page.waitForFunction(idx=>document.querySelector('.sequence').dataset.index!==idx,start,{timeout:45000});
  assert.equal(await page.locator('.sequence canvas,.sequence svg').count(),0);
 }
 assert.deepEqual(errors,[]);
 const old=await page.request.get('https://ybenzou.github.io/levels/');
 console.log('Previous site HTTP',old.status());
 assert.equal(old.status(),404);
}finally{await browser.close()}
