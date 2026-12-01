// POST /api/welcome — called after "Sign in with Google". Records the customer in the
// sheet's Customers tab and sends a one-time "Welcome to AnfiSkin" email from the shop's Gmail.
import { callSheet, googleUser, json } from '../server/http.js';

export async function POST(request) {
  const user = await googleUser(request);
  if (!user) return json({ error: 'Not signed in.' }, 401);
  if (!process.env.ORDERS_SHEET_URL) return json({ ok: false, sent: false, reason: 'not-configured' });
  try {
    const r = await callSheet('welcome', { user: { email: user.email, name: user.name } });
    if (!r.ok) console.error('welcome failed', r.reason);
    return json({ ok: r.ok, sent: !!r.sent });
  } catch (e) {
    console.error('welcome failed', e);
    return json({ ok: false, sent: false }, 502);
  }
}
