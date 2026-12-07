import { readFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
import test from 'node:test';
import { renderPageHtml } from '../scripts/page-html.mjs';
import { hasPage } from '../src/page-meta.js';

const template = await readFile(new URL('../index.html',import.meta.url),'utf8');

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
