import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { transform } from 'esbuild';
import { buildStoryMotion } from './build-story.mjs';
import { checkLocales } from './check-locales.mjs';
import { renderPageHtml } from './page-html.mjs';
import { readSiteCss } from './site-css.mjs';
import { pagePaths } from '../src/page-meta.js';
import { registryCSV,registryJSON } from '../src/registry-exports.js';
import { siteOrigin,sitemap,robotsFile } from './site-index.mjs';

const root = process.cwd();
const dist = resolve(root,'dist');
await checkLocales();
await rm(dist,{recursive:true,force:true});
await mkdir(dist,{recursive:true});
for (const path of ['favicon.svg','src','public']) {
  await cp(resolve(root,path),resolve(dist,path),{recursive:true,filter:source=>!source.endsWith('.tsx')});
}
await mkdir(resolve(dist,'data'),{recursive:true});
await writeFile(resolve(dist,'data/india-state-carbon-stats.json'),registryJSON());
await writeFile(resolve(dist,'data/india-state-carbon-stats.csv'),registryCSV());
await buildStoryMotion(dist);
const { code:siteCss } = await transform(await readSiteCss(),{loader:'css',minify:true,charset:'utf8'});
await writeFile(resolve(dist,'src/site.css'),siteCss);

const site=siteOrigin();
const template = await readFile(resolve(root,'index.html'),'utf8');
for (const path of pagePaths) {
  const folder = resolve(dist,path.slice(1));
  await mkdir(folder,{recursive:true});
  await writeFile(resolve(folder,'index.html'),renderPageHtml(template,path,site,false,siteCss));
}
await writeFile(resolve(dist,'404.html'),renderPageHtml(template,'/404',site,true));

const robots = await readFile(resolve(root,'robots.txt'),'utf8');
await writeFile(resolve(dist,'robots.txt'),robotsFile(robots,site));
await writeFile(resolve(dist,'sitemap.xml'),sitemap(site));

console.info('Built static pages, route metadata and the custom 404 page.');
