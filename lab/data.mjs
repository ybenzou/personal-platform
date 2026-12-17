import fs from 'node:fs';
import {read,json,write,scan} from './archive.mjs';
import {catalog} from './catalog.mjs';
import {hash} from './session.mjs';
import assert from 'node:assert/strict';
const root='archive/md-001',project='projects/math-design/experiments/MD-001';
export const base='inputs/experiments/MD-001';
export const siteBase={title:'本站的制作记录',model:'gpt-6.3-astra',skill:'MathDesign 1.0.0',description:'主站只生成一版，用真实的项目文案和实验结果构建。没有无 Skill 的整站对照，无法估算 Skill 对网站的净增益。基础设施提供数据和测量，生成会话决定品牌、布局、图形与交互。',steps:[],records:[],archive:'downloads/SITE-001.zip',events:'evidence/site/events.json',repository:'https://github.com/ybenzou/personal-platform'};
export function materialize(){
 const p=read(root+'/protocol.json');
 const files={'inputs/runtime.js':fs.readFileSync('.tmp/runtime.js','utf8'),'inputs/catalog.json':JSON.stringify(catalog()),'inputs/site.json':JSON.stringify(siteBase),'inputs/brief.txt':fs.readFileSync('lab/brief.txt','utf8')};
 const trial={id:p.id,title:'蝴蝶',prompt:p.job,model:p.model,effort:p.effort,minutes:p.minutes,skill:'MathDesign 1.0.0',commit:p.commit,extra:p.extra,order:p.order,
  scope:'同一需求，两次独立生成，各一件，未筛选。只比较这两个样本。模型已有知识无法消除，数学构造也可能自发出现。',
  method:'两组使用相同模型、用户输入、工具和时间上限。实验组额外提供完整的发布版 Skill 目录和调用指令。没有其他设计 Skill、外部素材和人工美化。',
  question:'在渲染之前，是否已建立有坐标、曲线和空间关系的数学底图，并以它为依据分析结构、生成画面？',
  finding:'两组均有直接驱动绘制的曲线。实验组保留更早的 SVG 草图，也有从切线推导触角方向的局部证据。现有记录无法确认 AI 在细绘前完成了整幅数学底图及其逻辑分析。此项仅部分证实。',
  measurementMethod:'封存后重放两份原作，记录浏览器实际执行的路径填充、裁切、描边及变换矩阵。可视化从源码提取，不能据此推断创作顺序。',protocol:'evidence/protocol.json',archive:'downloads/MD-001.zip',runs:{}};
 for(const name of ['control','experimental']){
  const folder=root+'/'+name,manifest=read(folder+'/manifest.json');
  const spec=read(project+'/'+name+'.json'),geometry=read(project+'/geometry.json')[name];
  const source=base+'/'+name+'.html';
  files[source]=fs.readFileSync(folder+'/original/index.html','utf8');
  assert.equal(hash(files[source]),geometry.sourceHash);
  assert.equal(geometry.sourceHash,manifest.outputs['index.html']);
  const events=read(folder+'/events.json');
  trial.runs[name]={label:name==='control'?'Control · 未加载 Skill':'Experimental · MathDesign 1.0.0',
    source,sha256:geometry.sourceHash,events:'evidence/'+name+'/events.json',process:'downloads/'+name+'.zip',
    draft:base+'/'+name+'-draft.html',report:'evidence/geometry.json',
    seconds:Math.round(manifest.elapsedMs/1000),calls:manifest.tools,tokens:manifest.usage?.totalTokens??null,
    title:spec.title,steps:read(project+'/audit.json')[name],geometry};
  const first=fs.readFileSync(folder+'/snapshots/'+geometry.timeline[0].hash,'utf8');
  files[trial.runs[name].draft]=name==='experimental'?'<!DOCTYPE html><meta charset="utf-8"><style>body{margin:0}svg{display:block;width:100vw;height:100vh}</style>'+first:first;
  assert(events.some(e=>e.tool==='lab_preview'&&e.success));
 }
 files[base+'/results.json']=JSON.stringify(trial,null,2);
 Object.values(files).forEach(scan);return files;
}
if(process.argv[1]?.endsWith('data.mjs'))json('.private/site-inputs.json',materialize());
