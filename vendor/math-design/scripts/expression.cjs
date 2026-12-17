'use strict';
// Optional construction primitives. Use consistent local units. No global random state.
const finite=(v,n)=>{ if(!Number.isFinite(v))throw new TypeError(n+' must be finite');return v };
const pair=(p,n)=>{ if(!Array.isArray(p)||p.length!==2)throw new TypeError('Expected two values for '+n);return [finite(p[0],n),finite(p[1],n)] };
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b));

// Deterministic scalar in [0,1). Address details by a stable seed, object id and channel.
function sample(seed,id,channel=0) {
  const keys=[seed,id,channel];
  for(const k of keys)if(!(typeof k==='string'||Number.isFinite(k)))throw new TypeError('Use string or finite numeric keys');
  let h=2166136261;
  for(const c of JSON.stringify(keys))h=Math.imul(h^c.codePointAt(0),16777619);
  h=Math.imul(h^(h>>>16),0x7feb352d);
  h=Math.imul(h^(h>>>15),0x846ca68b);
  return ((h^(h>>>16))>>>0)/4294967296;
}
// Interpolate nearby values smoothly. The field is C1 at the boundaries of unit cells.
function field(seed,id,x){
  finite(x,'field coordinate');const i=Math.floor(x),t=x-i;
  if(!Number.isSafeInteger(i)||!Number.isSafeInteger(i+1))throw new RangeError('Field coordinate out of range');
  const a=2*sample(seed,id,i)-1,b=2*sample(seed,id,i+1)-1;
  return a+(b-a)*t*t*(3-2*t);
}
// A signed normal displacement for a smooth open interval. Zero value and slope at each end.
function deviation(t,amplitude,seed,id,cycles=3){
  finite(t,'t');finite(amplitude,'amplitude');finite(cycles,'cycles');
  if(t<0||t>1||cycles<=0)throw new RangeError('t in [0,1], cycles positive');
  return amplitude*16*t*t*(1-t)*(1-t)*field(seed,id,t*cycles);
}
// Distribute count marks by a piecewise-constant density sampled in equal length bins.
// Return normalized positions in [0,1]. Offsets come from integrated mass quantiles.
function rhythm(count,weights){
  if(!Number.isSafeInteger(count)||count<0||count>1000000)throw new RangeError('Invalid count');
  if(!Array.isArray(weights)||!weights.length)throw new TypeError('Provide a density profile');
  let peak=0;
  for(const w of weights){if(finite(w,'weight')<0)throw new RangeError('Negative density');peak=Math.max(peak,w)}
  if(!peak)throw new RangeError('Empty density');
  const a=weights.map(w=>w/peak),mass=a.reduce((s,w)=>s+w,0);
  let i=0,cum=0;
  return Array.from({length:count},(_,k)=>{
    const q=mass*((k+.5)/count);
    while(i<a.length-1&&cum+a[i]<=q){cum+=a[i];i++}
    return (i+clamp((q-cum)/a[i],0,1))/a.length;
  });
}
// Weighted center of visible samples [x,y,weight]. Caller chooses a perceptual proxy.
function centroid(marks){
  let x=0,y=0,mass=0;
  for(const m of marks){
    if(!Array.isArray(m)||m.length!==3)throw new TypeError('Expected [x,y,weight]');
    const [u,v,w]=m.map(q=>finite(q,'sample'));
    if(w<0)throw new RangeError('Negative weight');
    if(!w)continue;
    const total=finite(mass+w,'total mass');
    x=x*(mass/total)+u*(w/total);y=y*(mass/total)+v*(w/total);mass=total;
  }
  if(!mass)throw new RangeError('No visible mass');
  return [x,y];
}
// Return a translation, never apply it automatically. Keep structural anchors independent.
function correction(target,observed,gain,limits){
  const a=pair(target,'target'),b=pair(observed,'observed'),cap=pair(limits,'limits');
  if(finite(gain,'gain')<0||gain>1||cap.some(c=>c<0))throw new RangeError('Use gain in [0,1] and nonnegative caps');
  return a.map((v,i)=>gain===0||cap[i]===0?0:clamp((v-b[i])*gain,-cap[i],cap[i]));
}
// Logically separate the light direction from surface orientation. Angles use radians.
function diffuse(normal,light,ambient){
  if(finite(ambient,'ambient')<0||ambient>1)throw new RangeError('Ambient in [0,1]');
  return ambient+(1-ambient)*Math.max(0,Math.cos(finite(normal,'normal')-finite(light,'light')));
}
module.exports={sample,field,deviation,rhythm,centroid,correction,diffuse};
