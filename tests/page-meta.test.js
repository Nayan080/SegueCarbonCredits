import { readFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
import test from 'node:test';
import { renderPageHtml } from '../scripts/page-html.mjs';
import { hasPage } from '../src/page-meta.js';

const template = await readFile(new URL('../index.html',import.meta.url),'utf8');

function assertInOrder(markup, selectors) {
  let offset = 0;
  for (const selector of selectors) {
    const match = markup.indexOf(selector,offset);
    assert.ok(match !== -1, 'Expected next item: '+selector);
    offset = match+selector.length;
  }
}

test('public pages use matching page titles, Open Graph and canonical URLs', () => {
  const html = renderPageHtml(template,'/measurement/','https://carbon.test');
  assert.match(html,/<title>How carbon is measured · SegueCarbonCredits<\/title>/);
  assert.match(html,/<meta property="og:title" content="How carbon is measured · SegueCarbonCredits"/);
  assert.match(html,/<link rel="canonical" href="https:\/\/carbon.test\/measurement">/);
  assert.match(html,/<meta property="og:image" content="https:\/\/carbon.test\/public\/kerala-fields.webp">/);
});

test('private routes and missing pages are excluded from search indexing', () => {
  const site = 'https://carbon.test';
  assert.equal(hasPage('/constructor'),false);
  assert.match(renderPageHtml(template,'/admin',site),/name="robots" content="noindex"/);
  const missing = renderPageHtml(template,'/missing',site,true);
  assert.match(missing,/<h1>Page not found<\/h1>/);
  assert.match(missing,/name="robots" content="noindex"/);
  assert.doesNotMatch(missing,/rel="canonical"/);
  assert.doesNotMatch(renderPageHtml(template,'/'),/rel="canonical"|example/);
});

test('the initial homepage HTML includes localized content and crawlable links', () => {
  const html = renderPageHtml(template,'/','https://carbon.test',false,'.exp-hero{display:grid}');
  assert.match(html,/<html lang="hi" dir="ltr">/);
  assert.match(html,/<div id="app" data-prerendered-home="hi">/);
  const main = html.match(/<main id="main-content"[^>]*>([\s\S]+?)<\/main>/)?.[1];
  assert.ok(main);
  assert.equal((main.match(/<h1>/g) ?? []).length,1);
  assert.match(main,/<h1>[^<]*[\u0900-\u097f]/);
  assert.match(main,/<h2>[^<]*[\u0900-\u097f]/);
  assert.match(main,/<a [^>]*href="\/opportunities"/);
  assert.match(main,/<source type="image\/avif" srcset="[^"]+"/);
  assert.match(main,/<img [^>]*srcset="[^"]+"[^>]*fetchpriority="high"/);
  assertInOrder(html, ['class="exp-hero"','home-audience-grid','class="home-facts"','class="home-market-band"',
    'data-market-ticker','id="landing-calculator"','class="home-assets"','class="audit-trust"','class="shell market-verifier-cta"','class="footer"']);
  assert.match(main,/data-market-currency="INR" aria-pressed="true"/);
  assert.match(main,/data-calculator-preset="cbg" aria-pressed="true"/);
  assert.match(main,/id="net-value">₹69,50,000/);
  assert.match(html,/SegueIT का एक जलवायु प्रौद्योगिकी उत्पाद/);
  assert.match(html,/<link rel="preload" as="image" type="image\/avif"/);
  assert.match(html,/<style>\.exp-hero\{display:grid\}<\/style>/);
  assert.doesNotMatch(html,/<link rel="stylesheet" href="\/src\/site\.css"/);
  assert.match(html,/fonts\.googleapis\.com\/css2\?family=Noto\+Sans\+Devanagari.*family=Noto\+Serif\+Devanagari.*display=swap/);
  assert.match(renderPageHtml(template,'/about'),/<link rel="stylesheet" href="\/src\/site\.css"/);
});

test('registry filters lead into the results and data downloads before the opportunity map', () => {
  const html = renderPageHtml(template,'/locations');
  assertInOrder(html, ['id="registry-filter"','data-state-results','class="registry-downloads"','id="india-explorer"']);
});
