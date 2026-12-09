import { pageMetadata, pagePath, socialImage, socialImageAlt } from '../src/page-meta.js';
import config from '../public/config.js';
import { calculatorSection } from '../src/calculator-view.js';
import { ExperienceHome } from '../src/experience.js';
import { heroAvif, heroSizes } from '../src/hero-image.js';
import { setLanguage, t } from '../src/i18n.js';
import { siteFooter, siteHeader } from '../src/site-layout.js';
import { marketTicker, offerPage, registryDirectory, statePage, stateSlugForPath, verifierCTA } from '../src/market-tools.js';
import { pageStructuredData,structuredDataJSON } from '../src/page-structured.js';
import { embedRoute } from '../src/embed-settings.js';
import { calculatorHub } from '../src/calculator-tools.js';
import { widgetsPage } from '../src/widget-page.js';
import { guidesPage } from '../src/compliance-guides.js';
import { IndiaOpportunityMap } from '../src/india-explorer.js';

await setLanguage('hi',{persist:false});

const homepage = siteHeader('/',false) + ExperienceHome(calculatorSection({landing:true}),marketTicker()+verifierCTA()) + siteFooter(config);

const escape = value => value.replace(/[&<>"']/g, char => ({
  '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;',
}[char]));

export function renderPageHtml(template, path, site = '', missing = false, homepageCss = '') {
  const pathname = pagePath(path);
  const state = !missing && stateSlugForPath(pathname);
  const embedded=!missing&&embedRoute(pathname);
  const isHome = !missing && pathname === '/';
  const { title,description,noindex } = pageMetadata(path,isHome?t:undefined);
  const canonical = site && !noindex ? new URL(pathname,site).href : '';
  const metadata = noindex ? '<meta name="robots" content="noindex">'
    : canonical ? [
        `<link rel="canonical" href="${escape(canonical)}">`,
        `<meta property="og:url" content="${escape(canonical)}">`,
        `<meta property="og:image" content="${escape(new URL(socialImage,site).href)}">`,
        `<meta property="og:image:alt" content="${escape(isHome?t(socialImageAlt):socialImageAlt)}">`,
        '<meta property="og:image:width" content="1600">',
        '<meta property="og:image:height" content="899">',
      ].join('\n  ') : '';
  const structured=!missing&&pageStructuredData(pathname,site);
  const html = template.replace(/<title>[^<]*<\/title>/, () => `<title>${escape(title)}</title>`)
    .replace(/(<meta name="description" content=")[^"]*(" *\/?>)/, (_,start,end) => start+escape(description)+end)
    .replace(/(<meta property="og:title" content=")[^"]*(" *\/?>)/, (_,start,end) => start+escape(title)+end)
    .replace(/(<meta property="og:description" content=")[^"]*(" *\/?>)/, (_,start,end) => start+escape(description)+end)
    .replace('<!-- page-metadata -->', [
      site ? `<meta name="scc-site-origin" content="${escape(new URL(site).origin)}">` : '',
      isHome ? `<link rel="preload" as="image" type="image/avif" imagesrcset="${heroAvif}" imagesizes="${heroSizes}" fetchpriority="high">` : '',
      pathname==='/locations' ? '<link rel="preload" as="image" href="/public/india-states.svg" fetchpriority="high">' : '',
      metadata,
      structured ? `<script type="application/ld+json" data-page-structured>${structuredDataJSON(structured)}</script>` : '',
    ].filter(Boolean).join('\n  '));
  if(embedded)return html.replace('<link rel="stylesheet" href="/src/site.css" />',
    '<link rel="stylesheet" href="/src/i18n.css"><link rel="stylesheet" href="/src/growth.css"><link rel="stylesheet" href="/src/embed.css">')
    .replace('src="/src/client.js"','src="/src/embed.js"');
  if (isHome) {
    const styled = homepageCss ? html.replace('<link rel="stylesheet" href="/src/site.css" />', () => `<style>${homepageCss}</style>`) : html;
    return styled.replace('<div id="app"></div>', () => `<div id="app" data-prerendered-home="hi">${homepage}</div>`);
  }
  const publicViews={
    '/calculators':calculatorHub,'/widgets':widgetsPage,'/guides':guidesPage,'/verify-offer':offerPage,
    '/locations':()=>`<main class="exp-route">${registryDirectory()}${IndiaOpportunityMap({heading:'h2'})}</main>`,
  };
  const view=state?()=>statePage(state):publicViews[pathname];
  if(!missing&&view)return html.replace('<div id="app"></div>',()=>`<div id="app">${siteHeader(pathname,false)}${view().replace('<main ','<main id="main-content" tabindex="-1" ')}${siteFooter(config)}</div>`);
  if (!missing) return html;
  return html.replace('<div id="app"></div>', '<div id="app"><main id="main-content" class="empty-workspace shell"><h1>Page not found</h1><p>The address may have changed. Choose where to go next.</p><a class="button button-dark" href="/">Return to the homepage</a></main></div>');
}
