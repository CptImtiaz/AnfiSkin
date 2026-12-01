// POST /api/orders — place a cash-on-delivery order. Guests welcome; signing in with Google
// (optional) attaches the customer's verified email to the order.
// The order is validated and priced here, then added as a row to the Google Sheet.
import { buildOrder, orderId, ValidationError } from '../server/orders.js';
import { callSheet, googleUser, json, readJson } from '../server/http.js';

export async function POST(request) {
  if (!process.env.ORDERS_SHEET_URL) {
    return json({ error: 'Ordering is not set up yet. Please try again soon.' }, 503);
  }
  const user = await googleUser(request); // null for guests (or an expired sign-in)

  let body;
  try {
    body = await readJson(request);
  } catch {
    return json({ error: 'Invalid request.' }, 400);
  }
  if (body.website) return json({ error: 'Invalid request.' }, 400); // honeypot

  let order;
  try {
    order = buildOrder(body);
  } catch (e) {
    if (e instanceof ValidationError) return json({ error: e.message, fields: e.fields }, 422);
    throw e;
  }

  const row = { ...order, id: orderId(), email: user?.email || '', created_at: new Date().toISOString() };
  try {
    const sent = await callSheet('order', { order: row });
    if (!sent.ok) {
      console.error('sheet append failed', sent.reason);
      return json({ error: 'We could not save your order. Please try again.' }, 502);
    }
  } catch (e) {
    console.error('sheet append failed', e);
    return json({ error: 'We could not save your order. Please try again.' }, 502);
  }
  return json({ order: row }, 201);
}
