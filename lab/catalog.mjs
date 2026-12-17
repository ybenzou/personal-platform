import {read} from './archive.mjs';
import fs from 'node:fs';
import assert from 'node:assert/strict';
export function indexProjects(projects) {
 const ids=new Set(),experiments=new Set();
 for(const p of projects){
  assert(/^[a-z][a-z0-9-]*$/.test(p.id)&&!ids.has(p.id),'Duplicate or invalid project');
  ids.add(p.id);
  for(const key of ['name','category','summary','version'])assert(typeof p[key]==='string'&&p[key].length>0);
  if(p.github)assert(new URL(p.github).origin==='https://github.com');
  for(const id of p.experiments){
   assert(/^[A-Z]+-\d+$/.test(id)&&!experiments.has(id),'Duplicate or invalid experiment');
   experiments.add(id);
  }
 }
 return projects;
}
export function catalog(){
 return indexProjects(fs.readdirSync('projects').sort().map(p=>{
  const project=read('projects/'+p+'/project.json');
  assert.equal(project.id,p);
  return project;
 }));
}
