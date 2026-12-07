import test from 'node:test';
import assert from 'node:assert/strict';
import assessment from '../api/assessment.js';
import contact from '../api/contact.js';
import { assessmentConsentVersion } from '../src/intake.js';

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

const application={
  full_name:'Test Grower',phone:'9876543210',email:'grower@example.invalid',country:'India',
  state:'Gujarat',district:'Kutch',resource:'Agricultural land',interest:'Agroforestry',
  vegetation:'Existing crops',proposed_activity:'Add native trees',duration:'10',consent:true,
};

async function withBackend(t, callback) {
  const values={SUPABASE_URL:'https://test.example.invalid',SUPABASE_SERVICE_ROLE_KEY:'testing-service',SUPABASE_ANON_KEY:'testing-public',RATE_LIMIT_SALT:'testing-only'};
  const saved=Object.fromEntries(Object.keys(values).map(key=>[key,process.env[key]]));
  Object.assign(process.env,values);
  try { await callback(); }
  finally {
    for(const [key,value] of Object.entries(saved)) {
      if(value===undefined)delete process.env[key];else process.env[key]=value;
    }
    t.mock.restoreAll();
  }
}

function post(body, headers={}) {
  return { method:'POST',headers,async *[Symbol.asyncIterator](){yield typeof body==='string'?body:JSON.stringify(body);} };
}

test('assessment preserves optional technical information in the stored enquiry', async t=>{
  await withBackend(t,async()=>{
    const mock=t.mock.method(globalThis,'fetch',async (url,request)=>{
      assert.match(url,/submit_public_assessment$/);
      const {p_payload,p_owner_id}=JSON.parse(request.body);
      assert.equal(p_owner_id,null);
      assert.equal(p_payload.vegetation,application.vegetation);
      assert.equal(p_payload.proposed_activity,application.proposed_activity);
      assert.equal(p_payload.duration,application.duration);
      return Response.json('SCC-TEST1234');
    });
    const response=fakeResponse();
    await assessment(post(application),response);
    assert.equal(response.code,201);
    assert.equal(JSON.parse(response.body).reference,'SCC-TEST1234');
    assert.equal(mock.mock.callCount(),1);
  });
});

test('an expired account token cannot silently create an anonymous assessment',async t=>{
  await withBackend(t,async()=>{
    const mock=t.mock.method(globalThis,'fetch',async url=>{
      assert.match(url,/\/auth\/v1\/user$/);
      return new Response(null,{status:401});
    });
    const response=fakeResponse();
    await assessment(post(application,{authorization:'Bearer expired-test-token'}),response);
    assert.equal(response.code,401);
    assert.match(JSON.parse(response.body).error,/Sign in again/);
    assert.equal(mock.mock.callCount(),1);
  });
});

test('grouped intake stores the attested inputs and computes screening on the server',async t=>{
  await withBackend(t,async()=>{
    const mock=t.mock.method(globalThis,'fetch',async (url,request)=>{
      assert.match(url,/submit_public_assessment$/);
      const {p_payload}=JSON.parse(request.body);
      assert.equal(p_payload.resource,'Grid-connected rooftop solar');
      assert.equal(p_payload.capacity,'50 kW');
      assert.equal(p_payload.telemetry_readiness,'energy');
      assert.equal(p_payload.applicant_type,'OEM / EPC Installer');
      assert.equal(p_payload.preliminary_fit,'review');
      assert.equal(p_payload.consent_notice_version,assessmentConsentVersion);
      return Response.json('SCC-TEST1234');
    });
    const body={...application,asset_type:'rooftop-solar',operational_status:'planned',capacity:'50 kW',telemetry_readiness:'energy',applicant_role:'installer',preliminary_fit:'priority'};
    const rejected=fakeResponse();
    await assessment(post({...body,consent:false}),rejected);
    assert.equal(rejected.code,400);
    const accepted=fakeResponse();
    await assessment(post(body),accepted);
    assert.equal(accepted.code,201);
    assert.equal(mock.mock.callCount(),1);
  });
});

test('malformed enquiry JSON gets a form error before database access',async t=>{
  await withBackend(t,async()=>{
    const mock=t.mock.method(globalThis,'fetch',async()=>{throw new Error('unexpected fetch');});
    const response=fakeResponse();
    await assessment(post('{'),response);
    assert.equal(response.code,400);
    assert.equal(mock.mock.callCount(),0);
  });
});
