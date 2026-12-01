// Order validation and pricing. Runs on the server so totals can't be tampered with.
import { byId, deliveryFee } from '../src/data.js';
import { DIVISIONS, normalizePhone, ORDER_STATUSES } from '../src/bd.js';

export class ValidationError extends Error {
  constructor(fields) {
    super('Please check the highlighted fields.');
    this.fields = fields;
  }
}

const str = (v, max) => (typeof v === 'string' ? v.trim().replace(/\s+/g, ' ').slice(0, max) : '');

/** Validates a checkout payload and returns a priced order row (without id/user). */
export function buildOrder(input) {
  const errors = {};
  const c = input?.customer || {};
  const customer = {
    name: str(c.name, 80),
    phone: normalizePhone(c.phone),
    division: str(c.division, 30),
    district: str(c.district, 30),
    area: str(c.area, 60),
    address: str(c.address, 300),
  };
  if (customer.name.length < 2) errors.name = 'Enter your full name.';
  if (!customer.phone) errors.phone = 'Enter a valid Bangladeshi mobile number, e.g. 01712345678.';
  if (!DIVISIONS[customer.division]) errors.division = 'Choose your division.';
  else if (!DIVISIONS[customer.division].includes(customer.district)) errors.district = 'Choose your district.';
  if (customer.area.length < 2) errors.area = 'Enter your area or thana.';
  if (customer.address.length < 5) errors.address = 'Enter your house, road and block.';

  const zone = input?.zone === 'inside' ? 'inside' : 'outside';
  if (zone === 'inside' && customer.district !== 'Dhaka') errors.zone = 'Inside-Dhaka delivery is only for Dhaka district.';

  const raw = Array.isArray(input?.items) ? input.items.slice(0, 20) : [];
  const items = [];
  for (const it of raw) {
    const p = byId(it?.id);
    const qty = Math.floor(Number(it?.qty));
    if (!p || !(qty >= 1 && qty <= 20)) continue;
    const existing = items.find((x) => x.id === p.id);
    if (existing) existing.qty = Math.min(20, existing.qty + qty);
    else items.push({ id: p.id, name: p.name, size: p.size, price: p.price, qty });
  }
  if (!items.length) errors.items = 'Your bag is empty.';

  if (Object.keys(errors).length) throw new ValidationError(errors);

  const subtotal = items.reduce((n, i) => n + i.price * i.qty, 0);
  const delivery = deliveryFee(zone, subtotal);
  return {
    status: 'pending',
    payment: 'cod',
    zone,
    customer,
    items,
    subtotal,
    delivery,
    total: subtotal + delivery,
    note: str(input?.note, 300) || null,
  };
}

/** Short, readable order number, e.g. AS-261201-K7QM. */
export function orderId(now = new Date()) {
  const d = now.toISOString().slice(2, 10).replace(/-/g, '');
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const bytes = crypto.getRandomValues(new Uint8Array(4));
  return `AS-${d}-${[...bytes].map((b) => alphabet[b % alphabet.length]).join('')}`;
}

export const isStatus = (s) => ORDER_STATUSES.includes(s);
