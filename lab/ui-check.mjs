import assert from 'node:assert/strict';
import fs from 'node:fs';
import {read} from './archive.mjs';
import {base} from './data.mjs';
export async function interactions(ctx,url,inspect){
 const browser=ctx.browser(),page=await ctx.newPage(),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 const result=read('dist/'+base+'/results.json');
 page.setDefaultTimeout(15000);
 await page.goto(url+'#experiment/MD-001');
 await page.waitForSelector('[data-group=experimental][aria-pressed=true]');
 const verifyLink=async()=>{
  const links=await page.locator('main a[href]').evaluateAll(list=>list.map(a=>a.getAttribute('href')));
  for(const link of links){
   if(link.startsWith('#')||link.startsWith('https://'))continue;
   assert(fs.existsSync('dist/'+link),link);
  }
 };
 for(const key of ['experimental','control']){
  const g=result.runs[key].geometry;
  await page.locator('[data-tab="0"]').click();
  await page.locator('[data-group='+key+']').click();
  const art=page.locator('iframe').first();
  await page.waitForFunction(()=>document.querySelector('iframe')?.srcdoc.includes('<canvas'));
  assert.equal(await art.getAttribute('sandbox'),'allow-scripts');
  assert((await art.getAttribute('srcdoc')).includes(g.paths[0].d.split(' Q')[0]));
  const f=page.frameLocator('iframe').first();
  await f.locator('#screen').waitFor();
  assert.equal(await f.locator('input,button,video').count(),0);
  assert.equal(await f.locator('#screen').getAttribute('data-ms'),'16000');
  await page.emulateMedia({reducedMotion:'no-preference'});
  await art.scrollIntoViewIfNeeded();
  await page.waitForTimeout(500);
  assert.notEqual(await f.locator('#screen').getAttribute('data-ms'),'16000');
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.locator('[data-tab="1"]').click();
  await page.locator('#trace').waitFor();
  await verifyLink();
  await page.locator('#trace').press('End');
  assert.equal(Number(await page.locator('#cursor').getAttribute('cx')),g.origin[0]+g.cubic[3][0]);
  assert.equal(Number(await page.locator('#cursor').getAttribute('cy')),g.origin[1]+g.ySign*g.cubic[3][1]);
  await page.locator('#trace').press('Home');
  assert.equal(Number(await page.locator('#cursor').getAttribute('cx')),g.origin[0]+g.cubic[0][0]);
  await page.locator('[data-layer=wing0]').uncheck();
  assert(!await page.locator('#wing0').first().isVisible());
  await page.locator('[data-layer=wing0]').check();
  for(const width of [320,390,768,1440]){
   await page.setViewportSize({width,height:850});
   await inspect(page,'process-'+key);
  }
 }
 for(const tab of [2,3]){
  await page.locator('[data-tab="'+tab+'"]').click();
  await verifyLink();
  for(const width of [320,1280]){
   await page.setViewportSize({width,height:820});
   await inspect(page,'tab-'+tab);
  }
 }
 await page.goto(url+'#about');await page.getByRole('heading',{name:'About',exact:true}).waitFor();await verifyLink();
 await page.goto(url+'#home');await page.locator('#search').waitFor();
 for(const mode of ['wire','color','split']){
  await page.locator('[data-mode='+mode+']').click();
  await page.locator('[data-mode='+mode+'][aria-pressed=true]').waitFor();
 }
 await page.locator('[data-mode=wire]').waitFor();
 assert.equal(await page.evaluate(()=>localStorage.length),0);
 assert.deepEqual(errors,[]);
 console.log(browser.browserType().name(),'originals, geometry controls, sources, no local data passed');
}
