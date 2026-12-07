import { createHash } from 'node:crypto';

export function json(res, status, body) {
  res.status(status).setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.end(JSON.stringify(body));
}

export async function readJson(req) {
  let raw = '';
  for await (const chunk of req) {
    raw += chunk;
    if (raw.length > 24_000) throw new RequestError(413,'The enquiry is too large. Shorten your message and try again.');
  }
  try {
    const data=JSON.parse(raw||'{}');
    if (!data || Array.isArray(data) || typeof data!=='object') throw new Error();
    return data;
  } catch { throw new RequestError(400,'The enquiry could not be read. Check the form and try again.'); }
}

export class RequestError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export function configured() {
  return process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY && process.env.RATE_LIMIT_SALT;
}

export async function rpc(name, args) {
  const response = await fetch(`${process.env.SUPABASE_URL}/rest/v1/rpc/${name}`, {
    method: 'POST',
    headers: {
      apikey: process.env.SUPABASE_SERVICE_ROLE_KEY,
      Authorization: `Bearer ${process.env.SUPABASE_SERVICE_ROLE_KEY}`,
      'content-type': 'application/json',
    },
    body: JSON.stringify(args),
  });
  const result = await response.json();
  if (!response.ok) throw new Error(response.status === 429 ? 'Too many requests. Please try again later.' : 'We could not save your enquiry. Please try again.');
  return result;
}

export async function authenticatedUser(req) {
  const authorization = req.headers.authorization || '';
  if (!authorization) return null;
  if (!authorization.startsWith('Bearer ') || !authorization.slice(7).trim()) throw new RequestError(401,'Sign in again to save this enquiry to your account.');
  if (!process.env.SUPABASE_ANON_KEY) throw new RequestError(503,'Account-linked enquiries are temporarily unavailable.');
  const response = await fetch(`${process.env.SUPABASE_URL}/auth/v1/user`, {
    headers: { apikey: process.env.SUPABASE_ANON_KEY, Authorization: authorization },
  });
  if (response.status === 401 || response.status === 403) throw new RequestError(401,'Sign in again to save this enquiry to your account.');
  if (!response.ok) throw new RequestError(503,'We could not confirm your account. Please try again.');
  const user = await response.json();
  if (typeof user.id !== 'string' || !user.id) throw new RequestError(401,'Sign in again to save this enquiry to your account.');
  return user.id;
}

export async function maybeNotify(subject, text) {
  if (!process.env.RESEND_API_KEY || !process.env.NOTIFICATION_EMAIL || !process.env.RESEND_FROM_EMAIL) return;
  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST', signal: AbortSignal.timeout(5000),
      headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'content-type': 'application/json' },
      body: JSON.stringify({
        from: process.env.RESEND_FROM_EMAIL,
        to: [process.env.NOTIFICATION_EMAIL], subject, text,
      }),
    });
    if (!response.ok) console.error('Notification provider returned an error:', response.status);
  } catch (error) {
    // Persistence succeeded; a notification outage must not make the user retry an accepted form.
    console.error('Notification delivery failed:', error.message);
  }
}

export async function submitRpc(req, res, { rpcName, kind, limit, payload, ownerId }) {
  try {
    const reference=await rpc(rpcName,{p_payload:payload,p_ip_hash:ipHash(req),p_owner_id:ownerId});
    await maybeNotify(`New SegueCarbonCredits ${kind}`,`A new ${kind} was received. Reference: ${reference}. Sign in to the authorized operations workspace to review it.`);
    return json(res,201,{received:true,reference});
  } catch(error) {
    console.error(`${kind} submission failed:`,error.message);
    const throttled=/too many requests/i.test(error.message);
    return json(res,throttled?429:500,{error:throttled?error.message:`We could not save your ${kind}. Please try again or contact our team.`});
  }
}

export function ipHash(req) {
  const forwarded = (req.headers['x-forwarded-for'] || '').split(',').map(x => x.trim()).filter(Boolean);
  const ip = req.headers['x-real-ip'] || forwarded.at(-1) || 'unknown';
  const salt = process.env.RATE_LIMIT_SALT;
  if (!salt) throw new Error('RATE_LIMIT_SALT is not configured.');
  return createHash('sha256').update(`${salt}:${ip}`).digest('hex');
}

export function sameOrigin(req) {
  const origin = req.headers.origin;
  if (!origin) return true;
  const host = req.headers['x-forwarded-host'] || req.headers.host;
  try { return new URL(origin).host === host; } catch { return false; }
}
