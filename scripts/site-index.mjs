import { pageMetadata,pagePaths } from '../src/page-meta.js';

export function siteOrigin(environment=process.env) {
  return environment.SITE_URL || (environment.VERCEL_PROJECT_PRODUCTION_URL
    ? 'https://'+environment.VERCEL_PROJECT_PRODUCTION_URL : 'https://segue-carbon-credits.vercel.app');
}

const xmlText = text => text.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');

export function sitemap(site) {
  const entries=pagePaths.filter(path=>!pageMetadata(path).noindex)
    .map(path=>`  <url><loc>${xmlText(new URL(path,site).href)}</loc></url>`).join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}\n</urlset>\n`;
}

export function robotsFile(template,site) {
  return template.trimEnd()+'\n\nSitemap: '+new URL('/sitemap.xml',site).href+'\n';
}
