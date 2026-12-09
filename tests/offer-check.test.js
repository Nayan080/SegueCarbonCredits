import assert from 'node:assert/strict';
import test from 'node:test';
import { evaluateOffer, offerProjectKey, registryLinks } from '../src/offer-check.js';

const today=new Date('2026-12-09T00:00:00Z');
const market={project:{key:'VCS-1',country:'India',category:'Test category'},lookupStatus:'live',rate:80,
  bands:[{category:'Test category',usd:{median:10}}]};
const codes = (input,data) => Object.fromEntries(evaluateOffer(input,data,today).flags.map(flag=>[flag.code,flag.level]));

test('missing IDs, mismatches and private CCC offers are high risk',()=>{
  assert.equal(codes({registry:'UNKNOWN',project:'VCS-1'},market).missingId,'red');
  assert.equal(codes({registry:'VCS',project:''}).missingId,'red');
  assert.equal(codes({registry:'GS',project:'VCS-1'},market).registryMismatch,'red');
  assert.equal(codes({registry:'CCTS',project:'CCC reference',channel:'private'}).privateCCC,'red');
  assert.equal(codes({registry:'CCTS',project:'CCC reference',channel:'approved'}).checkCCC,'amber');
});

test('checks invoice, share, commissioning and additionality for asset owners',()=>{
  const input={mode:'owner',registry:'VCS',project:'1',upfront:'yes',invoice:'no',share:31,
    coverage:'no',commissioned:'2026-12-08',prior:'no',asset:'rooftop-solar'};
  assert.deepEqual(codes(input,market),{registryMatch:'green',upfrontFee:'red',highShare:'amber',priorConsideration:'amber',additionality:'amber'});
  assert.deepEqual(codes({...input,invoice:'yes',coverage:'yes',prior:'yes',asset:'cbg'},market),{registryMatch:'green'});
});

test('checks buyer vintage and significant price deviations using comparable markets only',()=>{
  const input={mode:'buyer',registry:'VCS',project:'VCS-1',vintage:2020,currency:'USD',price:14.01};
  assert.deepEqual(codes(input,market),{registryMatch:'green',olderVintage:'amber',highQuote:'amber'});
  assert.equal(codes({...input,currency:'INR',price:300},market).lowQuote,'amber');
  assert.equal(codes({...input,currency:'INR',price:300},{...market,rate:null}).noBenchmark,'amber');
  assert.equal(codes(input,{...market,project:{...market.project,country:'Kenya'}}).noBenchmark,'amber');
  assert.equal(codes(input,{...market,lookupStatus:'snapshot'}).snapshotMatch,'amber');
});

test('constructs only valid exact lookup keys and always includes official ledgers',()=>{
  assert.equal(offerProjectKey('VCS',' vcs 1 '),'VCS-1');
  assert.equal(offerProjectKey('GS','45'),'GS-45');
  assert.equal(offerProjectKey('VCS','A project name'),null);
  assert.equal(registryLinks('VCS','1')[0][1],'https://registry.verra.org/app/projectDetail/VCS/1');
  assert.equal(new URL(registryLinks('GS','A & B')[0][1]).searchParams.get('q'),'A & B');
  assert.ok(registryLinks('UNKNOWN','').some(([,url])=>url==='https://indiancarbonmarket.gov.in/'));
});
