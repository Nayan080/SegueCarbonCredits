import { pageMetadata, pagePath, socialImage, socialImageAlt } from '../src/page-meta.js';

const escape = value => value.replace(/[&<>"']/g, char => ({
  '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;',
}[char]));

export function renderPageHtml(template, path, site = '', missing = false) {
  const { title,description,noindex } = pageMetadata(path);
  const canonical = site && !noindex ? new URL(pagePath(path),site).href : '';
  const metadata = noindex ? '<meta name="robots" content="noindex">'
    : canonical ? [
        `<link rel="canonical" href="${escape(canonical)}">`,
        `<meta property="og:url" content="${escape(canonical)}">`,
        `<meta property="og:image" content="${escape(new URL(socialImage,site).href)}">`,
        `<meta property="og:image:alt" content="${escape(socialImageAlt)}">`,
        '<meta property="og:image:width" content="1600">',
        '<meta property="og:image:height" content="899">',
      ].join('\n  ') : '';
  const html = template.replace(/<title>[^<]*<\/title>/, () => `<title>${escape(title)}</title>`)
    .replace(/(<meta name="description" content=")[^"]*(" *\/?>)/, (_,start,end) => start+escape(description)+end)
    .replace(/(<meta property="og:title" content=")[^"]*(" *\/?>)/, (_,start,end) => start+escape(title)+end)
    .replace(/(<meta property="og:description" content=")[^"]*(" *\/?>)/, (_,start,end) => start+escape(description)+end)
    .replace('<!-- page-metadata -->', [
      site ? `<meta name="scc-site-origin" content="${escape(new URL(site).origin)}">` : '',
      pagePath(path)==='/locations' ? '<link rel="preload" as="image" href="/public/india-states.svg" fetchpriority="high">' : '',
      metadata,
    ].filter(Boolean).join('\n  '));
  if (!missing) return html;
  return html.replace('<div id="app"></div>', '<div id="app"><main id="main-content" class="empty-workspace shell"><h1>Page not found</h1><p>The address may have changed. Choose where to go next.</p><a class="button button-dark" href="/">Return to the homepage</a></main></div>');
}
