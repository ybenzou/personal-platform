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
  $('header').innerHTML=`<div class="wrap bar">${brand}<nav>${nav('home','Projects',['home','project'].includes(route))+nav('about','About',route==='about')}${ext('https://github.com/ybenzou',icon('git',20)+'<span>GitHub</span>','profile')}</nav></div>`
  $('footer').innerHTML=`<div class="wrap bar"><span>© ybenzou</span><a href="#about">How I built this site ${icon('out',14)}</a></div>`
}
const cover=`<div class="plate">
<canvas aria-label="Butterfly drawn for the MathDesign cover" role="img"></canvas>
</div>`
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
  ${experiments.length>1?`<section id="latest"><div class="between"><h2>Latest work</h2><a href="#experiments">All studies ${icon('arrow',17)}</a></div><div id="records" class="stack"></div></section>`:''}`
  const search=$('#search'),select=$('select'),projects=$('#projects')
  $('.filters').hidden=catalog.length<2;search.value=query;select.value=filter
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
      PortfolioMotion.cover(canvas)
    }
    if($('#latest'))$('#latest').hidden=!!(filter||q)
  }
  function update(){query=search.value;filter=select.value;page=1;show()}
  search.oninput=select.onchange=update
  search.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)$('#projects h2 a')?.click()}
  show()
  if(experiments.length>1)listExperiments($('#records'),experiments.slice(0,3))
}
document.addEventListener('keydown',e=>{
  if(e.key==='/'&&!e.ctrlKey&&!e.metaKey&&$('#search')&&document.activeElement!==$('#search')){e.preventDefault();$('#search').focus()}
})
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
function experience(p,r,standalone){
  const [, , view,condition]=location.hash.split('/')
  const base=standalone?exp(r.id):project(p)
  const root=condition==='control'?'control':'experimental'
  main.innerHTML=`<article class="portfolio">
    <div class="piece-head"><h1>${esc(p.name)} <span> / ${esc(r.title)}</span></h1>
    <button class="compare" type="button" role="switch" aria-label="MathDesign" aria-checked="true"><span></span><b></b></button></div>
    <div id="piece"></div>
    <section class="notes"><h2>${esc(r.question)}</h2>
    <p>${esc(r.finding)}</p>
    <details id="record"><summary>Process &amp; source</summary>
      <p>${esc(r.method)} ${esc(r.scope)}</p>
      <p>Each image is a browser preview saved during the session. The timing and transitions are for presentation. The list below follows the original save order.</p>
      <p>MathDesign 1.0 describes five steps. Each artist received one task in a fresh session. The runner did not require a separate submission for each step. The five saved versions in the MathDesign run do not correspond to the five instructions.</p>
      <div class="editions"></div>
      <p>The source files preserve the original Chinese prompt and session logs. The separate analysis in the archive was made after both sessions ended.</p>
      <p class="credits">${esc(r.model)} · ${esc(r.skill)} · ${esc(r.effort)} reasoning</p>
      <div class="sources">${ext(r.archive,'Download study','more')}${ext(r.protocol,'Protocol','more')}${ext(p.github,'GitHub','more')}</div>
      ${p.id==='math-design'?'<p>Install &nbsp; <code>npx skills add ybenzou/math-design</code></p>':''}
    </details></section>
  </article>`
  const button=$('.compare')
  let group=root
  function render(){
    const run=r.runs[group]
    button.setAttribute('aria-checked',String(group==='experimental'))
    button.querySelector('b').textContent=group==='experimental'?'With MathDesign':'Without Skill'
    button.title=group==='experimental'?'Show the version without MathDesign':'Show the MathDesign version'
    $('#piece').innerHTML=`<figure class="exhibit">
       <div class="sequence" role="img" aria-label="${esc(run.title)}, saved versions in chronological order"></div>
       <figcaption><strong>${esc(run.title)}</strong><span></span>${ext(run.source,'Original','more')}</figcaption>
    </figure>`
    PortfolioMotion.show($('.exhibit'),run)
    $('.editions').innerHTML=`<h3>${esc(run.label)}</h3>
      <p>${esc(run.geometry.continuity)}</p>
      <ol>${run.history.map(item=>`<li><time>${(item.ms/1000).toFixed(1)} s</time> ${esc(item.file)} ${ext(item.image,'Preview','more')}</li>`).join('')}</ol>
      <p>${esc(run.geometry.logic)}</p>
      <div class="sources">${ext(run.events,'Session log','more')}${ext(run.process,'Source files','more')}</div>`
  }
  button.onclick=()=>{
    group=group==='control'?'experimental':'control'
    history.replaceState(null,'',base+'/show/'+group)
    render()
  }
  render()
  if(['finding','process','reproduce'].includes(view)){
    $('#record').open=true;$('.notes').scrollIntoView()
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
        if(!p.experiments.length){main.innerHTML=heading(p)}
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
