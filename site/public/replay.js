(()=>{
 const g=window.plan,layers=window.framesRGB;
 const duration=20000,clock={ms:0},md=g.ySign<0;
 const surface=document.querySelector(md?'canvas':'#butterfly');
 const stage=document.createElement('canvas'),ctx=stage.getContext('2d');
 stage.id='screen';
 stage.setAttribute('aria-hidden','true');
 Object.assign(stage.style,{position:'fixed',inset:'0',width:'100%',height:'100%',zIndex:'2',pointerEvents:'none'});
 document.body.appendChild(stage);
 const mask=document.createElement('canvas'),m=mask.getContext('2d');
 mask.width=layers[0].layer.width; mask.height=layers[0].layer.height;
 const clamp=n=>Math.max(0,Math.min(1,n));
 const smooth=(t,a,b)=>{const u=clamp((t-a)/(b-a));return u*u*(3-2*u)};
 const unit=(t,a,b)=>clamp((t-a)/(b-a));
 const segments=g.paths.map(({d})=>{
  const p=document.createElementNS('http://www.w3.org/2000/svg','path');
  p.setAttribute('d',d);
  return {curve:new Path2D(d),len:p.getTotalLength(),p};
 });
 const [p0,p1,p2,p3]=g.cubic;
 const cubic=new Path2D();cubic.moveTo(...p0);cubic.bezierCurveTo(...p1,...p2,...p3);
 const point=(t)=>[0,1].map(i=>(1-t)**3*p0[i]+3*(1-t)**2*t*p1[i]+3*(1-t)*t*t*p2[i]+t**3*p3[i]);
 const line=(points,color,w=1,dashes=[])=>{
  ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
  ctx.lineWidth=w;ctx.strokeStyle=color;ctx.setLineDash(dashes);ctx.stroke();ctx.setLineDash([]);
 };
 const dot=(x,y,r,color)=>{ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=color;ctx.fill()};
 let w,h,ratio;
 function resize(){
  w=innerWidth;h=innerHeight;ratio=Math.min(2,devicePixelRatio||1);
  stage.width=Math.round(w*ratio);stage.height=Math.round(h*ratio);draw(clock.ms);
 }
 function draw(ms){
  if(!w||!h)return;
  const t=ms/1000;
  const final=smooth(t,13.8,15.2)*(1-smooth(t,18.4,20));
  const ink=1-final,small=w<540;
  const fit=Math.min((w-30)/g.width,(h-(small?65:86))/g.height);
  const zoom=1+.66*(1-smooth(t,1.1,6.1))*smooth(t,0,1.7)+.12*Math.sin(Math.PI*unit(t,6.3,14));
  const bounds=surface.getBoundingClientRect();
  const blend=smooth(t,12.6,14.5)*(1-smooth(t,18.5,20));
  const s=fit*zoom*(1-blend)+blend*bounds.width/g.width;
  const x=w/2-(zoom-1)*fit*275,y=h/2-(1-blend)*(small?8:10)+(zoom-1)*fit*174;
  const [ox,oy]=g.origin;
  ctx.setTransform(ratio,0,0,ratio,0,0);
  ctx.clearRect(0,0,w,h);
  const bg=ctx.createRadialGradient(w*.52,h*.43,0,w*.5,h*.5,w*.7);
  bg.addColorStop(0,'#12373d');bg.addColorStop(.6,'#071e24');bg.addColorStop(1,'#031117');
  ctx.globalAlpha=ink;ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);
  ctx.save();ctx.translate(x,y);ctx.scale(s,s);ctx.translate(-g.width/2,-g.height/2);
  ctx.save();ctx.translate(ox,oy);ctx.scale(1,g.ySign);
  const y0=g.ySign<0?oy-g.height:-oy,y1=y0+g.height;
  ctx.globalAlpha=ink*(.62-.30*smooth(t,6,10));
  for(let k=-800;k<=800;k+=50){
   line([[k,-680],[k,680]],k%100?'#76e6d622':'#76e6d644',.72/s);
   line([[-1100,k],[1100,k]],k%100?'#76e6d622':'#76e6d644',.72/s);
  }
  line([[-800,0],[800,0]],'#9eddcd',.9/s);line([[0,-600],[0,600]],'#9eddcd',.9/s);
  for(let k=-500;k<=500;k+=50){
   line([[k,-4],[k,4]],'#a7fff7',1/s);line([[-4,k],[4,k]],'#a7fff7',1/s);
   if(k%100===0&&k&&(!small||k%200===0)){
    ctx.save();ctx.scale(1,g.ySign);ctx.font=(small?8:10)/s+'px monospace';ctx.fillStyle='#a6e8db';
    ctx.fillText(k,k+6,16/s);if(k>y0&&k<y1)ctx.fillText(k,7,k*g.ySign-3/s);ctx.restore();
   }
  }
  const u=smooth(t,.45,3.85),guide=1-smooth(t,5.3,8);
  for(const side of [-1,1]){
   ctx.save();ctx.scale(side,1);
   for(const [i,{curve,len,p}] of segments.entries()){
    const a=i?smooth(t,3.05,6.25):smooth(t,1.15,5.7);
    ctx.globalAlpha=.14*ink;ctx.strokeStyle='#61ddce';ctx.lineWidth=1.3/s;ctx.stroke(curve);
    if(a>0){
     ctx.globalAlpha=ink*(1-smooth(t,9.7,14));
     ctx.lineWidth=1.4/s;ctx.strokeStyle=i?'#6facdf':'#76edd2';
     ctx.setLineDash([a*len,len+4]);ctx.stroke(curve);ctx.setLineDash([]);
     if(a<1){
      const tip=p.getPointAtLength(a*len);ctx.shadowBlur=12;ctx.shadowColor='#93ffda';dot(tip.x,tip.y,2.8/s,'#ccfff3');ctx.shadowBlur=0;
     }
    }
   }
   ctx.globalAlpha=guide*ink*(side===1?1:.42);
   line(g.cubic,'#85dbcbab',1/s,[5/s,5/s]);
   for(const [i,[px,py]] of g.cubic.entries()){
    dot(px,py,3.5/s,'#a3fbe5');dot(px,py,2/s,'#05232b');
    if(side===1){
     ctx.save();ctx.scale(1,g.ySign);ctx.fillStyle='#b9f4ea';ctx.font=(small?9:12)/s+'px monospace';
     ctx.fillText('P'+i,px+7/s,py*g.ySign-7/s);ctx.restore();
    }
   }
   const cur=point(u);
   ctx.shadowColor='#f7af61';ctx.shadowBlur=13;
   if(u>0){ctx.beginPath();ctx.moveTo(...p0);for(let j=1;j<=65;j++)ctx.lineTo(...point(j*u/65));ctx.strokeStyle='#ffbf79';ctx.lineWidth=2/s;ctx.stroke()}
   dot(...cur,3.1/s,'#fff3da');ctx.restore();
  }
  ctx.restore();
  const interval=7.3/layers.length;
  for(let i=0;i<layers.length;i++){
   const a=smooth(t,6.05+interval*i,6.05+interval*(i+1));
   if(a===0)break;
   if(i+1<layers.length&&t>=6.05+interval*(i+2))continue;
   const layer=layers[i].layer;
   ctx.globalAlpha=ink;
   if(a>=1){ctx.drawImage(layer,0,0,g.width,g.height);continue}
   // Expose the actual framebuffer from the attachment point toward the edges.
   const R=mask.width*.83,front=a*R,feather=R*.15;
   m.globalCompositeOperation='copy';m.drawImage(layer,0,0);
   const gradient=m.createRadialGradient(mask.width/2,mask.height*oy/g.height,0,mask.width/2,mask.height*oy/g.height,R);
   gradient.addColorStop(Math.max(0,(front-feather)/R),'rgba(0,0,0,'+Math.min(1,front/feather)+')');
   gradient.addColorStop(Math.min(1,front/R),'rgba(0,0,0,0)');
   m.globalCompositeOperation='destination-in';m.fillStyle=gradient;m.fillRect(0,0,mask.width,mask.height);
   ctx.drawImage(mask,0,0,g.width,g.height);
  }
  ctx.restore();
  ctx.globalAlpha=1;
  stage.dataset.ms=String(Math.floor(ms));
 }
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let visible=true;
 const timeline=anime({targets:clock,ms:[0,duration],duration,loop:true,autoplay:false,easing:'linear',update:()=>draw(clock.ms)});
 function sync(){
  if(visible&&!document.hidden&&!reduced.matches)timeline.play();else timeline.pause();
  if(reduced.matches){timeline.seek(16000);draw(16000)}
 }
 window.addEventListener('resize',resize);
 document.addEventListener('visibilitychange',sync);
 reduced.addEventListener('change',sync);
 new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;sync()}).observe(stage);
 resize();sync();
})();
