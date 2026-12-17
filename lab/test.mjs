import {chromium,webkit,firefox} from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {validateSite} from './static-test.mjs';
import {population,testLib} from './contract-test.mjs';
import {serve} from './serve.mjs';
import {views} from './views.mjs';
import {checkCover} from './cover.mjs';
import {trace} from './geometry.mjs';
import {interactions} from './ui-check.mjs';

validateSite();
await testLib();
await trace();
await checkCover();
const {url,server}=await serve(),errors=[];
const shots='.tmp/views/';
fs.mkdirSync(shots,{recursive:true});
async function inspect(page,tag){
 const status=await page.evaluate(()=>{
  const doc=document.documentElement;
  const outside=[...document.querySelectorAll('a,button,input,select,iframe,canvas')].filter(el=>{
   const b=el.getBoundingClientRect();
   return b.width>0&&(b.left < -1||b.right>doc.clientWidth+1);
  }).map(el=>el.outerHTML.slice(0,60));
  return {width:doc.clientWidth,scrollWidth:doc.scrollWidth,outside};
 });
 if(status.scrollWidth>status.width+1||status.outside.length)errors.push([tag,status]);
 if(page.context().browser().browserType().name()==='chromium'&&[390,1440,320].includes(status.width))
  await page.screenshot({path:shots+tag+'-'+status.width+'.png',fullPage:true,animations:'disabled'});
}
async function sized(engine){
 const browser=await engine.launch();
 try{
 const ctx=await browser.newContext({reducedMotion:'reduce',locale:'en-US'});
 const page=await ctx.newPage();page.setDefaultTimeout(12000);
 page.on('pageerror',e=>errors.push([engine.name(),e.message]));
 page.on('response',r=>{if(r.status()>=400)errors.push([r.url(),r.status()])});
 await ctx.route('**/*',r=>r.request().url().startsWith(url)?r.continue():r.abort());
 const routes=[['home','.plate canvas'],['project/math-design','main h1'],['experiments','main a[href="#experiment/MD-001"]'],['experiment/MD-001','.sequence.ready'],['about','main h1']];
 for(const [route,ready] of routes){
  await page.goto(url+'#'+route,{waitUntil:'domcontentloaded'});
  await page.waitForFunction(hash=>location.hash==='#'+hash,route);
  await page.waitForTimeout(250);
  await page.locator(ready).first().waitFor({state:'visible'});
  for(const [width,height] of views){
   await page.setViewportSize({width,height});
   await page.evaluate(()=>document.fonts.ready);
   await page.waitForTimeout(80);
   await inspect(page,route.split('/')[0]);
  }
  console.log(engine.name(),route,'7 widths');
 }
 await interactions(ctx,url,inspect);
 if(engine.name()==='chromium'){
  const many=await ctx.newPage();
  await many.route('**/inputs/catalog.json',r=>r.fulfill({json:population}));
  await many.goto(url);
  await many.locator('#search').waitFor();
  assert.equal(await many.locator('#projects h2 a').count(),12);
  await many.getByRole('button',{name:'Next'}).click();
  await many.getByText('Example 13',{exact:true}).waitFor();
  await many.locator('select').selectOption({label:'Tools'});
  await many.locator('#search').fill('sample-120');
  assert.equal(await many.locator('#projects h2 a').count(),1);
  await many.locator('#search').press('Enter');
  await many.waitForURL('**/#project/sample-120');
  await many.getByRole('heading',{name:/Example 120/}).waitFor();
  await many.goBack();
  await many.locator('#search').waitFor();
  const failed=await ctx.newPage();let attempts=0;
  await failed.route('**/inputs/catalog.json',r=>attempts++?r.continue():r.abort());
  await failed.goto(url);await failed.locator('main button').first().click();
  await failed.locator('.plate canvas').waitFor();
  console.log('120 records, category, pagination, keyboard search, back and retry OK');
 }
 await ctx.close();
 }finally{await browser.close()}
}
try{
 for(const engine of [chromium,firefox,webkit])await sized(engine);
 assert.deepEqual(errors,[]);
 console.log('All site checks passed');
}finally{server.close();if(errors.length)console.error(errors.slice(0,10))}
