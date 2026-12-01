// Shared helpers for the /api functions (Web-standard Request/Response).
import { createRemoteJWKSet, jwtVerify } from 'jose';

export const json = (data, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json', 'cache-control': 'no-store' },
  });

export async function readJson(request, limit = 20000) {
  const text = await request.text();
  if (text.length > limit) throw new Error('too large');
  return JSON.parse(text || '{}');
}

const clientId = () => process.env.GOOGLE_CLIENT_ID || process.env.VITE_GOOGLE_CLIENT_ID;

let jwks;
/**
 * Verifies a "Sign in with Google" ID token (signature, audience, issuer, expiry)
 * and returns { email, name, picture }, or null if it isn't valid.
 */
export async function googleUser(request) {
  const token = (request.headers.get('authorization') || '').replace(/^Bearer\s+/i, '');
  const aud = clientId();
  if (!token || !aud) return null;
  jwks ||= createRemoteJWKSet(new URL(process.env.GOOGLE_JWKS_URL || 'https://www.googleapis.com/oauth2/v3/certs'));
  try {
    const { payload } = await jwtVerify(token, jwks, {
      audience: aud,
      issuer: ['https://accounts.google.com', 'accounts.google.com'],
    });
    if (!payload.email || payload.email_verified === false) return null;
    return { email: payload.email, name: payload.name || '', picture: payload.picture || '' };
  } catch {
    return null;
  }
}

/**
 * Calls the Google Sheet's Apps Script web app (script in docs/apps-script.gs).
 * `action` is 'order' (append an order row) or 'welcome' (record a customer, email them once).
 */
export async function callSheet(action, payload) {
  const url = process.env.ORDERS_SHEET_URL;
  if (!url) return { ok: false, reason: 'not-configured' };
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'content-type': 'text/plain;charset=utf-8' }, // Apps Script reads the raw body
    body: JSON.stringify({ token: process.env.ORDERS_SHEET_TOKEN || '', action, ...payload }),
    redirect: 'follow',
  });
  const out = await res.json().catch(() => ({}));
  return { ok: res.ok && out.ok === true, reason: out.error, ...out };
}
