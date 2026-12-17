import assert from 'node:assert/strict';
import fs from 'node:fs';
import {read} from './archive.mjs';
import {base} from './data.mjs';
import {hash} from './session.mjs';

export async function interactions(ctx,url,inspect){
 const browser=ctx.browser(),page=await ctx.newPage(),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 const result=read('dist/'+base+'/results.json');
 page.setDefaultTimeout(15000);
 await page.goto(url+'#project/math-design/show/experimental');
 const verifyLinks=async()=>{
  const links=await page.locator('main a[href]').evaluateAll(list=>list.map(a=>a.getAttribute('href')));
  for(const link of links){
   if(link.startsWith('#')||link.startsWith('https://'))continue;
   assert(fs.existsSync('dist/'+link),link);
  }
 };
 for(const key of ['experimental','control']){
  const run=result.runs[key];
  if(key==='control')await page.locator('.compare').click();
  const sequence=page.locator('.sequence.ready');
  await sequence.waitFor();
  assert.equal(await page.locator('main button').count(),1);
  assert.equal(await sequence.locator('canvas,svg,input,video,button').count(),0);
  assert.deepEqual(await sequence.locator('img').evaluateAll(list=>list.map(i=>i.getAttribute('src'))),run.history.map(f=>f.image));
  for(const item of run.history)assert.equal(hash(fs.readFileSync('dist/'+item.image)),item.previewHash);
  const first=await sequence.getAttribute('data-index');
  await page.waitForFunction(index=>document.querySelector('.sequence').dataset.index!==index,first);
  await page.locator('#record summary').click();
  assert.equal(await page.locator('.editions li').count(),run.history.length);
  await verifyLinks();
  for(const width of [320,390,768,1440]){
   await page.setViewportSize({width,height:850});
   await inspect(page,'record-'+key);
  }
  await page.locator('#record summary').click();
  await page.emulateMedia({reducedMotion:'no-preference'});
 }
 await page.reload();
 await page.locator('.compare[aria-checked=false]').waitFor();
 await page.goto(url+'#about');await page.getByRole('heading',{name:'About',exact:true}).waitFor();await verifyLinks();
 await page.goto(url+'#home');await page.locator('.plate canvas').waitFor();
 assert.equal(await page.locator('main button:visible').count(),0);
 assert.equal(await page.evaluate(()=>localStorage.length),0);
 assert.deepEqual(errors,[]);
 console.log(browser.browserType().name(),'saved previews, reduced and standard motion, source and comparison passed');
}