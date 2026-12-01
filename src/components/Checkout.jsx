import { useEffect, useMemo, useState } from 'react';
import { useAuth, displayName } from '../auth';
import { useCart } from '../cart';
import { byId, DELIVERY, deliveryFee, FREE_SHIPPING, tk } from '../data';
import { DIVISIONS, normalizePhone } from '../bd';
import Ph from './Ph';
import { localOrders } from './Account';

const LAST = 'anfiskin_last_order';
const SHIPPING = 'anfiskin_shipping';
const savedShipping = () => {
  try { return JSON.parse(localStorage.getItem(SHIPPING)) || {}; } catch { return {}; }
};

function Field({ id, label, error, hint, children }) {
  return (
    <div className={`field ${error ? 'has-error' : ''}`}>
      <label htmlFor={id} className="field__label">{label}</label>
      {children}
      {error ? <p className="field__error" id={`${id}-err`}>{error}</p> : hint && <p className="field__hint">{hint}</p>}
    </div>
  );
}

function Summary({ lines, subtotal, delivery, zoneLabel }) {
  return (
    <aside className="co__summary" aria-label="Order summary">
      <h2 className="u-title-3">Your order</h2>
      <ul className="co__items">
        {lines.map(({ id, qty }) => {
          const p = byId(id);
          return (
            <li key={id}>
              <div className="co__thumb">
                <Ph img={p.img} sizes="4rem" />
                <span>{qty}</span>
              </div>
              <div>
                <b>{p.name}</b>
                <small className="u-fonts-50">{p.size}</small>
              </div>
              <span>{tk(p.price * qty)}</span>
            </li>
          );
        })}
      </ul>
      <div className="cart__row"><span className="u-fonts-64">Subtotal</span><span>{tk(subtotal)}</span></div>
      <div className="cart__row"><span className="u-fonts-64">Delivery{zoneLabel ? ` (${zoneLabel})` : ''}</span><span>{delivery ? tk(delivery) : 'Free'}</span></div>
      <div className="cart__row total"><span>Total</span><span>{tk(subtotal + delivery)}</span></div>
      <p className="co__cod">💵 Pay in cash when your parcel arrives.</p>
    </aside>
  );
}

function Confirmation({ order }) {
  return (
    <section className="co co--done">
      <div className="co__done">
        <div className="co__tick" aria-hidden="true">✓</div>
        <h1 className="sec__title">Thank you, <span className="it">{order.customer.name.split(' ')[0]}.</span></h1>
        <p className="u-fonts-64">
          Your order <b>{order.id}</b> is placed. We’ll call <b>{order.customer.phone}</b> to confirm it, then dispatch within 1–2 days.
          Please keep <b>{tk(order.total)}</b> in cash ready for the delivery person.
        </p>
        <div className="plan__btns" style={{ justifyContent: 'center' }}>
          <a href="/account" className="pill">View my orders</a>
          <a href="/#shop" className="pill ghost">Continue shopping</a>
        </div>
      </div>
    </section>
  );
}

