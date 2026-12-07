import test from 'node:test';
import assert from 'node:assert/strict';
import assessment from '../api/assessment.js';
import contact from '../api/contact.js';

function fakeRequest(method, headers={}) { return { method, headers, async *[Symbol.asyncIterator]() {} }; }
function fakeResponse() { return { headers:{}, status(code){this.code=code;return this;}, setHeader(k,v){this.headers[k]=v;return this;}, end(body){this.body=body;} }; }

test('assessment rejects unsupported methods', async()=>{
  const res=fakeResponse(); await assessment(fakeRequest('GET'),res);
  assert.equal(res.code,405);assert.match(JSON.parse(res.body).error,/Method/);
});

test('assessment rejects cross-origin browser submissions', async()=>{
  const res=fakeResponse();await assessment(fakeRequest('POST',{origin:'https://evil.example',host:'app.example'}),res);
  assert.equal(res.code,403);
});

test('contact rejects unsupported methods', async()=>{
  const res=fakeResponse(); await contact(fakeRequest('GET'),res);
  assert.equal(res.code,405);
});

test('contact rejects cross-origin browser submissions', async()=>{
  const res=fakeResponse(); await contact(fakeRequest('POST',{origin:'https://evil.example',host:'app.example'}),res);
  assert.equal(res.code,403);
});
