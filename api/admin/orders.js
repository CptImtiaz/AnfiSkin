// GET   /api/admin/orders           — all orders (newest first), for emails in ADMIN_EMAILS
// PATCH /api/admin/orders {id,status} — update an order's status
import { isStatus } from '../../server/orders.js';
import { currentUser, db, isAdmin, json, notConfigured, readJson } from '../../server/http.js';

async function guard(request) {
  const client = db();
  if (!client) return { res: notConfigured() };
  const user = await currentUser(request, client);
  if (!user) return { res: json({ error: 'Please sign in.' }, 401) };
  if (!isAdmin(user)) return { res: json({ error: 'This account is not a store admin.' }, 403) };
  return { client };
}

export async function GET(request) {
  const { client, res } = await guard(request);
  if (res) return res;
  const status = new URL(request.url).searchParams.get('status');
  let q = client.from('orders').select('*').order('created_at', { ascending: false }).limit(200);
  if (status && isStatus(status)) q = q.eq('status', status);
  const { data, error } = await q;
  if (error) return json({ error: 'Could not load orders.' }, 500);
  return json({ orders: data });
}

export async function PATCH(request) {
  const { client, res } = await guard(request);
  if (res) return res;
  let body;
  try {
    body = await readJson(request);
  } catch {
    return json({ error: 'Invalid request.' }, 400);
  }
  if (typeof body.id !== 'string' || !isStatus(body.status)) return json({ error: 'Invalid order or status.' }, 400);
  const { data, error } = await client
    .from('orders')
    .update({ status: body.status, updated_at: new Date().toISOString() })
    .eq('id', body.id)
    .select()
    .single();
  if (error) return json({ error: 'Could not update the order.' }, 500);
  return json({ order: data });
}
