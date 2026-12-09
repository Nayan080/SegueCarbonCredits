import assert from 'node:assert/strict';
import test from 'node:test';
import { chooseMarketData, marketSummary, normalizeProject, referenceExchangeRate } from '../src/carbonmark.js';
import handler from '../api/carbonmark.js';
import { projectState } from '../src/india-states.js';
import { hasPage, pagePaths } from '../src/page-meta.js';
import { stateStructuredData } from '../src/market-tools.js';

const source = {key:'VCS-1',name:'Test fixture',registry:'VCS',country:'India',state:'Orissa',
  methodologies:[{id:'TEST',category:'Energy'}],url:'https://registry.verra.org/app/projectDetail/VCS/1',
  hasSupply:true,price:'10',stats:{totalSupply:'75'}};

test('normalizes source fields without manufacturing prices, supply or official URLs',()=>{
  const record=normalizeProject(source);
  assert.equal(record.state,'Odisha');
  assert.equal(record.category,'Energy');
  assert.equal(record.priceUSD,10);
  assert.equal(record.supply,75);
  assert.deepEqual(record.methodologies,['TEST']);
  const inactive=normalizeProject({...source,hasSupply:false,stats:{},url:'https://registry.verra.org.example.com/'});
  assert.equal(inactive.priceUSD,null);
  assert.equal(inactive.supply,null);
  assert.equal(inactive.url,null);
  assert.equal(normalizeProject({...source,price:''}).priceUSD,null);
  assert.equal(normalizeProject({...source,key:''}),null);
});

test('does not assign multi-state and unspecific NCR descriptions',()=>{
  assert.equal(projectState({name:'Punjab and Haryana test project'}),null);
  assert.equal(projectState({name:'Delhi NCR test project'}),null);
  assert.equal(projectState({state:'Uttar Pradesh',name:'Delhi NCR test project'}),'Uttar Pradesh');
});

test('only positive active voluntary records contribute to bands and listings',()=>{
  const projects=[
    source,{...source,key:'VCS-2',price:30},{...source,key:'VCS-3',price:0},
    {...source,key:'VCS-4',hasSupply:false,price:90},{...source,key:'UCR-1',registry:'UCR',price:99},
  ].map(normalizeProject);
  const summary=marketSummary(projects,80,'energy','2026-01-01',false);
  assert.deepEqual(summary.bands,[{category:'Energy',count:2,usd:{min:10,median:20,max:30},inr:{min:800,median:1600,max:2400}}]);
  assert.deepEqual(summary.topListings.map(row=>row.key),['VCS-2','VCS-1']);
  assert.equal(marketSummary(projects,null,'',null).bands[0].inr,null);
  assert.deepEqual(marketSummary(projects,null,'Other',null).bands,[]);
});

test('empty or failed live results retain the source date of the last available snapshot',()=>{
  const snapshot={projects:[normalizeProject(source)],lastSyncedAt:'2026-01-01'};
  assert.deepEqual(chooseMarketData(null,snapshot),{projects:snapshot.projects,fetchedAt:snapshot.lastSyncedAt,isFallback:true});
  assert.equal(chooseMarketData({projects:[]},snapshot).fetchedAt,'2026-01-01');
  assert.equal(chooseMarketData({projects:snapshot.projects,fetchedAt:'2026-02-01'},snapshot).isFallback,false);
});

test('serves both currencies by default and respects a configured exchange rate',async context=>{
  const previous=process.env.USD_TO_INR;
  context.after(()=>{
    if(previous===undefined)delete process.env.USD_TO_INR;
    else process.env.USD_TO_INR=previous;
  });
  context.mock.method(globalThis,'fetch',async url=>new Response(JSON.stringify(url.includes('/categories')
    ? [{id:'Energy'}] : {items:[source],itemsCount:1})));
  async function getSummary() {
    let status,data;
    const response={
      writeHead(code){status=code;return this;},
      end(content){data=JSON.parse(content);},
    };
    await handler({method:'GET',url:'/api/carbonmark'},response);
    assert.equal(status,200);
    return data;
  }
  delete process.env.USD_TO_INR;
  const base=await getSummary();
  assert.equal(base.source,'Carbonmark');
  assert.equal(base.rate,84.5);
  assert.equal(base.bands[0].inr.median,845);
  assert.equal(base.topListings[0].priceINR,845);
  assert.equal(referenceExchangeRate('invalid'),84.5);
  assert.equal(referenceExchangeRate('0'),84.5);
  process.env.USD_TO_INR='87.25';
  const configured=await getSummary();
  assert.equal(configured.rate,87.25);
  assert.equal(configured.bands[0].inr.median,872.5);
});

test('state routes and structured data cover the 36 recognized states and territories',()=>{
  assert.equal(pagePaths.filter(path=>path.startsWith('/locations/')).length,36);
  assert.equal(hasPage('/locations/unknown'),false);
  const data=stateStructuredData('uttar-pradesh','https://example.org');
  assert.deepEqual(data['@graph'].map(item=>item['@type']),['Dataset','FAQPage']);
  assert.equal(data['@graph'][0].spatialCoverage.name,'Uttar Pradesh');
  assert.equal(data['@graph'][0].distribution.contentUrl,'https://example.org/data/india-state-carbon-stats.json');
});
