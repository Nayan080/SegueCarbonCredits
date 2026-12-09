import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile } from 'node:fs/promises';
import { estimateAsset,estimateCompany,estimateEvent,estimateShipment,offsetBudget,gridFactor } from '../src/estimators.js';
import { embedRoute,embedURL,readEmbedSettings } from '../src/embed-settings.js';
import { registryCSV,registryJSON } from '../src/registry-exports.js';
import { robotsFile,siteOrigin,sitemap } from '../scripts/site-index.mjs';
import { renderPageHtml } from '../scripts/page-html.mjs';

test('asset net impact uses editable assumptions and flags prior consideration and additionality',()=>{
  const data={activity:1500,project:400,spread:25,stage:'planned',asset:'cbg'};
  assert.deepEqual(estimateAsset(data),{low:825,high:1375,review:false});
  assert.equal(estimateAsset({...data,stage:'operating'}).review,true);
  assert.equal(estimateAsset({...data,asset:'rooftop-solar'}).review,true);
  assert.equal(estimateAsset({...data,project:1600}).high,0);
  assert.equal(estimateAsset({...data,spread:-1}),null);
  assert.equal(estimateAsset({...data,spread:101}),null);
});

test('company combines the CEA 0.71 grid factor with IPCC stationary fuel factors',()=>{
  assert.equal(gridFactor,0.71);
  const data={electricity:100,diesel:100,coal:100,png:100};
  const result=estimateCompany(data);
  assert.equal(result.scope2,71);
  assert.ok(Math.abs(result.scope1-22.48)<1e-9);
  assert.ok(Math.abs(result.total-93.48)<1e-9);
  assert.deepEqual(estimateCompany({electricity:0,diesel:0,coal:0,png:0}),{scope1:0,scope2:0,total:0});
  assert.equal(estimateCompany({...data,electricity:-1}),null);
});

test('event travel is per return trip and venue emissions scale by day',()=>{
  const data={attendees:100,days:2,flightShare:25,flightDistance:1000,surfaceDistance:200,venue:'meeting'};
  assert.equal(estimateEvent(data).total,5.35);
  assert.equal(estimateEvent({...data,days:0}).total,0);
  assert.equal(estimateEvent({...data,attendees:0}).total,0);
  assert.equal(estimateEvent({...data,flightShare:-1}),null);
  assert.equal(estimateEvent({...data,flightShare:101}),null);
  assert.equal(estimateEvent({...data,venue:'constructor'}),null);
});

test('freight uses tonne-kilometres and the selected mode',()=>{
  const data={mode:'road',weight:10,distance:200};
  assert.equal(estimateShipment(data).total,0.2);
  assert.equal(estimateShipment({...data,mode:'rail'}).total,0.06);
  assert.equal(estimateShipment({...data,mode:'sea'}).total,0.032);
  assert.equal(estimateShipment({...data,mode:'air'}).total,1.2);
  assert.equal(estimateShipment({...data,weight:0}).total,0);
  assert.equal(estimateShipment({...data,distance:-1}),null);
  assert.equal(estimateShipment({...data,mode:'toString'}),null);
});

test('voluntary budgets use the supplied price and dual-currency reference rate',()=>{
  assert.deepEqual(offsetBudget(2,4,{usd:10,rate:84.5}),{usd:[20,40],inr:[1690,3380]});
  assert.equal(offsetBudget(2,4,{usd:null,rate:84.5}),null);
});

test('embedded views accept only supported query settings and exact routes',()=>{
  assert.deepEqual(readEmbedSettings('?lang=en&theme=dark'),{lang:'en',theme:'dark'});
  assert.deepEqual(readEmbedSettings('?lang=%3Cscript%3E&theme=red&other=1'),{lang:'hi',theme:'light'});
  assert.equal(embedRoute('/embed/benchmarks/index.html'),'benchmarks');
  assert.equal(embedRoute('/embed/calculator/'),'calculator');
  assert.equal(embedRoute('/embed/calculator/private'),null);
  assert.equal(embedURL('https://example.com/preview','calculator',{lang:'en',theme:'dark',next:'/admin'}),
    'https://example.com/embed/calculator?lang=en&theme=dark');
});

test('registry export formats include source and licence and escape unsafe CSV cells',()=>{
  const data={metadata:{lastSyncedAt:'2026-01-01',sources:['Carbonmark'],license:'CC BY 4.0'},states:[
    {stateSlug:'unit-test',stateName:'Name, with "quotes"',projectCount:0,totalSupplyOrIssued:null,supplyRecords:0},
    {stateSlug:'escaped',stateName:'=1+1',projectCount:0},
  ]};
  const csv=registryCSV(data);
  assert.ok(csv.startsWith('\uFEFFstateSlug,stateName,projectCount'));
  assert.match(csv,/unit-test,"Name, with ""quotes""",0,,,,0,,2026-01-01,"\[""Carbonmark""\]",CC BY 4\.0\r\n/);
  assert.match(csv,/escaped,'=1\+1,0/);
  assert.deepEqual(JSON.parse(registryJSON(data)),data);
  assert.equal(JSON.parse(registryJSON()).states.length,36);
});

test('sitemap includes all states and public hubs while excluding private and embedded routes',()=>{
  const site=siteOrigin({SITE_URL:'https://example.com'});
  const xml=sitemap(site);
  assert.equal((xml.match(/<loc>https:\/\/example\.com\/locations\//g)??[]).length,36);
  for(const name of ['calculators','verify-offer','widgets','guides'])assert.ok(xml.includes('https://example.com/'+name+'</loc>'));
  for(const name of ['developers','partners','ledger','embed','login','dashboard','admin'])assert.ok(!xml.includes('https://example.com/'+name));
  assert.equal(robotsFile('User-agent: *\n',site),'User-agent: *\n\nSitemap: https://example.com/sitemap.xml\n');
  assert.equal(siteOrigin({VERCEL_PROJECT_PRODUCTION_URL:'example.com'}),'https://example.com');
});

test('new public page HTML includes matching structured data and widget documents are independent',async()=>{
  const template=await readFile(new URL('../index.html',import.meta.url),'utf8');
  for(const [path,type] of [['/calculators','SoftwareApplication'],['/locations','Dataset'],['/guides','FAQPage'],['/verify-offer','FAQPage']]) {
    const page=renderPageHtml(template,path,'https://example.com');
    const markup=page.match(/data-page-structured>(.*?)<\/script>/)?.[1];
    assert.equal(JSON.parse(markup)['@type'],type);
    assert.match(page,/<main[^>]*><|<main[^>]*>[\s\S]+?<h1>/);
  }
  const widget=renderPageHtml(template,'/embed/calculator','https://example.com');
  assert.match(widget,/name="robots" content="noindex"/);
  assert.match(widget,/\/src\/embed\.js/);
  assert.doesNotMatch(widget,/\/src\/client\.js/);
});