export default function Checkout() {
  const { configured, user, signedIn, api, prompt } = useAuth();
  const { lines, subtotal, clear } = useCart();
  // Re-show the last confirmation after a refresh, but not once a new bag has been started.
  const [placed, setPlaced] = useState(() => {
    if (lines.length) return null;
    try { return JSON.parse(sessionStorage.getItem(LAST)); } catch { return null; }
  });
  const [form, setForm] = useState({ name: '', phone: '', division: '', district: '', area: '', address: '', note: '', website: '' });
  const [zone, setZone] = useState('outside');
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState({ busy: false, error: '' });

  useEffect(() => {
    document.title = 'Checkout — AnfiSkin';
    return () => {
      try { sessionStorage.removeItem(LAST); } catch { /* ignore */ }
    };
  }, []);

  // Prefill: delivery details saved on this device, plus the Google name when signed in.
  useEffect(() => {
    const saved = savedShipping();
    setForm((f) => ({
      ...f,
      ...Object.fromEntries(Object.entries(saved).filter(([k]) => k in f && !f[k])),
      name: f.name || saved.name || (user ? displayName(user) : ''),
    }));
    if (saved.zone) setZone(saved.zone);
  }, [user]);

  // Optional sign-in: show Google's One Tap pop-up to customers who aren't signed in.
  useEffect(() => {
    if (configured && !signedIn) prompt();
  }, [configured, signedIn, prompt]);

  const districts = useMemo(() => DIVISIONS[form.division] || [], [form.division]);
  const delivery = deliveryFee(zone, subtotal);

  if (placed) return <Confirmation order={placed} />;

  if (!lines.length) {
    return (
      <section className="co co--empty">
        <h1 className="sec__title">Your bag is <span className="it">empty.</span></h1>
        <a href="/#shop" className="pill">Shop best sellers</a>
      </section>
    );
  }

  const set = (k) => (e) => {
    const v = e.target.value;
    setForm((f) => {
      const next = { ...f, [k]: v };
      if (k === 'division') next.district = '';
      return next;
    });
    if (k === 'district') setZone(v === 'Dhaka' ? 'inside' : 'outside');
    if (k === 'division' && v !== 'Dhaka') setZone('outside');
    setErrors((er) => ({ ...er, [k]: undefined, ...(k === 'district' ? { zone: undefined } : {}) }));
  };

  const validate = () => {
    const e = {};
    if (form.name.trim().length < 2) e.name = 'Enter your full name.';
    if (!normalizePhone(form.phone)) e.phone = 'Enter a valid mobile number, e.g. 01712345678.';
    if (!form.division) e.division = 'Choose your division.';
    if (!form.district) e.district = 'Choose your district.';
    if (form.area.trim().length < 2) e.area = 'Enter your area or thana.';
    if (form.address.trim().length < 5) e.address = 'Enter your house, road and block.';
    if (zone === 'inside' && form.district !== 'Dhaka') e.zone = 'Inside-Dhaka delivery is only for Dhaka district.';
    return e;
  };

  const submit = async (ev) => {
    ev.preventDefault();
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) {
      document.getElementById(`co-${Object.keys(e)[0]}`)?.focus();
      return;
    }
    setStatus({ busy: true, error: '' });
    const { note, website, ...customer } = form;
    try {
      const { order } = await api('/api/orders', { method: 'POST', body: { customer, zone, note, website, items: lines } });
      try { localStorage.setItem(SHIPPING, JSON.stringify({ ...customer, phone: normalizePhone(customer.phone), zone })); } catch { /* ignore */ }
      localOrders.add(order);
      try { sessionStorage.setItem(LAST, JSON.stringify(order)); } catch { /* ignore */ }
      clear();
      setPlaced(order);
      scrollTo(0, 0);
    } catch (err) {
      if (err.fields) setErrors(err.fields);
      setStatus({ busy: false, error: err.message });
      return;
    }
    setStatus({ busy: false, error: '' });
  };

  const zoneLabel = zone === 'inside' ? 'Inside Dhaka' : 'Outside Dhaka';

  return (
    <section className="co">
      <nav className="pdp__crumbs u-small-text-1" aria-label="Breadcrumb">
        <a href="/">Home</a><span aria-hidden="true">/</span><span aria-current="page">Checkout</span>
      </nav>
      <h1 className="sec__title">Checkout</h1>
      <div className="co__grid">
        <div className="co__main">
          {/* Guest checkout. Google's One Tap pop-up offers an optional sign-in. */}
            <form className="co__form" onSubmit={submit} noValidate>
              {signedIn && <div className="co__signed u-small-text-1 u-fonts-64">Signed in as <b>{user.email}</b></div>}

              <fieldset>
                <legend className="u-title-3">Delivery details</legend>
                <div className="co__row">
                  <Field id="co-name" label="Full name" error={errors.name}>
                    <input id="co-name" autoComplete="name" value={form.name} onChange={set('name')} aria-invalid={!!errors.name} />
                  </Field>
                  <Field id="co-phone" label="Mobile number" error={errors.phone} hint="We’ll call to confirm your order.">
                    <input id="co-phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="01XXXXXXXXX" value={form.phone} onChange={set('phone')} aria-invalid={!!errors.phone} />
                  </Field>
                </div>
                <div className="co__row">
                  <Field id="co-division" label="Division" error={errors.division}>
                    <select id="co-division" value={form.division} onChange={set('division')} aria-invalid={!!errors.division}>
                      <option value="">Select division</option>
                      {Object.keys(DIVISIONS).map((d) => <option key={d}>{d}</option>)}
                    </select>
                  </Field>
                  <Field id="co-district" label="District" error={errors.district}>
                    <select id="co-district" value={form.district} onChange={set('district')} disabled={!districts.length} aria-invalid={!!errors.district}>
                      <option value="">{districts.length ? 'Select district' : 'Choose a division first'}</option>
                      {districts.map((d) => <option key={d}>{d}</option>)}
                    </select>
                  </Field>
                </div>
                <Field id="co-area" label="Area / thana" error={errors.area}>
                  <input id="co-area" autoComplete="address-level3" placeholder="e.g. Dhanmondi" value={form.area} onChange={set('area')} aria-invalid={!!errors.area} />
                </Field>
                <Field id="co-address" label="Full address" error={errors.address}>
                  <textarea id="co-address" rows="2" autoComplete="street-address" placeholder="House, road, block, landmark" value={form.address} onChange={set('address')} aria-invalid={!!errors.address} />
                </Field>
                <input className="hp" tabIndex={-1} autoComplete="off" aria-hidden="true" value={form.website} onChange={set('website')} />
              </fieldset>

              <fieldset>
                <legend className="u-title-3">Delivery area</legend>
                <div className="co__opts">
                  <label className={`co__opt ${zone === 'inside' ? 'on' : ''} ${form.district && form.district !== 'Dhaka' ? 'off' : ''}`}>
                    <input type="radio" name="zone" id="co-zone" checked={zone === 'inside'} onChange={() => setZone('inside')} disabled={!!form.district && form.district !== 'Dhaka'} />
                    <span><b>Inside Dhaka city</b><small>1–2 days</small></span>
                    <span>{subtotal >= FREE_SHIPPING ? 'Free' : tk(DELIVERY.inside)}</span>
                  </label>
                  <label className={`co__opt ${zone === 'outside' ? 'on' : ''}`}>
                    <input type="radio" name="zone" checked={zone === 'outside'} onChange={() => setZone('outside')} />
                    <span><b>Outside Dhaka city</b><small>2–4 days, all districts</small></span>
                    <span>{subtotal >= FREE_SHIPPING ? 'Free' : tk(DELIVERY.outside)}</span>
                  </label>
                </div>
                {errors.zone && <p className="field__error">{errors.zone}</p>}
              </fieldset>

              <fieldset>
                <legend className="u-title-3">Payment</legend>
                <label className="co__opt on">
                  <input type="radio" name="pay" checked readOnly />
                  <span><b>Cash on delivery</b><small>Pay the delivery person when your parcel arrives.</small></span>
                </label>
              </fieldset>

              <Field id="co-note" label="Order note (optional)">
                <textarea id="co-note" rows="2" placeholder="Anything we should know about delivery?" value={form.note} onChange={set('note')} />
              </Field>

              {status.error && <p className="field__error co__err" role="alert">{status.error}</p>}
              <button className="pill co__submit" type="submit" disabled={status.busy}>
                {status.busy ? 'Placing your order…' : `Place order · ${tk(subtotal + delivery)}`}
              </button>
              <p className="u-small-text-1 u-fonts-50">By placing your order you agree to receive a confirmation call from AnfiSkin.</p>
            </form>
        </div>
        <Summary lines={lines} subtotal={subtotal} delivery={delivery} zoneLabel={zoneLabel} />
      </div>
    </section>
  );
}
