import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {spawn,execFileSync} from 'node:child_process';
import {createInterface} from 'node:readline';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {chromium} from 'playwright';

export const hash = v=>createHash('sha256').update(v).digest('hex');
export const model='gpt-6.3-astra';
export const common='仅使用提供的虚拟文件和预览工具完成任务。通过 lab_file 写入文件，lab_preview 在临时浏览器中打开虚拟目录。';
const tool=(name,description,fields,required=[])=>({name,description,inputSchema:{type:'object',properties:Object.fromEntries(Object.entries(fields).map(([k,type])=>[k,{type}])),required,additionalProperties:false}});
export const dynamicTools=[
 tool('lab_file','Virtual files only. action: list, read, write (replace file), append, replace (replace unique exact old string with content). UTF-8. inputs/ is read only.',{action:'string',path:'string',content:'string',old:'string'},['action']),
 tool('lab_preview','Open virtual HTML or SVG in a fresh browser. Optional script runs in the page before capture. Return screenshot and optional script result.',{path:'string',width:'integer',height:'integer',script:'string'},['path','width','height'])
];
export const features=Object.fromEntries(['apps','plugins','hooks','shell_tool','unified_exec','view_image','multi_agent','memories','image_generation','in_app_browser','skill_mcp_dependency_install'].map(k=>[k,false]));
features.skip_host_skill_discovery=true;
export function fileOp(files,{path:p,action,content,old}){
 if(action==='list')return [...files.keys()].join('\n');
 if(!p||!/^([a-zA-Z0-9_-]+\/)*[a-zA-Z0-9_-]+[\w.-]*$/.test(p)||p.endsWith('.')||/^(con|prn|aux|nul|com\d|lpt\d)(\.|$)/i.test(p))throw Error('invalid virtual path');
 const s=files.get(p);
 if(action==='read'){if(s===undefined)throw Error('missing file');return s}
 if(/^inputs\//i.test(p)||typeof content!=='string')throw Error('readonly or missing content');
 if(action==='replace'&&(!old||s?.split(old).length!==2))throw Error('expected exactly one match');
 const next=action==='write'?content:action==='append'?(s??'')+content:action==='replace'?s.replace(old,()=>content):null;
 if(next===null||next.length>1000000)throw Error('invalid operation');
 files.set(p,next);return p+' '+next.length;
}
export async function preview(browser,files,{path:p,width,height,script}){
 assert(files.has(p)&&width>=100&&width<=2400&&height>=100&&height<=3000);
 const ctx=await browser.newContext({viewport:{width,height},serviceWorkers:'block',offline:true,acceptDownloads:false});
 try{
 const page=await ctx.newPage(),errors=[];
 await ctx.routeWebSocket(/.*/,ws=>ws.close());
 await ctx.route('**/*',route=>{
 const u=new URL(route.request().url()),f=decodeURIComponent(u.pathname.slice(1));
 if(u.origin!=='https://local.invalid'||!files.has(f))return route.abort();
 return route.fulfill({body:files.get(f),contentType:({'svg':'image/svg+xml','html':'text/html','js':'text/javascript','css':'text/css','json':'application/json'})[f.split('.').pop()]+';charset=utf-8',headers:{'Content-Security-Policy':"default-src 'self' data: blob: 'unsafe-inline' 'unsafe-eval'; object-src 'none'; form-action 'none'; base-uri 'none'"}});
 });
 page.on('pageerror',err=>errors.push(err.message));
 await page.goto('https://local.invalid/'+p,{timeout:8000});
 const result=script?await page.evaluate(script):null;
 await page.waitForTimeout(220);
 return {result,errors,png:await page.screenshot({timeout:8000})};
 }finally{await ctx.close()}
}
export async function session(dir,prompt,inputs={},skill='',minutes=15){
 fs.mkdirSync(dir,{recursive:true});
 const local=process.env.LOCALAPPDATA||os.homedir(),temp=fs.mkdtempSync(path.join(local,'md-lab-')),home=path.join(temp,'profile'),cwd=path.join(temp,'work');
 fs.mkdirSync(home);fs.mkdirSync(cwd);
 const files=new Map(Object.entries(inputs)),events=[],start=Date.now();
 const record=(type,data)=>{const ev={ms:Date.now()-start,type,...data};events.push(ev);fs.appendFileSync(path.join(dir,'events.jsonl'),JSON.stringify(ev)+'\n');console.log(ev.ms,type,data.tool||data.status||'')};
 const auth=path.join(home,'auth.json');
 const env=Object.fromEntries(Object.entries(process.env).filter(([k])=>/^(path|pathext|userprofile|appdata|localappdata|systemroot|windir|comspec|temp|tmp|programfiles|systemdrive|username|home|lang)$/i.test(k)));
 env.CODEX_HOME=home;
 const args=['app-server','-c','web_search="disabled"',...Object.entries(features).flatMap(([k,v])=>[v?'--enable':'--disable',k])];
 const browser=await chromium.launch();
 let child,timer;
 try{
 // Reuse the signed-in CLI's authentication in this private, disposable profile only.
 fs.linkSync(path.join(process.env.CODEX_HOME||path.join(os.homedir(),'.codex'),'auth.json'),auth);
 child=spawn('codex',args,{cwd,env,windowsHide:true,stdio:'pipe'});
 const pending=new Map();let id=0;
 const send=obj=>child.stdin.write(JSON.stringify(obj)+'\n');
 const call=(method,params)=>new Promise((resolve,reject)=>{pending.set(++id,{resolve,reject});send({method,params,id})});
 child.stderr.on('data',d=>fs.appendFileSync(path.join(dir,'stderr.log'),d));
 let done,fail;
 const end=new Promise((yes,no)=>{done=yes;fail=no});
 timer=setTimeout(()=>fail(Error('budget limit')),minutes*60000);
 child.on('exit',code=>fail(Error('server exited '+code)));child.on('error',fail);
 const onMessage=async msg=>{
 const {method,params:v,id}=msg;
 if(!method){const handler=pending.get(id);pending.delete(id);return msg.error?handler?.reject(Error(msg.error.message)):handler?.resolve(msg.result)}
 if(method==='item/tool/call'){
 let contentItems=[],success=true;
 const {tool,arguments:a}=v,info={tool,args:a};
 try{
 let text;
 if(tool==='lab_file'){
 text=fileOp(files,a);
 if(['write','append','replace'].includes(a.action)){
 const body=files.get(a.path);info.snapshot=hash(body);fs.writeFileSync(path.join(dir,info.snapshot),body);
 }
 }else if(tool==='lab_preview'){
 const {result,errors,png}=await preview(browser,files,a);info.snapshot=hash(png)+'.png';fs.writeFileSync(path.join(dir,info.snapshot),png);
 text=JSON.stringify({result,errors});contentItems.push({type:'inputImage',imageUrl:'data:image/png;base64,'+png.toString('base64')});
 }else throw Error('unknown tool');
 info.response=text.slice(0,90000);
 }catch(e){success=false;info.response=e.message}
 record('tool',{...info,success});contentItems.unshift({type:'inputText',text:info.response});
 send({id,result:{contentItems,success}});return;
 }
 if(id!==undefined){send({id,error:{code:-32601,message:'unavailable'}});return}
 if(method==='thread/tokenUsage/updated')record('usage',{usage:v.tokenUsage.total});
 if(method==='item/completed'){
 const item=v.item;
 if(item.type==='agentMessage')record('message',{text:item.text});
 else if(!['reasoning','userMessage','dynamicToolCall','plan'].includes(item.type))throw Error('unexpected capability '+item.type);
 }
 if(method==='error')console.error(v.error?.message?.slice(0,250));
 if(method==='turn/completed'){record('turn',{status:v.turn.status,error:v.turn.error?.message});done(v.turn.status)}
 };
 createInterface({input:child.stdout}).on('line',line=>onMessage(JSON.parse(line)).catch(fail));
 async function startSession(){
 await call('initialize',{clientInfo:{name:'project_lab',version:'1.0.0'},capabilities:{experimentalApi:true}});
 send({method:'initialized'});
 const skills=async()=> (await call('skills/list',{cwds:[cwd],forceReload:true})).data.flatMap(d=>d.skills).filter(s=>s.enabled);
 for(const s of await skills())await call('skills/config/write',{path:s.path,enabled:false});
 const enabled=(await skills()).map(s=>s.name);
 record('preflight',{enabled});assert.deepEqual(enabled,[]);
 const init=await call('thread/start',{cwd,model,allowProviderModelFallback:false,ephemeral:true,environments:[],selectedCapabilityRoots:[],approvalPolicy:'never',sandbox:'read-only',dynamicTools,developerInstructions:common+skill});
 record('session',{model:init.model,provider:init.modelProvider,instructionSources:init.instructionSources,thread:hash(init.thread.id),browser:browser.version()});
 assert.equal(init.model,model);assert.deepEqual(init.instructionSources,[]);
 await call('turn/start',{threadId:init.thread.id,effort:'high',input:[{type:'text',text:prompt}]});
 return end;
 }
 const status=await Promise.race([end,startSession()]);
 if(status!=='completed')throw Error('session '+status);
 return {files,events};
 }finally{
 clearTimeout(timer);child?.kill();fs.rmSync(auth,{force:true});await browser.close();
 const out=Object.fromEntries([...files].filter(([p])=>!p.startsWith('inputs/')));
 fs.writeFileSync(path.join(dir,'final.json'),JSON.stringify(out));
 if(path.dirname(temp)===local&&path.basename(temp).startsWith('md-lab-'))fs.rmSync(temp,{recursive:true,force:true,maxRetries:5,retryDelay:250});
 }
}
