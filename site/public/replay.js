/* Only recorded previews are shown. No synthetic intermediate geometry. */
const PortfolioMotion=(()=>{
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const ease=anime.easing('easeInOutSine');
 function cycle(el,render){
  let last=performance.now();
  function tick(now){
   if(!el.isConnected)return;
   if(now-last>=1000/40){
    if(!document.hidden)render(Math.min(120,now-last),reduced.matches);
    last=now;
   }
   requestAnimationFrame(tick);
  }
  render(0,reduced.matches);requestAnimationFrame(tick);
 }
 function cover(canvas){
  const colors=['wire','split','color'].map(mode=>{
   const c=document.createElement('canvas');drawCover(c,mode);return c;
  });
  canvas.width=colors[0].width;canvas.height=colors[0].height;
  const ctx=canvas.getContext('2d');
  let phase=1;
  cycle(canvas,(dt,low)=>{
   phase=(phase+dt/(low?4500:2900))%3;
   const i=Math.floor(phase);
   ctx.clearRect(0,0,canvas.width,canvas.height);
   ctx.globalAlpha=1-ease(phase-i);ctx.drawImage(colors[i],0,0);
   ctx.globalAlpha=ease(phase-i);ctx.drawImage(colors[(i+1)%3],0,0);
  });
 }
 async function show(el,run){
  const items=run.history;
  const stage=el.querySelector('.sequence'),note=el.querySelector('figcaption span');
  const images=items.map((item,i)=>{
   const img=new Image();
   img.alt='';img.decoding='async';img.fetchPriority=i<2?'high':'auto';
   img.src=item.image;return img;
  });
  const loaded=images.map(img=>img.decode().then(()=>true,()=>false));
  const missing=()=>{
   const link=document.createElement('a');link.href=run.source;link.textContent='Preview unavailable. Open the original';
   stage.replaceChildren(link);stage.classList.remove('ready');note.textContent='';
  };
  if(!await loaded[0])return missing();
  if(!el.isConnected)return;
  images.forEach((img,i)=>{if(!i&&items[i].file==='sketch.svg')img.className='sketch';stage.append(img)});
  let phase=0,prev=-1,ready=false,failed=false;
  stage.classList.add('ready');
  Promise.all(loaded).then(results=>{
   if(!results.every(Boolean)){failed=true;missing();return}
   ready=true;
  });
  cycle(stage,(delta,low)=>{
   if(failed)return;
   // Keep the first shot in view while the other archived PNGs decode.
   const count=images.length;
   phase=(phase+delta/(low?2850:2170))%count;
   if(!ready)phase=Math.min(phase,.31);
   const i=Math.floor(phase),a=phase-i,j=(i+1)%count;
   const k=ready?ease(Math.max(0,(a-(low?0:.32))/(low?1:.68))):0;
   if(i!==prev){
    images.forEach(image=>{image.style.opacity='0';image.style.zIndex='0';image.style.maskImage=''});
    images[i].style.opacity='1';images[j].style.zIndex='1';prev=i;
   }
   images[j].style.opacity=String(low?k:Math.min(1,k*4));
   if(!low&&k>0&&k<1){
    const edge=-22+144*k;
    images[j].style.maskImage='linear-gradient(120deg, black '+(edge-22)+'%, transparent '+(edge+22)+'%)';
   }else images[j].style.maskImage='';
   const zoom=low?0:.04;
   images[i].style.transform='scale('+(1+zoom*(.5+a/2))+')';
   images[j].style.transform='scale('+(1+zoom*a/2)+')';
   const current=k<.5?i:j;
   const item=items[current];
   if(stage.dataset.preview!==String(item.previewMs)){
    stage.dataset.preview=String(item.previewMs);
    stage.dataset.index=String(current);
    const title=item.file==='sketch.svg'?'SVG sketch':current===items.length-1?'Final HTML':'HTML revision '+(current+(items[0].file==='sketch.svg'?0:1));
    note.textContent=title+' · saved '+(item.ms/1000).toFixed(1)+'s into the session';
   }
  });
 }
 return {cover,show};
})();