import fs from 'node:fs';
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {read,json} from './archive.mjs';
import {offline} from './views.mjs';
import {hash} from './session.mjs';
const dest='projects/math-design/experiments/MD-001/geometry.json';
function traceCanvas(){
 const original=window.Path2D,keys=new WeakMap();
 window.__paths=[];
 window.Path2D=class extends original{constructor(d){super(d);if(typeof d==='string')keys.set(this,d)}};
 const ctx=CanvasRenderingContext2D.prototype;
 for(const op of ['clip','stroke','fill']){
  const invoke=ctx[op];
  ctx[op]=function(...args){
   const d=keys.get(args[0]);
   if(d){
    const {a,b,c,d:y,e,f}=this.getTransform();
    window.__paths.push({op,d,transform:[a,b,c,y,e,f]});
   }
   return invoke.apply(this,args);
  }
 }
}
const clean=s=>s.replace(/\s+/g,' ').trim();
const parse=s=>s.match(/[MCQLZ]|-?\d+(?:\.\d+)?/g).map(x=>isNaN(Number(x))?x:Number(x));
const extract=(s,k)=>clean(s.split('const '+k)[1].split(/['\x60]/)[1]);
export async function observe(browser,group){
 const md=group==='experimental',root='archive/md-001/'+group;
 const src=fs.readFileSync(root+'/original/index.html','utf8');
 const events=read(root+'/events.json').filter(e=>e.tool==='lab_file'&&e.snapshot);
 const draft=fs.readFileSync(root+'/snapshots/'+events[0].snapshot,'utf8');
 const page=await browser.newPage({viewport:{width:1280,height:900},deviceScaleFactor:1});
 await offline(page.context());
 await page.setContent(src.replace('<script>','<script>('+traceCanvas.toString()+')();</script><script>'));
 const seen=await page.evaluate(()=>window.__paths);
 await page.close();
 const width=md?1100:1140,height=md?796:800,origin=md?[550,350]:[570,382],ySign=md?-1:1;
 const paths=(md?['fore','hind']:['upper','lower']).map((key,i)=>{
  const d=extract(src,key),ops=seen.filter(o=>clean(o.d)===d);
  const counts={};
  for(const op of ['fill','clip','stroke']){
   const calls=ops.filter(o=>o.op===op);
   counts[op]=calls.length;
   for(const sign of [1,-1])assert(calls.some(c=>c.transform.every((v,j)=>v===[3*sign,0,0,ySign*3,3*origin[0],3*origin[1]][j])),key+op);
  }
  const seq=parse(d);
  const earlier=md?parse(draft.match(/<path d="([^"]+)"/g)[1-i].split('"')[1]):parse(extract(draft,key));
  let shared=0;
  while(shared<seq.length&&seq[shared]===earlier[shared])shared++;
  const line=src.slice(0,src.indexOf('const '+key)).split('\n').length;
  return {name:i?'后翅':'前翅',key,line,d,counts,firstCommand:seq.slice(0,10).join(' '),sameAsDraft:shared===seq.length&&seq.length===earlier.length,sharedTokens:shared};
 });
 const fore=parse(paths[0].d);
 assert(fore[0]==='M'&&fore[3]==='C');
 const cubic=[[fore[1],fore[2]],[fore[4],fore[5]],[fore[6],fore[7]],[fore[8],fore[9]]];
 const antenna=seen.filter(o=>o.op==='stroke'&&o.d.startsWith(md?'M6 56 C27 119':'M10 -46 Q72 -201'));
 assert(antenna.length>=2);
 const tips=antenna.filter(o=>o.transform[0]>0);
 const right=tips[0].d;
 if(md)assert(seen.some(o=>o.op==='fill'&&o.d.startsWith('M-25 -4')&&Math.abs(o.transform[0]-3*65/Math.hypot(65,12))<.0001&&Math.abs(o.transform[1]+3*12/Math.hypot(65,12))<.0001));
 return {sourceHash:hash(src),width,height,origin,ySign,paths,cubic,antenna:right,
   draftSeconds:events[0].ms/1000,firstHTML:events.find(e=>e.args.path==='index.html').ms/1000,
   timeline:events.map(e=>({ms:e.ms,file:e.args.path,hash:e.snapshot})),
   logic:md?'触角的端点 P₃=(150,236)，控制点 P₂=(85,224)。三次曲线在末端的切向量是 3(P₃−P₂)=(195,36)。原作根据 atan2(12,65) 将末端装饰旋转约 10.46°，浏览器重放时检测到了对应变换。':'右触角用二次曲线绘制，旁边金色椭圆的位置和 −31° 角度分别写在源码里。未找到以触角末端导数计算椭圆方向的表达式。',
   continuity:md?'独立 SVG 草稿先于首个 HTML。前翅首段终点 (337,257) 在两版中相同，但起点和控制点经过修订。未发现渲染器读取草图文件，不能证明草图是直接的数据源。':'首个 HTML 已包含轮廓、填色和裁切。早期轮廓可与成品比对，但没有更早的独立建模文件。'};
}
export async function trace(){
 const browser=await chromium.launch(),data={};
 try{for(const g of ['control','experimental'])data[g]=await observe(browser,g)}finally{await browser.close()}
 if(process.argv.includes('--capture')){assert(!fs.existsSync(dest));json(dest,data)}
 else assert.deepEqual(data,read(dest));
 for(const [key,obj] of Object.entries(data))console.log(key,obj.paths.map(p=>[p.key,p.counts,p.sameAsDraft]),obj.antenna);
}
if(process.argv[1]?.endsWith('geometry.mjs'))await trace();
