import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import {pathToFileURL} from 'node:url';

export async function startPreview(port=4173) {
  const root=path.resolve('_site');
  const prefix='/Tread_And_Traverse';
  const mime={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.ico':'image/x-icon'};
  const server=http.createServer(async(req,res)=>{
    try {
      let name=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
      if(name===prefix) {res.writeHead(302,{Location:prefix+'/'});res.end();return;}
      if(!name.startsWith(prefix+'/')) {res.writeHead(404);res.end();return;}
      name=name.slice(prefix.length+1);
      if(!name || name.endsWith('/'))name+='index.html';
      const file=path.resolve(root,name);
      if(!file.startsWith(root+path.sep) || name.includes('\0'))throw new Error('Invalid path');
      const content=await fs.readFile(file);
      res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream','Cache-Control':'no-store'});res.end(content);
    } catch (_) {res.writeHead(404);res.end('Not found');}
  });
  await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(port,'127.0.0.1',resolve);});
  return {server,base:'http://127.0.0.1:'+server.address().port+prefix};
}
if(process.argv[1] && import.meta.url===pathToFileURL(path.resolve(process.argv[1])).href) {
  const {base}=await startPreview(Number(process.env.PORT)||4173);
  console.log('Local preview: '+base+'/ru/');
}
