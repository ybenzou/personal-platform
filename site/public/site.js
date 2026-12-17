'use strict';
(()=>{
const main=document.querySelector('main'), $=s=>document.querySelector(s)
const icons={
  arrow:'M4 12h16m-7-7 7 7-7 7',back:'M20 12H4m7-7-7 7 7 7',out:'M5 19 19 5M6 5h13v13',
  search:'M18 10a7.6 7.6 0 1 1-15.2 0A7.6 7.6 0 0 1 18 10Zm-2.3 5.7L22 22',
  down:'m6 9 6 6 6-6',close:'M6 6l12 12M18 6 6 18',

  lab:'M9 3h6m-5 0v7L4 20q-.3 1 1 1h14q1.3 0 1-1L14 10V3M8 14h8',
  design:'M12 2 2 8l10 6 10-6zM2 12l10 6 10-6M2 16l10 6 10-6',
  copy:'M9 9h12v12H9zM5 15H3V3h12v2',expand:'M3 9V3h6M15 3h6v6M21 15v6h-6m-6 0H3v-6',
  wire:'M3 16Q4 5 17 5M16 3h5v5h-5zM2 16h5v5H2zM4 5h10M4 5v10M3 4h2v2H3z',
  split:'M12 2a10 10 0 1 0 0 20 10 10 0 1 0 0-20M12 2v20m2-18v16m2-15v14m2-13v12m2-10v8',
  color:'M21 12a9 9 0 1 0-10 9q3 0 2-3t3-3q5 1 5-3M7 11h.2m2-4h.2m4.6 0h.2m2.8 4h.2',
  git:'M12 .8a11.5 11.5 0 0 0-3.6 22.43c.57.1.78-.25.78-.56v-2.23c-3.2.7-3.87-1.36-3.87-1.36-.52-1.33-1.28-1.68-1.28-1.68-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.76 2.7 1.25 3.36.95.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.69 0-1.25.45-2.28 1.19-3.08-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.78 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.8 1.19 1.83 1.19 3.08 0 4.42-2.69 5.4-5.26 5.68.41.36.78 1.06.78 2.14v3.25c0 .31.21.67.79.56A11.5 11.5 0 0 0 12 .8'
}
const icon=(id,n=18)=>`<svg class="icon" width="${n}" height="${n}" viewBox="0 0 24 24" aria-hidden="true" fill="${id==='git'?'currentColor':'none'}" stroke="currentColor" stroke-width="${id==='git'?0:1.8}" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[id]}"/></svg>`
const esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const ext=(url,title,cls='btn')=>url?`<a class="${cls}" target="_blank" rel="noopener" href="${esc(url)}">${title} ${icon('out',15)}</a>`:''
const git=p=>ext(p.github,icon('git')+' GitHub')
const project=p=>'#project/'+encodeURIComponent(p.id)
const exp=id=>'#experiment/'+id

const brand='<a class="brand" href="#home"><img src="public/mark.svg" width="36" height="36" alt="">ybenzou</a>'
const back=(url,label)=>`<a class="crumb" href="${url}">${icon('back',17)}${label}</a>`
const pill=p=>`<span class="tag">${icon('design',16)} ${esc(p.category)}</span>${p.id==='math-design'?'<span class="type">AI Skill</span>':''}`
const version=p=>p.version?`<small class="version">v${esc(p.version)}</small>`:''

let epoch=0,query='',filter='',page=1
function chrome(route){

  const nav=(key,title,selected)=>`<a href="#${key}" ${selected?'aria-current="page"':''}>${title}</a>`
  $('header').innerHTML=`<div class="wrap bar">${brand}<nav>${nav('home','Projects',['home','project'].includes(route))+nav('experiments','Studies',route.startsWith('experiment'))+nav('about','About',route==='about')}${ext('https://github.com/ybenzou',icon('git',20)+'<span>GitHub</span>','profile')}</nav></div>`
  $('footer').innerHTML=`<div class="wrap bar"><span>© ybenzou</span><a href="#about">How I built this site ${icon('out',14)}</a></div>`
}
const cover=`<div class="plate">
<canvas aria-label="Butterfly drawn for the MathDesign cover" role="img"></canvas>
<div class="modes" role="group" aria-label="Cover view">${['wire','split','color'].map((m,i)=>`<button aria-pressed="${i===1}" title="${['Outline','Split view','Color'][i]}" aria-label="${['Outline','Split view','Color'][i]}" data-mode="${m}">${icon(m,17)}</button>`).join('')}</div></div>`
function card(p){
  return `<article class="panel feature ${p.id==='math-design'?'math':''}">
  ${p.id==='math-design'?cover:''}
  <div class="intro"><div class="row">${pill(p)}</div>
  <h2><a href="${project(p)}">${esc(p.name)}</a>${version(p)}</h2>
  <p>${esc(p.summary)}</p>
  <div class="row actions"><a class="btn primary" href="${project(p)}">View project ${icon('arrow',20)}</a></div></div></article>`
}
function failure(el,retry){
  el.innerHTML='<div class="empty" role="alert">Could not load content. <button class="btn">Retry</button></div>'
  el.querySelector('button').onclick=retry
}
async function listExperiments(el,items,latest=false){
  try{
    const rows=await Promise.all(items.map(async ([p,id])=>{
      const r=await Lab.load(id)
      return `<a class="panel experiment" href="${exp(id)}"><div class="emblem">${icon('lab',26)}</div><div><div class="row"><span class="code">${esc(id)}</span><h3>${esc(r.title)}</h3><span class="muted">${esc(p.name)}</span></div><p>${esc(r.question)}</p></div><span class="go">${icon('arrow',22)}</span></a>`
    }))
    el.innerHTML=rows.join('')+(latest&&items.length?'<a class="more" href="#experiments">All studies '+icon('arrow')+'</a>':'')
  }catch{failure(el,()=>listExperiments(el,items,latest))}
}
function home(catalog,archive){
  const experiments=catalog.flatMap(p=>(p.experiments||[]).map(id=>[p,id]))
  if(archive){
    main.innerHTML='<h1>Studies</h1><p class="sub">A closer look at how each project works.</p><div class="stack" id="records"></div>'
    listExperiments($('#records'),experiments);return
  }
  main.innerHTML=`<section class="directory"><div><h1>Projects</h1><p class="sub">A collection of my work and how I made it.</p></div>
  <div class="filters"><label class="field">${icon('search',20)}<input type="search" placeholder="Search projects…" aria-label="Search projects" id="search"><kbd>/</kbd></label><label class="field"><select aria-label="Category"><option value="">All categories</option>${[...new Set(catalog.map(p=>p.category))].map(c=>`<option>${esc(c)}</option>`).join('')}</select>${icon('down',16)}</label></div></section>
  <section id="projects" class="stack" aria-live="polite"></section>
  ${experiments.length?`<section id="latest"><div class="between"><h2>Latest work</h2><a href="#experiments">All studies ${icon('arrow',17)}</a></div><div id="records" class="stack"></div></section>`:''}`
  const search=$('#search'),select=$('select'),projects=$('#projects')
  search.value=query;select.value=filter
  const show=()=>{
    const q=query.trim().toLowerCase()
    const rows=catalog.filter(p=>(!filter||p.category===filter)&&[p.name,p.category,p.summary,p.id,p.version,...p.experiments].join(' ').toLowerCase().includes(q))
    const max=Math.ceil(rows.length/12)
    page=Math.max(1,Math.min(page,max))
    projects.innerHTML=rows.slice((page-1)*12,page*12).map(card).join('')||(rows.length?'':'<div class="empty">No matches. <button id="reset" class="btn">Reset filters</button></div>')
    if(max>1){
      projects.insertAdjacentHTML('beforeend',`<div class="pages"><button class="btn" ${page===1?'disabled':''}>Previous</button>${page} / ${max} · ${rows.length} projects<button class="btn" ${page===max?'disabled':''}>Next</button></div>`)
      document.querySelectorAll('.pages button').forEach((b,i)=>b.onclick=()=>{page+=i?1:-1;show();scrollTo(0,0)})
    }
    if($('#reset'))$('#reset').onclick=()=>{search.value=select.value='';update()}
    const canvas=$('.plate canvas')
    if(canvas){
      drawCover(canvas)
      document.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{
        document.querySelectorAll('[data-mode]').forEach(x=>x.setAttribute('aria-pressed',x===b))
        drawCover(canvas,b.dataset.mode)
      })
    }
    if($('#latest'))$('#latest').hidden=!!(filter||q)
  }
  function update(){query=search.value;filter=select.value;page=1;show()}
  search.oninput=select.onchange=update
  search.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)$('#projects h2 a')?.click()}
  show()
  if(experiments.length)listExperiments($('#records'),experiments.slice(0,3))
}
document.addEventListener('keydown',e=>{
  if(e.key==='/'&&!e.ctrlKey&&!e.metaKey&&$('#search')&&document.activeElement!==$('#search')){e.preventDefault();$('#search').focus()}
})
function frame(label,id){
  return `<div class="viewer" data-testid="${id}"><iframe sandbox="allow-scripts" title="${esc(label)}"></iframe><button class="expand" aria-label="Expand ${esc(label)}" title="Expand">${icon('expand')}</button><div class="loading">Loading…</div></div>`
}
function enlarge(box){
  const b=box.querySelector('.expand'),active=box.classList.toggle('large')
  b.innerHTML=icon(active?'close':'expand');b.setAttribute('aria-label',active?'Close':'Expand ');b.title=b.ariaLabel
  document.body.classList.toggle('locked',active)
  b.focus({preventScroll:true})
}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('.large'))enlarge($('.large'))})
async function mount(box,run,ready=()=>{}){
  const load=box.querySelector('.loading')
  box.querySelector('.expand').onclick=()=>enlarge(box)
  load.hidden=false;load.textContent='Loading…'
  try{
    await Lab.render(box.querySelector('iframe'),run)
    if(box.isConnected){load.hidden=true;ready()}
  }catch{failure(load,()=>mount(box,run,ready))}
}
function audit(steps){
  return steps?.length?`<ol class="audit">${steps.map(([status,note],i)=>`<li><strong>0${i} ${['Brief','Concept','Geometry','Review','Delivery'][i]||''}</strong><span class="tag ${status==='Verified'?'':'partial'}">${esc(({Verified:'Verified',Partial:'Partial',Missing:'Unverified'})[status]||status)}</span><span>${esc(note)}</span></li>`).join('')}</ol>`:''
}
function links(data){return '<div class="row links">'+data.map(([file,label])=>ext(file,label)).join('')+'</div>'}
function about(s){
  main.innerHTML=`<h1>About</h1><p class="sub">I’m ybenzou. I built this portfolio to share my projects and show how they work.</p>
  <article class="panel paper"><h2>${esc(s.title)}</h2><p class="mono">${esc(s.skill)} · ${esc(s.model)}</p>
  <p>${esc(s.description)}</p>${audit(s.steps)}
  ${(s.records||[]).map(([k,v])=>`<h3>${esc(k)}</h3><p>${esc(v)}</p>`).join('')}
  ${links([['public/draft.svg','Layout sketch'],['public/cover.js','Cover source'],[s.repository,'Website source'],[s.events,'Build log'],[s.archive,'Site archive']])}

  <p class="muted">The cover is a separate illustration. Both study originals are preserved in the source archive.</p></article>`
}
function heading(p){
  return `${back('#home','Projects')}<section class="projecthead"><div><div class="row">${pill(p)}</div><h1>${esc(p.name)}${version(p)}</h1><p class="sub">${esc(p.summary)}</p>${p.id==='math-design'?`<details class="usage"><summary>Using MathDesign</summary><p>Ask your AI tool to use MathDesign and describe the work you want to create.</p></details>`:''}</div><div class="install">${git(p)}
  ${p.id==='math-design'?`<div><small>Install</small><button id="install" title="Copy install command"><code>npx skills add ybenzou/math-design</code> ${icon('copy',16)}</button><small id="copied" role="status"></small></div>`:''}</div></section>`
}
function copyInstall(){
  const b=$('#install')
  if(b)b.onclick=async()=>{
    try{await navigator.clipboard.writeText(b.textContent.trim());$('#copied').textContent='Copied'}
    catch{getSelection().selectAllChildren(b.firstChild);$('#copied').textContent='Select and copy'}
  }
}
function evidence(r){
  return `<article class="paper panel">${r.id==='MD-001'?'<span class="tag partial">Partial</span>':''}<h2>${esc(r.question)}</h2><p>${esc(r.finding)}</p>
    <h3>Method</h3><p>${esc(r.method)} ${esc(r.scope)}</p><p>${esc(r.measurementMethod)}</p>
    ${r.id==='MD-001'?'<h3>Limits</h3><p>A curve in the finished code tells us how a shape was rendered. Only earlier records can establish when that curve became part of the design.</p>':''}</article>`
}
function sources(r){
  return `<article class="paper panel"><h2>Reproduction</h2><p>${esc(r.method)} ${esc(r.scope)}</p>
  <p>Model <code>${esc(r.model)}</code> · Reasoning effort ${esc(r.effort)} · Time limit per run ${r.minutes} min<br>Skill <code>${esc(r.skill)}</code> · Commit <code>${esc(r.commit)}</code></p>
  <h3>Shared prompt · English translation</h3><pre>${esc(r.prompt)}</pre><h3>Additional instruction · English translation</h3><pre>${esc(r.extra)}</pre>
  <h3>Replay the study</h3><p>Download the archive and follow its README to run the offline checks. Both runs started from the same Chinese prompt. The archive preserves the exact wording.</p>
  ${links([[r.protocol,'Protocol'],[r.archive,'Download archive'],['inputs/math-design/SKILL.md','Skill source']])}
  ${r.order.map(k=>{const a=r.runs[k];return `<h3>${esc(a.label)}</h3><p>${esc(a.title)} · ${a.seconds} s · ${a.calls} tool calls · ${a.tokens} tokens</p>
  ${links([[a.source,'Original HTML'],[a.draft,'Draft'],[a.events,'Run log'],[a.report,'Geometry report'],[a.process,'Source archive']])}
  <p class="muted mono">SHA-256 ${esc(a.sha256)}</p>`}).join('')}
  <p class="muted">The source files and logs retain their original language.</p></article>`
}
function plot(g,tangent=false){
  const {width:w,height:h,origin:[x,y],ySign:s,paths,cubic}=g
  const pt=([a,b])=>[x+a,y+b*s]
  const dots=(arr)=>arr.map((p,i)=>{
    const [X,Y]=pt(p)
    return `<circle cx="${X}" cy="${Y}" r="8" fill="white" stroke="#005f57" stroke-width="4"/><text x="${X+(tangent?13:i===1||i===2?-42:20)}" y="${Y+(tangent?25:i===0?9:i===3?-19:-11)}" font-size="${tangent?20:28}" stroke="#f5faf8" stroke-width="5" paint-order="stroke" fill="#034d48">P${i}</text>`
  }).join('')
  const numberPairs=g.antenna.match(/-?\d+(?:\.\d+)?/g).map(Number)
  const nodes=Array.from({length:numberPairs.length/2},(_,i)=>numberPairs.slice(i*2,i*2+2))
  const [a,b]=nodes.slice(-2), dx=b[0]-a[0],dy=b[1]-a[1],n=nodes.length-1
  const line=pt([b[0]+dx*1.3,b[1]+dy*1.3])
  const points=tangent?nodes:cubic
  const view=tangent?[x-69,29,410,408]:[-24,-24,w+48,h+48]
  return `<svg class="graph" viewBox="${view.join(' ')}" role="img" aria-label="${tangent?'Tangent at the right antenna tip':'Wing outlines and first cubic segment'}">
  <defs><pattern id="grid${tangent}" width="50" height="50" x="${x}" y="${y}" patternUnits="userSpaceOnUse"><path d="M50 0H0V50" stroke="#cddfdb" fill="none" stroke-width="1.5"/></pattern></defs>
  <rect width="${w}" height="${h}" fill="url(#grid${tangent})"/>
  <g id="${tangent?'antennaAxes':'axes'}" fill="#385852" font-size="24"><path d="M0 ${y}H${w} M${x} 0V${h}" stroke="#749d94" stroke-width="2"/>
  <text x="${x-24}" y="${y+30}">0</text><text x="${w-38}" y="${y-10}">+x</text><text x="${x-40}" y="${tangent?60:s===1?h-10:21}">${s===1&&tangent?'−':'+'}y</text>
  ${[100,200,300].map(v=>`<text x="${x+v}" y="${y+28}" font-size="${tangent?17:24}">${v}</text><text x="${x-55}" y="${y-v}" font-size="${tangent?17:24}">${-v*s}</text>`).join('')}</g>
  ${tangent?`<path d="${g.antenna}" transform="translate(${x} ${y}) scale(1 ${s})" fill="none" stroke="#007869" stroke-width="5"/>
  <path d="M${pt(a)} L${line}" stroke="#d67d33" stroke-width="4"/>`:paths.map(({d},i)=>`<g id="wing${i}">${[1,-1].map(f=>`<path d="${d}" transform="translate(${x} ${y}) scale(${f} ${s})" stroke="${i?'#5470af':'#008a78'}" stroke-width="3" fill="${i?'#5470af19':'#008a7812'}"/>`).join('')}</g>`).join('')}
  <g id="${tangent?'antennaNodes':'nodes'}"><polyline points="${points.map(pt).join(' ')}" fill="none" stroke="#287b71" stroke-width="2" stroke-dasharray="8 6"/>${dots(points)}</g>
  ${tangent?'':`<path d="M${pt(cubic[0])} C${cubic.slice(1).map(pt).join(' ')}" stroke="#de792b" fill="none" stroke-width="6"/><circle id="cursor" r="11" fill="#e47523" stroke="white" stroke-width="4"/>`}
  </svg>
  ${tangent?`<code>B′(1) = ${n}(P${n} − P${n-1}) = (${dx*n}, ${dy*n})<br>θ = atan2(${dy}, ${dx}) ≈ ${(Math.atan2(dy,dx)*180/Math.PI).toFixed(2)}°</code>`:''}`
}
function build(run){
  const g=run.geometry
  return `<article class="paper panel">
  <h2>01 Draft</h2><p>First saved file ${g.timeline[0].file} · ${g.draftSeconds} s / First HTML · ${g.firstHTML} s</p>
  ${frame('First draft','draft')}<p>${esc(g.continuity)}</p>
  <h2>02 Geometric plan</h2><span class="tag partial">Extracted from the finished source</span>
  <p>These paths drive the finished drawing. The records do not establish that a complete geometric plan preceded the rendering.</p>
  <div class="grid"><div>${plot(g)}</div><div class="control">
  <h3>Coordinate system</h3><p>Canvas ${g.width} × ${g.height} with origin at (${g.origin.join(', ')}). The x-axis points right and the y-axis points ${g.ySign===1?'down':'up'}. The other wing reflects across the y-axis.</p>
  <div class="checks">${['Axes','Forewing','Hindwing','Control points'].map((k,i)=>`<label><input type="checkbox" checked data-layer="${['axes','wing0','wing1','nodes'][i]}">${k}</label>`).join('')}</div>
  <h3>Forewing · cubic Bézier</h3>
  <div class="nodes mono">${g.cubic.map((p,i)=>`<span>P${i} (${p.join(', ')})</span>`).join('')}</div>
  <input type="range" min="0" max="1" step="0.01" value="0.5" aria-label="Curve parameter t" id="trace">
  <output class="mono" for="trace"></output></div></div>
  ${g.paths.map(p=>`<details><summary>${p.name} · ${p.key} · line ${p.line}</summary><p>Fills: ${p.counts.fill} · clips: ${p.counts.clip} · strokes: ${p.counts.stroke}. The path ${p.sameAsDraft?'matches the draft':'differs from the draft'}.</p><pre>${p.d}</pre></details>`).join('')}
  <h2>03 Construction</h2>
  <div class="grid"><div>${plot(g,true)}</div><div><h3>Antenna direction</h3><p>${esc(g.logic)}</p><pre>${esc(g.antenna)}</pre><p class="muted">The orange tangent is reconstructed from the final control point and endpoint.</p></div></div>
  <h2>04 Rendering</h2><p>Artwork · ${esc(run.title)}</p>${frame('Finished drawing','final')}
  <h2>Process notes</h2>${audit(run.steps)}
  ${links([[run.draft,'First draft'],[run.source,'Original HTML'],[run.events,'Run log'],[run.process,'Source archive']])}</article>`
}
function bindGraph(g){
  const range=$('#trace')
  const update=()=>{
    const t=+range.value,[x,y]=Lab.point(g.cubic,t)
    $('#cursor').setAttribute('cx',g.origin[0]+x);$('#cursor').setAttribute('cy',g.origin[1]+y*g.ySign)
    $('output').textContent='t = '+t.toFixed(2)+' ('+x.toFixed(2)+', '+y.toFixed(2)+')'
  }
  range.oninput=update;update()
  document.querySelectorAll('[data-layer]').forEach(cb=>cb.onchange=()=>$('#'+cb.dataset.layer).style.display=cb.checked?'':'none')
}
function experience(p,r,standalone){
  main.innerHTML=(standalone?back(project(p),p.name)+`<h1>Study · ${esc(r.title)}</h1><p class="sub">${esc(r.question)}</p>`:heading(p))+
  `<section class="study"><div class="between"><h2><span class="code">${esc(r.id)}</span> ${standalone?esc(p.name):esc(r.title)}</h2></div>
  <div class="tabs" role="group" aria-label="Sections">${['Artwork','Process','Findings','Source'].map((v,i)=>`<button data-tab="${i}">${v}</button>`).join('')}</div>
  <section id="content"></section></section>`
  copyInstall()
  const states=['show','process','finding','reproduce'], [, , view,condition,start]=location.hash.split('/')
  const sections=['draft','geometry','structure','final','audit']
  const butterfly=r.id==='MD-001'
  let group=condition==='control'?'control':'experimental',tab=Math.max(0,states.indexOf(view))
  function remember(stage=''){
    const base=standalone?exp(r.id):project(p)
    const next=base+'/'+states[tab]+'/'+group+(stage?'/'+stage:'')
    if(location.hash!==next)history.pushState(null,'',next)
  }
  const content=$('#content')
  function render(){
    document.querySelectorAll('[data-tab]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.tab===tab))
    if(tab>=2){content.innerHTML=tab===2?evidence(r):sources(r);return}
    const run=r.runs[group]
    content.innerHTML=`<div class="between options ${tab===1?'sticky':''}"><div class="row groups">${['experimental','control'].map((k,i)=>`<button data-group="${k}" aria-pressed="${k===group}">${i?'Without Skill':'MathDesign'}</button>`).join('')}</div> ${tab===1&&butterfly?`<select id="stage" aria-label="Go to step"><option value="">Go to step</option>${['01 Draft','02 Geometric plan','03 Construction','04 Rendering','Process notes'].map((name,i)=>`<option value="${sections[i]}">${name}</option>`).join('')}</select>`:`<span>${esc(run.label)}</span>`}</div>`+
    (tab===1?(butterfly?build(run):`<article class="paper panel">${run.draft?frame('First draft','draft'):''}${audit(run.steps)}${links([[run.events,'Run log'],[run.process,'Source archive']])}</article>`):`<article class="panel art film">${frame(run.title,'artwork')}<div class="between"><h3>${esc(run.title)}</h3>${ext(run.source,'Open original','more')}</div></article><p class="sub">A replay of the original drawing code. The coordinate guides and timing were added for this presentation.</p><div class="paper panel"><h3>${esc(r.question)}</h3><p>${esc(r.finding)}</p><button class="btn" id="review">Explore the process ${icon("arrow")}</button></div>`)
    document.querySelectorAll('[data-group]').forEach(b=>b.onclick=()=>{
      if(group===b.dataset.group)return
      const stage=lastStage()
      const t=$('#trace')?.value,hiddenLayers=[...document.querySelectorAll('[data-layer]:not(:checked)')].map(b=>b.dataset.layer)
      const offset=stage?$('#step-'+stage).getBoundingClientRect().top:null
      group=b.dataset.group;remember(stage);render()
      if(t!==undefined&&$('#trace')){
        $('#trace').value=t;$('#trace').dispatchEvent(new Event('input'))
        for(const key of hiddenLayers)$('[data-layer="'+key+'"]').click()
      }
      if(stage)scrollBy(0,$('#step-'+stage).getBoundingClientRect().top-offset)
      $('[data-group="'+group+'"]').focus({preventScroll:true})
    })

    if(tab===1){
      if(butterfly){
        bindGraph(run.geometry)
        document.querySelectorAll('#content .paper h2').forEach((h,i)=>h.id='step-'+sections[i])
        $('#stage').onchange=e=>{
          const value=e.target.value
          if(value){remember(value);$('#step-'+value).scrollIntoView();e.target.value=''}
        }
      }
      if(run.draft)mount($('[data-testid="draft"]'),{source:run.draft})
      if(butterfly)mount($('[data-testid="final"]'),run)
     }else {
      mount($('.art .viewer'),{...run,film:butterfly})
      $('#review').onclick=()=>{const b=$('[data-tab="1"]');b.click();b.focus();$('.study').scrollIntoView()}
    }
  }
  document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{tab=+b.dataset.tab;remember();render()})
  render()
  if(view)$('.study').scrollIntoView({block:'start'})
  if(sections.includes(start))$('#step-'+start)?.scrollIntoView()
  function lastStage(){
    if(!$('#stage')||$('.sticky').getBoundingClientRect().top>2)return ''
    return sections.filter(k=>$('#step-'+k).getBoundingClientRect().top<=115).pop()||''
  }
  if(!standalone&&p.experiments.length>1){
    main.insertAdjacentHTML('beforeend','<h2>More studies</h2><section id="others" class="stack"></section>')
    listExperiments($('#others'),p.experiments.slice(1).map(id=>[p,id]))
  }
}
async function route(){
  const ticket=++epoch,[key,raw]=location.hash.slice(1).split('/'),section=key||'home'
  document.body.classList.remove('locked')
  chrome(section);main.innerHTML='<p role="status">Loading…</p>'
  scrollTo(0,0);main.focus({preventScroll:true})
  document.title='ybenzou · Projects'
  try{
    const id=decodeURIComponent(raw||'')
    if(section==='about'){
      const s=await Lab.site()
      if(ticket===epoch)about(s)
    }else{
      const catalog=await Lab.catalog()
      if(ticket!==epoch)return
      if(section==='home'||section==='experiments')home(catalog,section==='experiments')
      else{
        const standalone=section==='experiment',p=catalog.find(p=>standalone?p.experiments.includes(id):p.id===id)
        if(!p){main.innerHTML='<h1>Page not found</h1>'+back('#home','Back to projects');return}
        if(!p.experiments.length){main.innerHTML=heading(p);copyInstall()}
        else{
          const r=await Lab.load(standalone?id:p.experiments[0])
          if(ticket===epoch)experience(p,r,standalone)
        }
      }
    }
    if(ticket===epoch)document.title=($('h1')?.firstChild?.textContent||'Projects')+' · ybenzou'
  }catch(error){console.error(error);if(ticket===epoch)failure(main,route)}
}
window.addEventListener('hashchange',route)
route()
})();