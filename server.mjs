import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';
import { pathToFileURL } from 'node:url';
import { hasPage, pagePath } from './src/page-meta.js';
import { renderPageHtml } from './scripts/page-html.mjs';
import { readSiteCss } from './scripts/site-css.mjs';
import { embedRoute } from './src/embed-settings.js';
import { registryCSV,registryPaths } from './src/registry-exports.js';
import { siteOrigin,sitemap,robotsFile } from './scripts/site-index.mjs';

const root = process.cwd();
const mime = { '.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.avif':'image/avif','.webp':'image/webp','.jpg':'image/jpeg','.woff2':'font/woff2','.xml':'application/xml; charset=utf-8','.txt':'text/plain; charset=utf-8','.json':'application/json; charset=utf-8' };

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
const policy="default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data:; connect-src 'self' https://*.supabase.co; object-src 'none'; base-uri 'self'; form-action 'self'";
const csv=registryCSV();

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
  const widget=embedRoute(pathname);
  const routedPath=widget?'/embed/'+widget:pathname;
  const knownPage=hasPage(routedPath);
  let assetPath;
  try { assetPath = decodeURIComponent(pathname); } catch {}
  const isAsset=assetPath&&(/^\/(public|src)\//.test(assetPath)||['/favicon.svg',registryPaths.json].includes(assetPath));
  const send = (status,type,data,headers={}) => {
    res.writeHead(status,{'content-type':type,'cache-control':'no-cache','x-content-type-options':'nosniff',...headers});
    res.end(req.method==='HEAD'?undefined:data);
  };
  if(pathname===registryPaths.csv)return send(200,'text/csv; charset=utf-8',csv);
  if(pathname==='/sitemap.xml')return send(200,mime['.xml'],sitemap(siteOrigin()));
  if(pathname==='/robots.txt')return send(200,mime['.txt'],robotsFile(await readFile(resolve(root,'robots.txt'),'utf8'),siteOrigin()));
  if (assetPath === '/src/site.css') {
    try { return send(200,mime['.css'],await readSiteCss()); }
    catch { return send(500,'text/plain; charset=utf-8','Styles unavailable'); }
  }
  if (isAsset) {
    const file = resolve(root,assetPath==='/src/story-motion.js' ? './dist/src/story-motion.js' : `.${assetPath}`);
    const directory = resolve(root,'.'+assetPath.split('/').slice(0,2).join('/'));
    if (file===resolve(root,'dist/src/story-motion.js') || file===directory || file.startsWith(directory+sep)) {
      try {
        if ((await stat(file)).isFile()) return send(200,mime[extname(file)]||'application/octet-stream',await readFile(file));
      } catch {}
    }
    return send(404,'text/plain; charset=utf-8','Asset not found');
  }
  try {
    const template=await readFile(resolve(root,'index.html'),'utf8');
    const homepageCss = pagePath(pathname)==='/' ? await readSiteCss() : '';
    const headers={'Content-Security-Policy':policy+(widget?'; frame-ancestors *':"; frame-ancestors 'none'"),
      ...(widget?{}:{'X-Frame-Options':'DENY'})};
    return send(knownPage?200:404,mime['.html'],renderPageHtml(template,routedPath,process.env.SITE_URL||'',!knownPage,homepageCss),headers);
  } catch { return send(500,'text/plain; charset=utf-8','Page unavailable'); }
});

const port=Number(process.env.PORT||5173);
server.listen(port,'0.0.0.0',()=>console.log(`SegueCarbonCredits ready at http://localhost:${port}`));
