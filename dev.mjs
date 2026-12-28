import {createServer} from 'node:http';
import {readFileSync} from 'node:fs';
import {watch} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {extname} from 'node:path';
const build = () => execFileSync(process.execPath,['build.mjs'],{stdio:'inherit'});
build();
let timer;
for (const file of ['src','coffees.json','public/fonts']) watch(file,()=>{
 clearTimeout(timer);timer=setTimeout(()=>{try{build()}catch{console.error('Fix the build error and save again.')}},150);
});
const types={'.html':'text/html; charset=utf-8','.woff2':'font/woff2','.txt':'text/plain'};
const port=Number(process.env.PORT||4321);
createServer((req,res)=>{
 const path=req.url.split('?')[0];
 const file=/^\/(?:\d{4}\/?)?$/.test(path)?'/index.html':path;
 res.setHeader('Cache-Control','no-store');
 if(file==='/index.html'||/^\/fonts\/[a-z0-9.-]+\.(woff2|txt)$/.test(file)){
  try{
   const body=readFileSync('site'+file);
   res.writeHead(200,{'Content-Type':types[extname(file)]});
   res.end(body);return;
  }catch{}
 }
 res.writeHead(404);res.end('Not found');
}).listen(port,'0.0.0.0',()=>console.log('Preview http://localhost:'+port));
