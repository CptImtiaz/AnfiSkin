// POST /api/orders  — place a cash-on-delivery order (signed-in customers only)
// GET  /api/orders  — the signed-in customer's own orders
import { buildOrder, orderId, ValidationError } from '../server/orders.js';
import { currentUser, db, json, notConfigured, readJson } from '../server/http.js';

export async function POST(request) {
  const client = db();
  if (!client) return notConfigured();
  const user = await currentUser(request, client);
  if (!user) return json({ error: 'Please sign in to place your order.' }, 401);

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

  for (let attempt = 0; attempt < 3; attempt++) {
    const row = { ...order, id: orderId(), user_id: user.id, email: user.email };
    const { error } = await client.from('orders').insert(row);
    if (!error) return json({ order: row }, 201);
    if (error.code !== '23505') {
      console.error('order insert failed', error);
      return json({ error: 'We could not save your order. Please try again.' }, 500);
    }
  }
  return json({ error: 'We could not save your order. Please try again.' }, 500);
}

export async function GET(request) {
  const client = db();
  if (!client) return notConfigured();
  const user = await currentUser(request, client);
  if (!user) return json({ error: 'Please sign in.' }, 401);
  const { data, error } = await client
    .from('orders')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })
    .limit(50);
  if (error) return json({ error: 'Could not load your orders.' }, 500);
  return json({ orders: data });
}
