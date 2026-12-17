type Group = "control" | "experimental";
type Choice = "A" | "B" | "tie" | "skip";
interface Project {
  id: string; name: string; category: string; summary:string; version:string;
  github?:string; experiments:string[];
}
interface Run {
  label:string; source:string; sha256:string;
}
interface Trial {id:string; runs:Record<Group,Run>}
interface Vote {id:string; time:string; order:Group[]; choice:Choice; priorExposure:boolean}
const files = new Map<string,Promise<string>>();
const text = (url:string) => {
  if(!files.has(url)) files.set(url,fetch(url).then(r=>{
    if(!r.ok)throw Error(url+' '+r.status);
    return r.text()
  }).catch(e=>{files.delete(url);throw e}));
  return files.get(url)!;
};
const key='project-lab.v1.';
const memory=new Map<string,string>();
function read(k:string) {
  try{return localStorage.getItem(key+k)??memory.get(k)}
  catch{return memory.get(k)}
}
function store(k:string,v:string) {
  memory.set(k,v);
  try{localStorage.setItem(key+k,v)}catch{/* private mode retains only this page */}
}
const loads=new WeakMap<HTMLIFrameElement,number>();
async function render(frame:HTMLIFrameElement,run:Pick<Run,'source'>) {
  const ticket=(loads.get(frame)??0)+1;
  loads.set(frame,ticket);
  const html=await text(run.source);
  if(loads.get(frame)!==ticket)return;
  frame.setAttribute('sandbox','allow-scripts');
  frame.referrerPolicy='no-referrer';
  const csp='<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'unsafe-inline\'; style-src \'unsafe-inline\'; img-src data: blob:; font-src data:; media-src data:; form-action \'none\'; base-uri \'none\'">';
  frame.srcdoc=/<!doctype html>/i.test(html)?html.replace(/<!doctype html>/i,'$&'+csp):csp+html;
}
function blind(id:string) {
  const order:Group[]=['experimental','control'];
  if(crypto.getRandomValues(new Uint8Array(1))[0]%2)order.reverse();
  const prior=!!read(id+'.seen');
  let vote:Vote|undefined;
  return {order,prior,choose(choice:Choice) {
    if(!['A','B','tie','skip'].includes(choice))throw Error('Invalid choice');
    if(!vote){
      vote={id,time:new Date().toISOString(),order:[...order],priorExposure:prior,choice};
      store(id+'.last',JSON.stringify(vote));
      store(id+'.seen','1');
    }
    return vote;
  }};
}
const Lab={
  point(cubic:number[][],t:number) {
    if(t<0||t>1||!Number.isFinite(t))throw Error('t must be between 0 and 1');
    const a=1-t, w=[a**3,3*a*a*t,3*a*t*t,t**3];
    return [0,1].map(i=>w.reduce((s,k,j)=>s+k*cubic[j][i],0));
  },
  async catalog():Promise<Project[]>{return JSON.parse(await text('inputs/catalog.json'))},
  async load(id:string):Promise<Trial>{
    if(!/^[A-Z]+-\d+$/.test(id))throw Error('Invalid experiment');
    return JSON.parse(await text('inputs/experiments/'+id+'/results.json'));
  },
  async site(){return JSON.parse(await text('inputs/site.json'))},
  render,blind,seen(id:string){store(id+'.seen','1')},
  last(id:string):Vote|null {return JSON.parse(read(id+'.last')||'null')},
  download(data:unknown,name:string){
    const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));
    const a=document.createElement('a');a.href=url;a.download=name;a.click();
    setTimeout(()=>URL.revokeObjectURL(url),30000);
  }
};
Object.assign(window,{Lab});
