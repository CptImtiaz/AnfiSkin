import { useCallback, useEffect, useState } from 'react';
import { displayName, useAuth } from '../auth';
import { byId, tk } from '../data';
import { ORDER_STATUSES } from '../bd';
import Ph from './Ph';

const setMeta = (title) => {
  document.title = `${title} — AnfiSkin`;
};

export const fmtDate = (iso) =>
  new Date(iso).toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });

export const StatusBadge = ({ status }) => <span className={`status status--${status}`}>{status}</span>;

const Google = () => (
  <svg viewBox="0 0 18 18" aria-hidden="true">
    <path fill="#4285F4" d="M17.6 9.2c0-.6-.1-1.2-.2-1.8H9v3.4h4.8a4.1 4.1 0 01-1.8 2.7v2.2h2.9c1.7-1.6 2.7-3.9 2.7-6.5z" />
    <path fill="#34A853" d="M9 18c2.4 0 4.5-.8 6-2.2l-2.9-2.2c-.8.5-1.8.9-3.1.9-2.4 0-4.4-1.6-5.1-3.7H.9v2.3A9 9 0 009 18z" />
    <path fill="#FBBC05" d="M3.9 10.7a5.4 5.4 0 010-3.4V5H.9a9 9 0 000 8z" />
    <path fill="#EA4335" d="M9 3.6c1.3 0 2.5.5 3.5 1.4l2.6-2.6A9 9 0 00.9 5l3 2.3C4.6 5.2 6.6 3.6 9 3.6z" />
  </svg>
);

/** Google or emailed sign-in link. `next` is where the customer lands after signing in. */
export function SignIn({ next, title = 'Sign in to continue', intro }) {
  const { configured, providers, signInWithGoogle, signInWithEmail } = useAuth();
  const [email, setEmail] = useState('');
  const [state, setState] = useState({ busy: false, sent: false, error: '' });

  if (!configured) {
    return (
      <div className="auth-card">
        <h2 className="u-title-3">Sign-in is coming soon</h2>
        <p className="u-fonts-64">Online ordering is being set up. Please check back shortly.</p>
      </div>
    );
  }

  const google = async () => {
    setState({ busy: true, sent: false, error: '' });
    try {
      await signInWithGoogle(next);
    } catch (e) {
      setState({ busy: false, sent: false, error: e.message });
    }
  };
  const emailLink = async (e) => {
    e.preventDefault();
    setState({ busy: true, sent: false, error: '' });
    try {
      await signInWithEmail(email.trim(), next);
      setState({ busy: false, sent: true, error: '' });
    } catch (err) {
      setState({ busy: false, sent: false, error: err.message });
    }
  };

  return (
    <div className="auth-card">
      <h2 className="u-title-3">{title}</h2>
      {intro && <p className="u-fonts-64">{intro}</p>}
      {state.sent ? (
        <div className="auth-sent" role="status">
          <b>Check your inbox.</b> We sent a sign-in link to <b>{email}</b>. Open it on this device to continue.
          <button className="link-btn" onClick={() => setState({ busy: false, sent: false, error: '' })}>Use a different email</button>
        </div>
      ) : (
        <>
          {providers.google && (
            <>
              <button className="pill ghost auth-google" onClick={google} disabled={state.busy}>
                <Google /> Continue with Google
              </button>
              <div className="auth-or"><span>or</span></div>
            </>
          )}
          <form onSubmit={emailLink} className="auth-email">
            <label htmlFor="auth-email" className="field__label">Email</label>
            <input id="auth-email" type="email" required autoComplete="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
            <button className="pill" type="submit" disabled={state.busy}>{state.busy ? 'Sending…' : 'Email me a sign-in link'}</button>
          </form>
        </>
      )}
      {state.error && <p className="field__error" role="alert">{state.error}</p>}
    </div>
  );
}

export function OrderCard({ o, children }) {
  return (
    <article className="order">
      <header className="order__head">
        <div>
          <b>{o.id}</b>
          <small>{fmtDate(o.created_at)}</small>
        </div>
        <StatusBadge status={o.status} />
      </header>
      <ul className="order__items">
        {o.items.map((i) => {
          const p = byId(i.id);
          return (
            <li key={i.id}>
              {p && <Ph img={p.img} sizes="3rem" />}
              <span>{i.name} <span className="u-fonts-50">× {i.qty}</span></span>
              <span>{tk(i.price * i.qty)}</span>
            </li>
          );
        })}
      </ul>
      <footer className="order__foot">
        <span className="u-fonts-64">Delivery {o.delivery ? tk(o.delivery) : 'free'} · Cash on delivery</span>
        <b>{tk(o.total)}</b>
      </footer>
      {children}
    </article>
  );
}

