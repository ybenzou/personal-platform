'use strict';
// Model coordinates are y-up. Output coordinates are y-down, in one chosen unit.
function tuple(value, size, name) {
  if (!Array.isArray(value) || value.length !== size || !Array.from(value).every(Number.isFinite))
    throw new TypeError(name + ' requires ' + size + ' finite numbers');
  return value;
}

function frame(extent, rect) {
  const [x0,y0,x1,y1] = tuple(extent,4,'extent');
  const [left,top,width,height] = tuple(rect,4,'rect');
  if (x1<=x0 || y1<=y0 || width<=0 || height<=0)
    throw new RangeError('Both frames need positive spans');
  const scale = Math.min(width/(x1-x0), height/(y1-y0));
  const u = left + (width-scale*(x1-x0))/2;
  const v = top + (height-scale*(y1-y0))/2;
  if (!(scale>0) || ![scale,u,v].every(Number.isFinite))
    throw new RangeError('Unrepresentable scale or offset');
  function project(point) {
    const [x,y] = tuple(point,2,'model point');
    return [u+scale*(x-x0), v+scale*(y1-y)];
  }
  function invert(point) {
    const [px,py] = tuple(point,2,'screen point');
    return [x0+(px-u)/scale, y1-(py-v)/scale];
  }
  return {scale, project, invert};
}

function distance(a,b) {
  tuple(a,2,'point'); tuple(b,2,'point');
  return Math.hypot(a[0]-b[0],a[1]-b[1]);
}

function turn(from,to) {
  tuple([from,to],2,'angles');
  return ((to%360-from%360+180)%360+360)%360-180;
}

function measure(samples, expected, tolerance) {
  if (!Array.isArray(samples) || !Array.isArray(expected) ||
      samples.length===0 || samples.length!==expected.length)
    throw new TypeError('Provide one observed and one expected point per measurement');
  if (!Number.isFinite(tolerance) || tolerance<0) throw new RangeError('Invalid tolerance');
  const errors = Array.from(samples,(p,i)=>distance(p,expected[i]));
  const worst = errors.reduce((index,e,i)=>e>errors[index]?i:index,0);
  const maximum = errors[worst];
  return {errors,maximum,worst,pass:maximum<=tolerance};
}

module.exports = {frame,distance,turn,measure};
