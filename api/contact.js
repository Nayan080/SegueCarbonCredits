import { authenticatedUser, configured, ipHash, json, maybeNotify, readJson, rpc, sameOrigin } from './_shared.js';

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export default async function handler(req, res) {
  if (req.method !== 'POST') return json(res, 405, { error: 'Method not allowed.' });
  if (!sameOrigin(req)) return json(res, 403, { error: 'Request origin is not allowed.' });
  if (!configured()) return json(res, 503, { error: 'Messages are temporarily unavailable. Please email our team directly.' });
  try {
    const body = await readJson(req);
    if (body.website) return json(res, 200, { received: true });
    if (!body.consent || !String(body.name || '').trim() || !emailPattern.test(body.email || '') || !String(body.message || '').trim()) return json(res, 400, { error: 'Please complete the required fields and confirm consent.' });
    const safe = { name: String(body.name).trim().slice(0, 180), email: String(body.email).trim().slice(0, 240), topic: String(body.topic || 'General question').slice(0, 100), message: String(body.message).trim().slice(0, 2500) };
    const ownerId = await authenticatedUser(req);
    const reference = await rpc('submit_public_contact', { p_payload: safe, p_ip_hash: ipHash(req), p_owner_id: ownerId });
    await maybeNotify('New SegueCarbonCredits contact enquiry', `A new contact enquiry (${reference}) is available in the authorized operations workspace.`);
    return json(res, 201, { received: true, reference });
  } catch (error) {
    console.error('Contact submission failed:', error.message);
    const throttled = /too many requests/i.test(error.message);
    return json(res, throttled ? 429 : 500, { error: throttled ? error.message : 'We could not save your message. Please try again or contact our team.' });
  }
}
