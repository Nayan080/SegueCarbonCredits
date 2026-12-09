import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { transform } from 'esbuild';
import { buildStoryMotion } from './build-story.mjs';
import { checkLocales } from './check-locales.mjs';
import { renderPageHtml } from './page-html.mjs';
import { readSiteCss } from './site-css.mjs';
import { pagePaths } from '../src/page-meta.js';

const root = process.cwd();
const dist = resolve(root,'dist');
await checkLocales();
await rm(dist,{recursive:true,force:true});
await mkdir(dist,{recursive:true});
for (const path of ['favicon.svg','src','public']) {
  await cp(resolve(root,path),resolve(dist,path),{recursive:true,filter:source=>!source.endsWith('.tsx')});
}
await mkdir(resolve(dist,'data'),{recursive:true});
await cp(resolve(root,'data/india-state-carbon-stats.json'),resolve(dist,'data/india-state-carbon-stats.json'));
await buildStoryMotion(dist);
const { code:siteCss } = await transform(await readSiteCss(),{loader:'css',minify:true,charset:'utf8'});
await writeFile(resolve(dist,'src/site.css'),siteCss);

const automaticDomain = process.env.VERCEL_PROJECT_PRODUCTION_URL;
const site = process.env.SITE_URL || (automaticDomain ? `https://${automaticDomain}` : '');
const template = await readFile(resolve(root,'index.html'),'utf8');
for (const path of pagePaths) {
  const folder = resolve(dist,path.slice(1));
  await mkdir(folder,{recursive:true});
  await writeFile(resolve(folder,'index.html'),renderPageHtml(template,path,site,false,siteCss));
}
await writeFile(resolve(dist,'404.html'),renderPageHtml(template,'/404',site,true));

const robots = await readFile(resolve(root,'robots.txt'),'utf8');
await writeFile(resolve(dist,'robots.txt'),robots + (site ? `\nSitemap: ${new URL('/sitemap.xml',site).href}\n` : ''));
if (site) {
  const entries = pagePaths.filter(path=>!['/login','/admin','/dashboard'].includes(path))
    .map(path=>`  <url><loc>${new URL(path,site).href}</loc></url>`).join('\n');
  await writeFile(resolve(dist,'sitemap.xml'),`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}\n</urlset>\n`);
}

console.info('Built static pages, route metadata and the custom 404 page.');
