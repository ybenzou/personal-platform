import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
import {randomInt} from 'node:crypto';
import {session,hash,model,common,features,dynamicTools} from './session.mjs';
import assert from 'node:assert/strict';
import os from 'node:os';
const git=(...args)=>execFileSync('git',['-C',process.env.MD_REPO||'../math-design/public',...args],{encoding:'utf8'});
const commit='2576e630e5918fbac39e70643852a9517db9d6bf',tree='7f1d53da76bd3685629fb402c5eb56fa46f489a8';
assert.equal(git('rev-parse',commit+':skills/math-design').trim(),tree);
const skill=Object.fromEntries(git('ls-tree','-r','--name-only',tree).trim().split('\n').map(p=>['inputs/math-design/'+p,git('show',tree+':'+p)]));
const extra='\n请使用 inputs/math-design/SKILL.md 完成。';
const prompt='请设计一只蝴蝶。\n\n请将作品保存为可在浏览器中独立打开的 index.html，所有运行所需资源保存在本地，保留可编辑的源文件。作品需要能够在电脑和手机上观看。完成后简要说明交付文件。';
const host='请为我建立一个个人作品平台，用于长期展示我的独立项目。\n\n未来这里会有超过 100 个不同的项目。访客需要能够了解每个项目解决的问题，体验成果，查看实验、对照结果、制作过程、复现方法和项目源码。\n\n第一个项目是 MathDesign。请使用提供的真实项目资料和蝴蝶实验结果完成首发网站。\n\n网站需要适合电脑和手机访问，可以通过 GitHub Pages 发布，后续能够持续增加新的项目和实验。\n\n请自主完成网站的品牌、设计与实现。';
const mode=process.argv[2],root='.private/'+process.argv[3];
assert(['pair','host'].includes(mode)&&/^[a-z0-9-]+$/.test(process.argv[3]||''));
const data=mode==='host'?JSON.parse(fs.readFileSync('.private/site-inputs.json')):{};
const job=mode==='pair'?prompt:host+'\n\n交付约定及真实资料见 inputs/brief.txt。';
const order=mode==='pair'?(randomInt(2)?['control','experimental']:['experimental','control']):['host'];
const minutes=mode==='pair'?16:31;
const manifest=x=>Object.fromEntries(Object.entries(x).map(([p,v])=>[p,hash(v)]));
const protocol={id:mode==='pair'?'MD-001':'SITE-001',created:new Date().toISOString(),order,model,effort:'high',minutes,job,common,jobSha256:hash(job),commonSha256:hash(common),inputs:manifest(data),extra,commit,tree,skill:manifest(skill),features,dynamicTools,cli:execFileSync('codex',['--version'],{encoding:'utf8'}).trim(),os:[os.platform(),os.release(),os.arch()],node:process.version,runner:manifest(Object.fromEntries(['session','experiment'].map(n=>[n,fs.readFileSync('lab/'+n+'.mjs')]))),rules:{retries:0,selection:'all',review:['brief','draft','construction','check','delivery'],tolerance:'1 CSS px or 1% movement, whichever larger',intervention:'Predict on sealed files before applying one change. Measure rendered movement, preserved landmarks and restoration. No invented dependencies.'}};
fs.mkdirSync(root);fs.writeFileSync(root+'/protocol.json',JSON.stringify(protocol,null,2),{flag:'wx'});
console.log(protocol.id,order,protocol.jobSha256);
for(const name of order){
 const withSkill=name!=='control';
 console.log('start',name);
 try{
 const {files,events}=await session(root+'/'+name,job,{...data,...(withSkill?skill:{})},withSkill?extra:'',minutes);
 console.log(name,[...files.keys()].filter(k=>!k.startsWith('inputs/')),events.at(-1));
 }catch(e){console.error(e);process.exitCode=1}
}
