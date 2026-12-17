// Project cover. Original illustration, independent of the two experimental runs.
// Cartesian artwork in a 660 × 460 plate. +y points up. Each wing owns
// its contour, vein junctions and outer endpoints. Reflect at the thorax.
function drawCover(canvas, mode='split', span=.965) {
  const c=canvas.getContext('2d'), W=660,H=460, ox=331,oy=214, tilt=11*Math.PI/180
  canvas.width=W*2.5;canvas.height=H*2.5
  c.scale(2.5,2.5);c.translate(ox,oy);c.scale(span,-span);c.rotate(tilt)
  const dark='#07262c', ink='#008977', thin='#269e90aa'
  function path(d,fill,stroke,width=1) {
    const p=new Path2D(d)
    if(fill){c.fillStyle=fill;c.fill(p)}
    if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke(p)}
    return p
  }
  function oval(x,y,a,b,color,angle=0,stroke,w=1){
    c.beginPath();c.ellipse(x,y,a,b,angle,0,Math.PI*2)
    if(color){c.fillStyle=color;c.fill()}
    if(stroke){c.lineWidth=w;c.strokeStyle=stroke;c.stroke()}
  }
  function grad(a,b,colors){
    const g=c.createLinearGradient(...a,...b)
    colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col));return g
  }
  // Each cell runs from a shared inner vein to its own scallop.
  const fore={
    outer:'M4 2 C61 94 183 153 267 142 Q280 141 272 125 Q260 104 259 88 Q246 76 244 60 Q228 51 223 33 Q204 25 199 10 Q180 7 172 -7 Q154 -8 145 -20 Q126 -17 116 -27 Q98 -22 87 -29 Q45 -28 6 -13 Z',
    cells:[[13,10,241,136,6,16],[33,20,224,113,14,9],[105,55,223,92,12,1],[108,50,210,65,13,-1],[106,44,192,38,13,1],[96,37,170,16,12,2],[84,30,145,-1,11,2],[65,19,118,-13,10,3],[33,6,90,-18,8,5],[9,3,101,48,13,4]],
    edge:[[260,130],[245,95],[229,66],[209,39],[187,17],[163,0],[136,-13],[108,-20],[81,-23]]
  }
  const hind={
    outer:'M4 0 C70 12 151 29 171 -29 Q160 -40 166 -56 Q151 -66 155 -80 Q139 -88 140 -101 C115 -109 128 -150 133 -175 Q134 -192 124 -186 C113 -180 118 -117 95 -119 Q78 -114 70 -125 Q52 -121 44 -108 Q21 -110 15 -86 Q1 -54 4 0Z',
    cells:[[18,1,151,-31,13,5],[59,-23,145,-52,12,2],[62,-30,133,-72,11,3],[57,-34,113,-86,12,2],[46,-33,88,-97,11,-2],[33,-29,63,-98,10,-3],[21,-24,39,-88,9,-2],[9,-11,21,-75,6,1],[7,-6,58,-27,11,1]],
    edge:[[159,-34],[155,-56],[141,-79],[122,-99],[92,-110],[67,-114],[41,-99],[22,-83]]
  }
  function cell([x,y,X,Y,r,k],s=1) {
    const a=Math.atan2(Y-y,X-x),len=Math.hypot(X-x,Y-y)
    const p=(u,v)=>[x+len*u*Math.cos(a)-(k*4*u*(1-u)+v*r*s)*Math.sin(a),y+len*u*Math.sin(a)+(k*4*u*(1-u)+v*r*s)*Math.cos(a)]
    return 'M'+p(0,0)+' C'+p(.25,-.55)+' '+p(.66,-1.03)+' '+p(.91,-.68)+' Q'+p(1.06,-.34)+' '+p(.98,.32)+' C'+p(.94,1.01)+' '+p(.6,1.16)+' '+p(0,0)+'Z'
  }
  function wing(data,wire){
    const front=data===fore
    let seed=front?723:371
    function rand(){seed=seed*16807%2147483647;return seed/2147483647}
    c.save()
    const shape=path(data.outer,wire?(front?'#e3f7f3f2':'#d0f2eb70'):dark,wire?ink:'#031c22',wire?1.65:2)
    c.clip(shape)
    if(!wire)path(data.outer,null,'#52897c',3)
    data.cells.forEach((v,i)=>{
      let [x,y,X,Y,r]=v
      const tone=i%3===1?'#17b59d':i%3===2?'#20d0bb':'#61ebcc'
      const g=grad([x,y],[X,Y],['#062c32','#096e69',tone,'#09a391','#076c6e'])
      path(cell(v),wire?'#5bcbbb20':g,wire?'#0b9585bc':'#001e21',wire?.95:1.15)
      if(!wire){
        c.save();c.clip(new Path2D(cell(v)))
        for(let j=0;j<125;j++){
          const u=rand(),dx=(rand()-.5)*r*2,dy=(rand()-.5)*r*2
          oval(x+(X-x)*u+dx,y+(Y-y)*u+dy,rand()*18,.12+rand()*.45,j%2?'#d5fff433':'#00322f45',Math.atan2(Y-y,X-x))
        }
        c.restore()
      }
    })
    if(!front)path('M111 -98 Q115 -116 128 -178 Q122 -130 124 -107Z',wire?null:'#1ab3a2',wire?thin:null)
    data.edge.forEach(([x,y],i)=>{
      const a=Math.atan2(y,x),big=!front&&(i===4||i===5)
      const gold=!front&&(i===3||i===4||i===5||i===6)
      const radius=big?7:i===0?3.1:4.1
      oval(x,y,radius,radius*1.6,wire?null:gold?'#f5ad53':i%2?'#b4f3db':'#61cebd',a,wire?thin:null)
      if(big)oval(x+1,y+2,radius*.85,radius*1.38,wire?null:dark,a,wire?thin:null)
      for(let j=-1;j<=1;j++){
        const b=a+j*.036
        oval(x-8*Math.cos(a)-j*6*Math.sin(b),y-8*Math.sin(a)+j*6*Math.cos(b),1.1,j===0?2.5:1.35,wire?null:'#b2ffdf',b,wire?thin:null,.65)
      }
    })
    if(!wire){
      for(let j=0;j<35000;j++){
        const x=rand()*(front?277:175),y=front?rand()*180-30:-rand()*190
        oval(x,y,.15+rand()*.85,rand()*.56,j%4?'#00191855':'#caffd870',Math.atan2(y,x))
      }
      for(let j=0;j<280;j++){
        const a=rand()*(front?1.46:1.23)-(front?.25:1.44)
        oval(14*Math.cos(a),14*Math.sin(a),rand()*42,.45,j%6?'#041c21aa':'#9cd1ac88',a)
      }
    }
    c.restore()
  }
  function guides(){
    const nodes=[[4,2],[61,94],[183,153],[267,142]]
    c.setLineDash([4,4])
    path('M-26 0H306 M0 -207V166 M0 0L267 142 M0 0L133 -175 M267 142V0 M0 -175H133',null,thin,.85)
    oval(0,0,180,180,null,0,'#269e9075',.8)
    path('M'+nodes[0]+' L'+nodes[1]+' '+nodes[2]+' '+nodes[3]+' M140 -101L115 -109 128 -150 133 -175',null,ink,1)
    c.setLineDash([])
    for(const [x,y] of [...nodes,[244,60],[199,10],[145,-20],[155,-80],[140,-101],[70,-125],[133,-175],[115,-109],[128,-150],[101,48],[59,-23]]){
      oval(x,y,3.3,3.3,'white',0,ink,1.5)
    }
    for(const [x,y,t] of [[267,142,'P₃'],[183,153,'P₂'],[61,94,'P₁'],[133,-175,'Q₁']]){
      c.save();c.translate(x,y);c.scale(-1,-1);c.rotate(tilt)
      c.fillStyle='#097d70';c.font='italic 16px Georgia,serif';c.fillText(t,t==='P₁'?-26:-13,y<0?23:-11);c.restore()
    }
  }
  for (const side of [-1,1]){
    c.save();c.scale(side,1)
    const wire=mode==='wire'||(mode==='split'&&side===-1)
    if(!wire){
      c.save();c.shadowColor='#002d3347';c.shadowBlur=34;c.shadowOffsetY=22
      for(const part of [hind,fore])path(part.outer,dark)
      c.restore()
    }
    wing(hind,wire);wing(fore,wire)
    if(wire)guides()
    path('M3 27 C10 55 23 89 57 111',null,wire?ink:dark,1.45)
    oval(56,110,6,1.8,wire?ink:dark,.63)
    c.restore()
  }
  const body=grad([-8,0],[8,0],[dark,'#1b766b',dark,'#001417','#34635c'])
  oval(0,-28,6,42,body)
  for(let i=0;i<8;i++)oval(0,-18-6*i,5-i*.28,.75,'#66c5ab')
  oval(0,4,8,24,body);oval(0,27,6,7,dark)
  for(const x of [-5,5])oval(x,28,2,3,'#317e70')
}