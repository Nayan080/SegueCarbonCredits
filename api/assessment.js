import { authenticatedUser, configured, ipHash, json, maybeNotify, readJson, RequestError, rpc, sameOrigin } from './_shared.js';

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const phonePattern = /^\+?[0-9 ()-]{8,20}$/;

export default async function handler(req, res) {
  if (req.method !== 'POST') return json(res, 405, { error: 'Method not allowed.' });
  if (!sameOrigin(req)) return json(res, 403, { error: 'Request origin is not allowed.' });
  if (!configured()) return json(res, 503, { error: 'Online assessments are temporarily unavailable. Your enquiry was not saved. Please try again later.' });
  try {
    const body = await readJson(req);
    if (body.website) return json(res, 200, { reference: 'received' });
    const safe = Object.fromEntries(['full_name','phone','email','applicant_type','country','state','district','village','location','resource','ownership','area','unit','land_use','land_records','other_project','vegetation','proposed_activity','duration','interest','capacity','notes']
      .map(key=>[key,typeof body[key]==='string'?body[key].trim().slice(0,key==='notes'?1800:240):'']));
    if (safe.country && safe.country!=='India') return json(res,400,{error:'This assessment is for resources in India.'});
    safe.country='India';
    const required=['full_name','state','district','resource','interest'];
    if (body.consent!==true || required.some(key=>!safe[key]) || !emailPattern.test(safe.email) || !phonePattern.test(safe.phone)) {
      return json(res,400,{error:'Complete the required fields and confirm your consent.'});
    }
    const ownerId = await authenticatedUser(req);
    const reference = await rpc('submit_public_assessment', { p_payload: safe, p_ip_hash: ipHash(req), p_owner_id: ownerId });
    await maybeNotify('New carbon project assessment', `A new preliminary enquiry was received. Reference: ${reference}. Sign in to the authorized operations workspace to review it.`);
    return json(res, 201, { reference });
  } catch (error) {
    if (error instanceof RequestError) return json(res,error.status,{error:error.message});
    console.error('Assessment submission failed:', error.message);
    const throttled = /too many requests/i.test(error.message);
    return json(res, throttled ? 429 : 500, { error: throttled ? error.message : 'We could not save your enquiry. Please try again or contact our team.' });
  }
}
