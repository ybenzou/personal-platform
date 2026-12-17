import {PNG} from 'pngjs';
import assert from 'node:assert/strict';
export function change(a,b) {
 assert(a.width===b.width&&a.height===b.height);
 let n=0,sum=0,max=0,minX=a.width,minY=a.height,maxX=-1,maxY=-1;
 for(let i=0;i<a.data.length;i+=4){
  let d=0;
  for(let k=0;k<4;k++)d+=Math.abs(a.data[i+k]-b.data[i+k]);
  if(!d)continue;
  const x=(i/4)%a.width,y=Math.floor(i/4/a.width);
  minX=Math.min(minX,x);minY=Math.min(minY,y);maxX=Math.max(maxX,x);maxY=Math.max(maxY,y);
  n++;sum+=d;max=Math.max(max,d);
 }
 return {pixels:n,meanAbsoluteError:+(sum/a.data.length).toFixed(6),maxChannelSum:max,bounds:n?[minX,minY,maxX,maxY]:null};
}
// Independent translation estimate by matching a rendered patch across every candidate shift.
export function track(a,b,{name,x,y,radius:r,axis='x',expected,range}){
 assert(r>2&&Math.min(x,y)>r+range&&x+r+range<a.width&&y+r+range<a.height);
 let scores=[];
 for(let d=-range;d<=range;d++){
  let sum=0;
  for(let j=y-r;j<=y+r;j++)for(let i=x-r;i<=x+r;i++){
   const p=4*(a.width*j+i),q=p+4*d*(axis==='x'?1:a.width);
   for(let k=0;k<3;k++)sum+=Math.abs(a.data[p+k]-b.data[q+k]);
  }
  scores.push({d,error:+(sum/3/((2*r+1)**2)).toFixed(5)});
 }
 scores.sort((u,v)=>u.error-v.error);
 const [best,next]=scores,observed=best.d,tolerance=Math.max(1,Math.abs(expected)*.01);
 const status=best.error===next.error?'Unverified':Math.abs(observed-expected)<=tolerance?'Verified':'Failed';
 return {name,x,y,axis,expected,observed,tolerance,matchError:best.error,nextError:next.error,status};
}
export function compare(frames,points){
 const [a,b,c]=frames.map(buf=>PNG.sync.read(buf));
 return {movement:points.map(p=>track(a,b,p)),change:change(a,b),restore:change(a,c)};
}
