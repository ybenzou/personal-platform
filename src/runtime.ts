type Group = "control" | "experimental";
interface Project {
  id: string; name: string; category: string; summary:string; version:string;
  github?:string; experiments:string[];
}
interface Run {
  label:string; source:string; sha256:string;
}
interface Trial {id:string; runs:Record<Group,Run>}
const files = new Map<string,Promise<string>>();
const text = (url:string) => {
  if(!files.has(url)) files.set(url,fetch(url).then(r=>{
    if(!r.ok)throw Error(url+' '+r.status);
    return r.text()
  }).catch(e=>{files.delete(url);throw e}));
  return files.get(url)!;
};
const loads=new WeakMap<HTMLIFrameElement,number>();
async function render(frame:HTMLIFrameElement,run:Pick<Run,'source'> & {film?:boolean}) {
  const ticket=(loads.get(frame)??0)+1;
  loads.set(frame,ticket);
  let html=await text(run.source);
  html=html.replace(/lang="zh-CN"/g,'lang="en"').replace(/<title>.*?<\/title>/,'<title>Butterfly</title>').replace(/aria-label="[^"]+"/g,'aria-label="Swallowtail butterfly"');
  if(run.film){
    const [library,film]=await Promise.all([text('public/anime.min.js'),text('public/replay.js')]);
    html=(window as any).buildReplay(html,run,library,film);
  }
  if(loads.get(frame)!==ticket)return;
  frame.setAttribute('sandbox','allow-scripts');
  frame.referrerPolicy='no-referrer';
  const csp='<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'unsafe-inline\'; style-src \'unsafe-inline\'; img-src data: blob:; font-src data:; media-src data:; form-action \'none\'; base-uri \'none\'">';
  frame.srcdoc=/<!doctype html>/i.test(html)?html.replace(/<!doctype html>/i,'$&'+csp):csp+html;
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
  render
};
Object.assign(window,{Lab});
