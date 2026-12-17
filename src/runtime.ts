type Group = "control" | "experimental";
interface Project {
  id: string; name: string; category: string; summary:string; version:string;
  github?:string; experiments:string[];
}
interface Run {
  history:{ms:number;previewMs:number;file:string;image:string;sourceHash:string;previewHash:string}[];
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
const Lab={
  async catalog():Promise<Project[]>{return JSON.parse(await text('inputs/catalog.json'))},
  async load(id:string):Promise<Trial>{
    if(!/^[A-Z]+-\d+$/.test(id))throw Error('Invalid experiment');
    return JSON.parse(await text('inputs/experiments/'+id+'/results.json?v=2'));
  },
  async site(){return JSON.parse(await text('inputs/site.json'))}
};
Object.assign(window,{Lab});