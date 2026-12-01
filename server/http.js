// Shared helpers for the /api functions (Web-standard Request/Response).
import { createClient } from '@supabase/supabase-js';

export const json = (data, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json', 'cache-control': 'no-store' },
  });

let admin;
/** Server-only client using the service-role key. Never exposed to the browser. */
export function db() {
  // Provided by the Vercel Supabase integration (or .env.local in development).
  const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.VITE_SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
  return (admin ||= createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } }));
}

/** Resolves the signed-in user from the request's bearer token, or null. */
export async function currentUser(request, client) {
  const token = (request.headers.get('authorization') || '').replace(/^Bearer\s+/i, '');
  if (!token) return null;
  const { data, error } = await client.auth.getUser(token);
  return error ? null : data.user;
}

export const isAdmin = (user) => {
  const list = (process.env.ADMIN_EMAILS || '').split(',').map((s) => s.trim().toLowerCase()).filter(Boolean);
  return !!user?.email && list.includes(user.email.toLowerCase());
};

export const notConfigured = () =>
  json({ error: 'Ordering is not set up yet: the store database is not connected.' }, 503);

export async function readJson(request, limit = 20000) {
  const text = await request.text();
  if (text.length > limit) throw new Error('too large');
  return JSON.parse(text || '{}');
}
