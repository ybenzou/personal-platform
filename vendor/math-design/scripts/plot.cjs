'use strict';
// Emit a separate diagnostic SVG. No DOM, network or third-party packages.
const {frame} = require('./geometry.cjs');
const example = {
  extent:[0,0,100,60], step:[20,10], regions:{content:[10,10,80,40]},
  points:{A:[10,20], K:[50,40], B:[90,20]}, lines:[['A','K','B']]
};
const escape = value => String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
function ticks(min,max,step) {
  if (!(Number.isFinite(step) && step>0)) throw new RangeError('Use a positive tick interval');
  const first=Math.ceil(min/step-1e-10), last=Math.floor(max/step+1e-10);
  if (![first,last].every(Number.isSafeInteger) || last-first>200)
    throw new RangeError('Increase the tick interval');
  return Array.from({length:last-first+1},(_,i)=>Number(((first+i)*step).toPrecision(12)));
}

function plot({extent, step, regions={}, points={}, lines=[]}) {
  const {project} = frame(extent,[72,38,820,462]);
  const [x0,y0,x1,y1] = extent;
  const [l,b] = project([x0,y0]), [r,t] = project([x1,y1]);
  const svg = ['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 562" width="960" height="562" font-family="ui-monospace,monospace" font-size="13" fill="#23384c">',
    '<title>Cartesian construction plan</title><rect width="960" height="562" fill="white"/>'];
  // Estimate labels conservatively without a font dependency. Never move a landmark.
  const occupied=Object.values(points).map(p=>{
    const [x,y]=project(p);
    return [x-6,y-6,x+6,y+6];
  });
  function label(x,y,text,align='start') {
    const width=Array.from(String(text)).reduce((w,c)=>w+(c.codePointAt(0)>127?15:8.5),0);
    const left=x-({start:0,middle:width/2,end:width})[align];
    const box=[left-3,y-14,left+width+3,y+5];
    if(box[0]<0||box[1]<0||box[2]>960||box[3]>562||
       occupied.some(([a,b,c,d])=>box[0]<c&&box[1]<d&&box[2]>a&&box[3]>b)) return false;
    occupied.push(box);
    svg.push(`<text x="${x}" y="${y}" text-anchor="${align}" stroke="white" stroke-width="3" paint-order="stroke">${escape(text)}</text>`);
    return true;
  }
  function grid(x,y,X,Y,zero) {
    svg.push(`<line x1="${x}" y1="${y}" x2="${X}" y2="${Y}" stroke="${zero?'#556b7c':'#dde5eb'}"/>`);
  }
  for (const x of ticks(x0,x1,step[0])) {
    const u=project([x,y0])[0];
    grid(u,t,u,b,x===0); label(u,b+22,x,'middle');
  }
  for (const y of ticks(y0,y1,step[1])) {
    const v=project([x0,y])[1];
    grid(l,v,r,v,y===0); label(l-11,v+4,y,'end');
  }
  svg.push(`<rect x="${l}" y="${t}" width="${r-l}" height="${b-t}" fill="none" stroke="#556b7c"/>`);
  label(r+18,b+3,'x'); label(l,t-16,'y','middle');
  for (const [id,box] of Object.entries(regions)) {
    if (!Array.isArray(box)||box.length!==4||!box.every(Number.isFinite)||box[2]<0||box[3]<0)
      throw new TypeError('Invalid region '+id);
    const [x,y,w,h]=box, [u,v]=project([x,y+h]), [U,V]=project([x+w,y]);
    svg.push(`<rect x="${u}" y="${v}" width="${U-u}" height="${V-v}" fill="#148578" fill-opacity=".045" stroke="#148578" stroke-dasharray="5 4"/>`);
    if (!label(u+7,v+17,id)) label(U-7,V-8,id,'end');
  }
  for (const ids of lines) {
    if (!Array.isArray(ids)||ids.length<2) throw new TypeError('Expected an anchor sequence');
    const coords=ids.map(id=>{
      if (!Object.hasOwn(points,id)) throw new RangeError('Unknown anchor '+id);
      return project(points[id]).join(',');
    });
    svg.push(`<polyline points="${coords.join(' ')}" fill="none" stroke="#2563b8" stroke-width="2"/>`);
  }
  for (const [id,p] of Object.entries(points)) {
    const [x,y]=project(p), name=id+' ('+p.join(', ')+')';
    svg.push(`<circle cx="${x}" cy="${y}" r="4" fill="#2563b8"><title>${escape(name)}</title></circle>`);
    const candidates=[[-9,8,'start'],[-9,-8,'end'],[20,8,'start'],[20,-8,'end'],[-13,0,'middle'],[23,0,'middle']];
    const fit=text=>candidates.some(([dy,dx,a])=>label(x+dx,y+dy,text,a));
    if(!fit(name))fit(id);
  }
  return svg.join('\n')+'\n</svg>\n';
}
if (require.main===module) {
  const input=process.argv[2];
  const plan=input?JSON.parse(require('node:fs').readFileSync(input,'utf8').replace(/^\uFEFF/,'')):example;
  process.stdout.write(plot(plan));
}
module.exports={plot};
