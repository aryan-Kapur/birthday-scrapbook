const http = require('http');
const fs = require('fs');
const path = require('path');
const root = __dirname;
const types = {'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.json':'application/json','.jpg':'image/jpeg','.jpeg':'image/jpeg','.png':'image/png','.webp':'image/webp','.webm':'video/webm','.mov':'video/quicktime','.m4v':'video/mp4','.wav':'audio/wav','.mp3':'audio/mpeg','.mp4':'video/mp4'};
http.createServer((req,res)=>{
  const pathname = decodeURIComponent(new URL(req.url,'http://localhost').pathname);
  if(pathname === '/api/videos'){
    fs.readdir(path.join(root,'public','videos'),(err,names)=>{
      if(err){res.writeHead(500,{'Content-Type':'application/json'});return res.end('[]')}
      const clips=names.filter(name=>name!=='VID-20261213-WA0004.mp4'&&['.mp4','.m4v','.mov','.webm'].includes(path.extname(name).toLowerCase())).sort();
      res.writeHead(200,{'Content-Type':'application/json'});res.end(JSON.stringify(clips));
    });return;
  }
  let file = path.join(root,pathname === '/'?'/index.html':pathname);
  if(!file.startsWith(root)){res.writeHead(403);return res.end();}
  fs.stat(file,(err,stat)=>{
    if(err||!stat.isFile()){res.writeHead(404);return res.end('Not found')}
    const headers={'Content-Type':types[path.extname(file).toLowerCase()]||'application/octet-stream','Accept-Ranges':'bytes'};
    const range=req.headers.range;
    if(range){
      const match=/^bytes=(\d*)-(\d*)$/.exec(range);
      if(!match){res.writeHead(416,{'Content-Range':`bytes */${stat.size}`});return res.end()}
      let start=match[1]?Number(match[1]):Math.max(0,stat.size-Number(match[2]));
      let end=match[2]&&match[1]?Number(match[2]):stat.size-1;
      if(!match[1]&&match[2])end=stat.size-1;
      if(start>=stat.size||end<start){res.writeHead(416,{'Content-Range':`bytes */${stat.size}`});return res.end()}
      end=Math.min(end,stat.size-1);
      res.writeHead(206,{...headers,'Content-Length':end-start+1,'Content-Range':`bytes ${start}-${end}/${stat.size}`});
      fs.createReadStream(file,{start,end}).pipe(res);return;
    }
    res.writeHead(200,{...headers,'Content-Length':stat.size});
    fs.createReadStream(file).pipe(res);
  });
}).listen(3000,()=>console.log('Birthday scrapbook at http://localhost:3000'));
