import fs from 'node:fs';
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {read,write,json} from './archive.mjs';
import {hash} from './session.mjs';
import {compare} from './pixels.mjs';
import {views,offline} from './views.mjs';
const capture=process.argv.includes('--capture');
const root='archive/md-001',target='projects/math-design/experiments/MD-001';
const browser=await chromium.launch();
try{
for(const group of ['control','experimental']){
 if(capture)assert(!fs.existsSync(target+'/measurements/'+group+'/report.json'),'record in a fresh directory');
 const p=read(target+'/'+group+'.json'),out=target+'/measurements/'+group;
 const raw=fs.readFileSync(root+'/'+group+'/original/index.html','utf8');
 const spec=p.probe;
 const ctx=await browser.newContext({viewport:{width:1280,height:900},deviceScaleFactor:1,serviceWorkers:'block',reducedMotion:'reduce',timezoneId:'UTC',locale:'zh-CN'});
 await offline(ctx);
 const errors=[];
 async function display(html,width,height){
  const page=await ctx.newPage();
  page.on('pageerror',e=>errors.push(e.message));
  await page.setViewportSize({width,height});
  await page.clock.install({time:new Date('2026-01-01T00:00:00Z')});
  await page.clock.pauseAt(new Date('2026-01-01T00:00:01Z'));
  await page.setContent(html,{waitUntil:'load'});
  await page.clock.runFor(250);
  await page.evaluate(()=>document.fonts.ready);
  return page;
 }
 const checks=[];
 for(const [w,h] of views){
  const page=await display(raw,w,h);
  const dimensions=await page.evaluate(()=>({
   scrollWidth:document.documentElement.scrollWidth,
   scrollHeight:document.documentElement.scrollHeight,
   drawings:[...document.querySelectorAll('canvas,svg')].map(e=>{
    const {x,y,width,height}=e.getBoundingClientRect();return {x,y,width,height};
   })
  }));
  checks.push({w,h,...dimensions});
  if(w===390&&capture)write(out+'/mobile.png',await page.screenshot());
  await page.close();
 }
 const frames=[];
 if(spec)assert.equal(raw.split(spec.find).length,2);
 const modified=spec?raw.replace(spec.find,()=>spec.template.replaceAll('{value}',String(spec.test))):raw;
 const restored=spec?modified.replace(spec.template.replaceAll('{value}',String(spec.test)),()=>spec.find):raw;
 assert.equal(restored,raw);
 for(const [i,html] of [raw,modified,restored].entries()){
  const page=await display(html,...p.viewport);
  const png=await page.screenshot({animations:'disabled'});
  if(capture&&i!==2)write(out+'/'+(i?'changed':'original')+'.png',png);
  frames.push(png);
  await page.close();
 }
 const result={browser:browser.version(),sourceHash:hash(raw),predictionHash:hash(fs.readFileSync(target+'/'+group+'.json')),viewport:p.viewport,checks,errors,hashes:frames.map(hash),...compare(frames,p.points)};
 if(capture){
  assert(!fs.existsSync(out+'/report.json'),'record in a fresh directory');
  json(out+'/report.json',result);
 }else{
  const archived=read(out+'/report.json');
  assert.equal(archived.sourceHash,result.sourceHash);assert.equal(archived.predictionHash,result.predictionHash);
  assert.deepEqual(archived.movement.map(p=>p.status),result.movement.map(p=>p.status));
  assert.deepEqual(archived.errors,errors);
  assert.deepEqual(archived.checks.map(c=>c.scrollWidth>c.w),checks.map(c=>c.scrollWidth>c.w));
  assert.equal(archived.restore.pixels===0,result.restore.pixels===0);
 }
 console.log(group,result.movement,result.change,result.restore,errors);
 await ctx.close();
}
}finally{await browser.close()}
