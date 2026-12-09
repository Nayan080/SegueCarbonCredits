import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile } from 'node:fs/promises';
import { hasPage,pagePath } from '../src/page-meta.js';
import { siteHeader } from '../src/site-layout.js';
import { renderPageHtml } from '../scripts/page-html.mjs';

const allRoutes=['/opportunities','/locations','/process','/verify-offer','/calculators','/widgets','/buyers','/learn','/guides','/about','/contact'];
const navLinks = markup => [...markup.matchAll(/href="([^"]+)"/g)].map(([,href])=>href);

function headerLinks(header) {
  const [desktop,mobile]=[...header.matchAll(/<nav\b[^>]*>([\s\S]*?)<\/nav>/g)].map(([,markup])=>navLinks(markup));
  return {desktop,mobile};
}

test('normalizes root and route variations for navigation and page matching',()=>{
  const cases=[
    ['/','/'],['/index.html?q=a#top','/'],['/index.html/','/'],
    ['/for-buyers.html/?source=news#enquiry','/buyers'],['/buyers/index.html','/buyers'],
    ['/verify-offer.html?mode=buyer#report','/verify-offer'],['/calculators/#asset','/calculators'],
    ['/assessment///?asset=cbg','/assessment'],['/locations/uttar-pradesh/index.html#faq','/locations/uttar-pradesh'],
  ];
  for(const [input,expected] of cases) {
    assert.equal(pagePath(input),expected,input);
    assert.equal(hasPage(input),true,input);
  }
});

test('hides only the exact current link from both navigation variants',()=>{
  for(const path of ['/',...allRoutes,'/for-buyers.html','/verify-offer/?from=home#report']) {
    const omitted=pagePath(path);
    const expected=allRoutes.filter(href=>href!==omitted);
    const {desktop,mobile}=headerLinks(siteHeader(path));
    assert.deepEqual(desktop,expected,path);
    assert.deepEqual(mobile,expected,path);
  }
});

test('keeps all dropdown triggers that still have routes and highlights the current group',()=>{
  const header=siteHeader('/verify-offer');
  assert.equal([...header.matchAll(/class="nav-trigger"/g)].length,3);
  assert.equal([...header.matchAll(/class="nav-accordion"/g)].length,3);
  assert.match(header,/class="nav-group" data-nav-current>\s*<button id="nav-trigger-tools"/);
});

test('excludes the assessment CTA only on its own page and keeps the homepage logo',()=>{
  for(const path of ['/','/assessment','/assessment.html/#step','/assessment/index.html?asset=cbg','/calculators','/verify-offer']) {
    const header=siteHeader(path);
    assert.match(header,/<header[^>]*><a href="\/" data-link class="brand"/);
    assert.equal(header.includes('class="button button-dark button-small nav-assessment"'),pagePath(path)!=='/assessment');
  }
});

test('state detail keeps a visible parent directory link in both menus',()=>{
  for(const path of ['/locations/uttar-pradesh','/locations/uttar-pradesh/index.html']) {
    const header=siteHeader(path);
    assert.deepEqual(headerLinks(header),{desktop:allRoutes,mobile:allRoutes});
    assert.equal([...header.matchAll(/href="\/locations"[^>]* aria-current="location"/g)].length,2);
  }
});

test('prerender filters the same navigation on the offer and directory pages',async()=>{
  const template=await readFile(new URL('../index.html',import.meta.url),'utf8');
  for(const [variant,path] of [['/verify-offer/index.html','/verify-offer'],['/locations.html','/locations']]) {
    const rendered=renderPageHtml(template,variant,'https://example.com');
    const expected=allRoutes.filter(href=>href!==path);
    assert.deepEqual(headerLinks(rendered),{desktop:expected,mobile:expected});
    assert.ok(rendered.includes(`href="https://example.com${path}"`));
  }
});