export function AccountPage() {
  const { configured, loading, user, signOut, api } = useAuth();
  const [orders, setOrders] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => setMeta('My account'), []);
  useEffect(() => {
    if (!user) return;
    api('/api/orders').then((r) => setOrders(r.orders)).catch((e) => setError(e.message));
  }, [user, api]);

  return (
    <section className="account">
      <h1 className="sec__title">My <span className="it">account.</span></h1>
      {!configured || (!loading && !user) ? (
        <SignIn next="/account" intro="See your orders and save your delivery address for faster checkout." />
      ) : loading ? (
        <p className="u-fonts-64">Loading…</p>
      ) : (
        <>
          <div className="account__who">
            <div>
              <b>{displayName(user)}</b>
              <small className="u-fonts-64">{user.email}</small>
            </div>
            <button className="pill ghost" onClick={signOut}>Sign out</button>
          </div>
          <h2 className="u-title-3">Your orders</h2>
          {error && <p className="field__error">{error}</p>}
          {!orders && !error && <p className="u-fonts-64">Loading your orders…</p>}
          {orders?.length === 0 && (
            <div className="account__empty">
              <p className="u-fonts-64">No orders yet.</p>
              <a href="/#shop" className="pill">Shop best sellers</a>
            </div>
          )}
          <div className="orders">{orders?.map((o) => <OrderCard key={o.id} o={o} />)}</div>
        </>
      )}
    </section>
  );
}

export function AdminPage() {
  const { configured, loading, user, signOut, api } = useAuth();
  const [orders, setOrders] = useState(null);
  const [filter, setFilter] = useState('all');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState('');

  useEffect(() => {
    setMeta('Orders');
    const m = document.createElement('meta');
    m.name = 'robots';
    m.content = 'noindex';
    document.head.appendChild(m);
    return () => m.remove();
  }, []);

  const load = useCallback(() => {
    setError('');
    api('/api/admin/orders').then((r) => setOrders(r.orders)).catch((e) => setError(e.message));
  }, [api]);
  useEffect(() => {
    if (user) load();
  }, [user, load]);

  const setStatus = async (id, status) => {
    setSaving(id);
    try {
      const { order } = await api('/api/admin/orders', { method: 'PATCH', body: { id, status } });
      setOrders((os) => os.map((o) => (o.id === id ? order : o)));
    } catch (e) {
      setError(e.message);
    } finally {
      setSaving('');
    }
  };

  const counts = Object.fromEntries(ORDER_STATUSES.map((s) => [s, orders?.filter((o) => o.status === s).length || 0]));
  const shown = orders?.filter((o) => filter === 'all' || o.status === filter);
  const toCollect = orders?.filter((o) => ['confirmed', 'shipped'].includes(o.status)).reduce((n, o) => n + o.total, 0) || 0;

  return (
    <section className="account admin">
      <div className="admin__top">
        <h1 className="sec__title">Orders</h1>
        {user && (
          <div className="admin__actions">
            <button className="pill ghost" onClick={load}>Refresh</button>
            <button className="pill ghost" onClick={signOut}>Sign out</button>
          </div>
        )}
      </div>
      {!configured || (!loading && !user) ? (
        <SignIn next="/admin" title="Store admin sign-in" intro="Sign in with an admin email to manage orders." />
      ) : (
        <>
          {error && <p className="field__error" role="alert">{error}</p>}
          {orders && (
            <>
              <div className="admin__stats">
                <div><b>{counts.pending}</b><span>New, to confirm</span></div>
                <div><b>{counts.confirmed + counts.shipped}</b><span>On the way</span></div>
                <div><b>{tk(toCollect)}</b><span>Cash to collect</span></div>
                <div><b>{counts.delivered}</b><span>Delivered</span></div>
              </div>
              <div className="admin__tabs" role="tablist">
                {['all', ...ORDER_STATUSES].map((s) => (
                  <button key={s} role="tab" aria-selected={filter === s} onClick={() => setFilter(s)}>
                    {s} <span>{s === 'all' ? orders.length : counts[s]}</span>
                  </button>
                ))}
              </div>
              {shown.length === 0 && <p className="u-fonts-64">No {filter === 'all' ? '' : filter} orders.</p>}
              <div className="orders">
                {shown.map((o) => (
                  <OrderCard key={o.id} o={o}>
                    <div className="order__cust">
                      <div>
                        <b>{o.customer.name}</b>
                        <a href={`tel:${o.customer.phone}`}>{o.customer.phone}</a>
                        {o.email && <small className="u-fonts-50">{o.email}</small>}
                      </div>
                      <div className="u-fonts-64">
                        {o.customer.address}, {o.customer.area}, {o.customer.district}, {o.customer.division}
                        <br />
                        {o.zone === 'inside' ? 'Inside Dhaka' : 'Outside Dhaka'}
                        {o.note && <><br />Note: {o.note}</>}
                      </div>
                      <label className="order__status">
                        <span className="sr-only">Status for {o.id}</span>
                        <select value={o.status} disabled={saving === o.id} onChange={(e) => setStatus(o.id, e.target.value)}>
                          {ORDER_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                        </select>
                      </label>
                    </div>
                  </OrderCard>
                ))}
              </div>
            </>
          )}
          {!orders && !error && <p className="u-fonts-64">Loading orders…</p>}
        </>
      )}
    </section>
  );
}
