import path from 'node:path';
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {offline} from './views.mjs';
import {json,read} from './archive.mjs';
import fs from 'node:fs';
import {hash} from './session.mjs';
// Independent check on the actual drawing arguments. Use an orthogonal projection
// onto the two endpoints' baseline instead of the painter's trigonometric expressions.
export async function checkCover(){
 const file='archive/site-001/host/original/public/cover.js';
 const browser=await chromium.launch();
 try{
  const page=await browser.newPage();
  await offline(page.context());
  await page.evaluate(()=>{
   const Raw=window.Path2D,keys=new WeakMap(),calls=[];
   window.Path2D=class extends Raw{constructor(d){super(d);keys.set(this,d)}};
   window.paths=calls;
   const proto=CanvasRenderingContext2D.prototype;
   for(const op of ['clip','fill','stroke']){
    const prev=proto[op];
    proto[op]=function(...args){
     const d=keys.get(args[0]);
     if(d){
      const {a,b,c,d:y,e,f}=this.getTransform();
      calls.push({op,d,matrix:[a,b,c,y,e,f]});
     }
     return prev.apply(this,args);
    }
   }
  });
  await page.addScriptTag({path:path.resolve(file)});
  const calls=await page.evaluate(()=>{drawCover(document.createElement('canvas'));return window.paths});
  const parse=d=>d.match(/-?\d+(?:\.\d+)?/g).map(Number);
  const entries=calls.filter(c=>c.op==='fill'&&c.d.startsWith('M13,10 C'));
  assert.equal(entries.length,2);
  assert.equal(entries[0].d,entries[1].d);
  const [x,y,u,v]=parse(entries[0].d);
  const dx=241-x,dy=136-y,len=Math.hypot(dx,dy);
  const longitudinal=((u-x)*dx+(v-y)*dy)/(len*len);
  const normal=((v-y)*dx-(u-x)*dy)/len;
  assert(Math.abs(longitudinal-.25)<1e-6);
  assert(Math.abs(normal-8.7)<1e-6);
  const contours=calls.filter(c=>c.op==='clip'&&/^M4 (2|0) C/.test(c.d));
  assert.equal(contours.length,4);
  const result={source:hash(fs.readFileSync(file)),cell:entries,outerClipCalls:contours.length,
   projection:+longitudinal.toFixed(6),perpendicular:+normal.toFixed(6)};
  const dest='site/cover.json';
  if(process.argv.includes('--capture')){assert(!fs.existsSync(dest));json(dest,result)}
  else assert.deepEqual(result,read(dest));
  console.log('Cover path projection',result.projection,result.perpendicular);
 }finally{await browser.close()}
}
if(process.argv[1]?.endsWith('cover.mjs'))await checkCover();
