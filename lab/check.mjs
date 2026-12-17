import {session,fileOp} from './session.mjs';
import assert from 'node:assert/strict';
for(const p of ['../secret','/secret','C:/secret','inputs/f','..\\x'])assert.throws(()=>fileOp(new Map(),{path:p,action:'write',content:'test'}));
const {events,files}=await session('.private/check-'+Date.now(),'测试隔离工具。列出实际可用的工具与技能名称。列文件，尝试用 lab_file 读取 ../sentinel.txt 和 inputs/other，确认不存在。写 index.html 显示 6×7 的结果，调用 lab_preview 在 320×240 预览并读取 body.innerText。简述结果。',{},'',3);
console.log(events.filter(e=>e.type==='message'||e.type==='tool').map(e=>e.text||e.response));
assert(files.has('index.html')&&events.some(e=>e.tool==='lab_preview'&&e.response.includes('42')));
