import { authenticatedUser, configured, ipHash, json, maybeNotify, readJson, rpc, sameOrigin } from './_shared.js';

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const phonePattern = /^\+?[0-9 ()-]{8,20}$/;

export default async function handler(req, res) {
  if (req.method !== 'POST') return json(res, 405, { error: 'Method not allowed.' });
  if (!sameOrigin(req)) return json(res, 403, { error: 'Request origin is not allowed.' });
  if (!configured()) return json(res, 503, { error: 'Enquiries are temporarily unavailable. Please contact our team by email.' });
  try {
    const body = await readJson(req);
    if (body.website) return json(res, 200, { reference: 'received' });
    if (!body.consent || !body.full_name || !emailPattern.test(body.email || '') || !phonePattern.test(body.phone || '') || !body.state || !body.district || !body.resource || !body.interest) return json(res, 400, { error: 'Please complete the required fields and confirm your consent.' });
    const safe = Object.fromEntries(['full_name','phone','email','applicant_type','country','state','district','village','location','resource','ownership','area','unit','land_use','land_records','other_project','interest','capacity','notes'].map(k => [k, String(body[k] || '').trim().slice(0, k === 'notes' ? 1800 : 240)]));
    const ownerId = await authenticatedUser(req);
    const reference = await rpc('submit_public_assessment', { p_payload: safe, p_ip_hash: ipHash(req), p_owner_id: ownerId });
    await maybeNotify('New carbon project assessment', `A new preliminary enquiry was received. Reference: ${reference}. Sign in to the authorized operations workspace to review it.`);
    return json(res, 201, { reference });
  } catch (error) {
    console.error('Assessment submission failed:', error.message);
    const throttled = /too many requests/i.test(error.message);
    return json(res, throttled ? 429 : 500, { error: throttled ? error.message : 'We could not save your enquiry. Please try again or contact our team.' });
  }
}
