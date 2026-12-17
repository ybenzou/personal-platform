import http from 'node:http';
import path from 'node:path';
import fs from 'node:fs';
export function serve(port=0,base='/personal-platform/'){
 const root=path.resolve('dist');
 const server=http.createServer((req,res)=>{
  try{
   const u=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
   if(u==='/'||u===base.slice(0,-1)){res.writeHead(302,{Location:base});return res.end()}
   const p=path.resolve(root,u.slice(base.length)||'index.html');
   if(!u.startsWith(base)||!p.startsWith(root+path.sep)||!fs.statSync(p).isFile())throw Error();
   const ext=path.extname(p).slice(1);
   const type={html:'text/html',js:'text/javascript',css:'text/css',json:'application/json',png:'image/png',svg:'image/svg+xml',zip:'application/zip',txt:'text/plain',md:'text/plain'}[ext]||'application/octet-stream';
   res.setHeader('Content-Type',type+(type.startsWith('text/')?'; charset=utf-8':''));
   res.setHeader('Cache-Control','no-store');
   res.setHeader('X-Content-Type-Options','nosniff');
   fs.createReadStream(p).pipe(res);
  }catch{res.writeHead(404);res.end('Not found')}
 });
 return new Promise(resolve=>server.listen(port,'127.0.0.1',()=>resolve({url:'http://127.0.0.1:'+server.address().port+base,server})));
}
if(process.argv[1]?.endsWith('serve.mjs'))console.log((await serve(Number(process.env.PORT||4173))).url);
