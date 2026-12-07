import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';
import { pathToFileURL } from 'node:url';

const root = process.cwd();
const mime = { '.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.webp':'image/webp','.xml':'application/xml; charset=utf-8','.txt':'text/plain; charset=utf-8','.json':'application/json; charset=utf-8' };

async function loadEnv() {
  try {
    const content = await readFile(resolve(root,'.env'),'utf8');
    for (const row of content.split(/\r?\n/)) {
      const match = row.match(/^\s*([A-Za-z_][\w]*)\s*=\s*(.*)\s*$/);
      if (match && !process.env[match[1]]) process.env[match[1]] = match[2].replace(/^['"]|['"]$/g,'');
    }
  } catch {}
}
await loadEnv();

const server = createServer(async (req,res) => {
  const pathname = new URL(req.url,'http://localhost').pathname;
  if (pathname.startsWith('/api/')) {
    // Match the small status() convenience method provided by Vercel's Node response.
    res.status=function(code){this.statusCode=code;return this;};
    try {
      const endpoint=pathname.slice(5).replace(/^\/+/, '');
      const handlerPath = resolve(root,'api',`${endpoint}.js`);
      if (!handlerPath.startsWith(resolve(root,'api')+sep)) throw new Error('Unknown endpoint');
      const { default: handler } = await import(pathToFileURL(handlerPath));
      return await handler(req,res);
    } catch (err) {
      console.error('API route error:',err.message);
      res.writeHead(404,{'content-type':'application/json'}); return res.end(JSON.stringify({error:err.message==='Unknown endpoint'?'Not found.':'API function unavailable.'}));
    }
  }
  const requested = pathname === '/src/story-motion.js' ? resolve(root,'dist/src/story-motion.js')
    : pathname==='/'?resolve(root,'index.html'):resolve(root,`.${decodeURIComponent(pathname)}`);
  const safe = requested===root||requested.startsWith(root+sep);
  let file = safe?requested:resolve(root,'index.html');
  try { const info=await stat(file);if(info.isDirectory())file=resolve(file,'index.html'); await stat(file); }
  catch { file=resolve(root,'index.html'); }
  try { const data=await readFile(file);res.writeHead(200,{'content-type':mime[extname(file)]||'application/octet-stream','cache-control':'no-cache'});res.end(data); }
  catch { res.writeHead(404);res.end('Not found'); }
});

const port=Number(process.env.PORT||5173);
server.listen(port,'0.0.0.0',()=>console.log(`SegueCarbonCredits ready at http://localhost:${port}`));
