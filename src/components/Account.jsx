import { useEffect, useRef, useState } from 'react';
import { displayName, useAuth } from '../auth';
import { byId, tk } from '../data';
import Ph from './Ph';

const ORDERS_KEY = 'anfiskin_orders';

/** Orders placed from this browser (there's no server-side order history yet). */
export const localOrders = {
  list() {
    try { return JSON.parse(localStorage.getItem(ORDERS_KEY)) || []; } catch { return []; }
  },
  add(order) {
    try { localStorage.setItem(ORDERS_KEY, JSON.stringify([order, ...localOrders.list()].slice(0, 30))); } catch { /* ignore */ }
  },
};

export const fmtDate = (iso) =>
  new Date(iso).toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });

/** Google's official sign-in button (plus One Tap for returning customers). */
export function SignIn({ title = 'Sign in to continue', intro }) {
  const { configured, user, error, renderButton, prompt } = useAuth();
  const btn = useRef(null);

  useEffect(() => {
    if (!configured) return;
    renderButton(btn.current);
    prompt();
  }, [configured, renderButton, prompt]);

  if (!configured) {
    return (
      <div className="auth-card">
        <h2 className="u-title-3">Sign-in is coming soon</h2>
        <p className="u-fonts-64">Online ordering is being set up. Please check back shortly.</p>
      </div>
    );
  }

  return (
    <div className="auth-card">
      <h2 className="u-title-3">{user ? `Welcome back, ${displayName(user).split(' ')[0]}` : title}</h2>
      {intro && <p className="u-fonts-64">{intro}</p>}
      <div className="auth-google-btn" ref={btn} />
      <p className="u-small-text-1 u-fonts-50">
        We only use your name and email to confirm your order. We never post anything to your account.
      </p>
      {error && <p className="field__error" role="alert">{error}</p>}
    </div>
  );
}

export function OrderCard({ o }) {
  return (
    <article className="order">
      <header className="order__head">
        <div>
          <b>{o.id}</b>
          <small>{fmtDate(o.created_at)}</small>
        </div>
        <span className="status status--pending">Cash on delivery</span>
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
        <span className="u-fonts-64">Delivery {o.delivery ? tk(o.delivery) : 'free'}</span>
        <b>{tk(o.total)}</b>
      </footer>
    </article>
  );
}

export function AccountPage() {
  const { configured, user, signOut } = useAuth();
  const [orders] = useState(() => localOrders.list());

  useEffect(() => {
    document.title = 'My account — AnfiSkin';
  }, []);

  return (
    <section className="account">
      <h1 className="sec__title">My <span className="it">account.</span></h1>
      {!configured || !user ? (
        <SignIn intro="Sign in with Google to check out faster. We remember your delivery address on this device." />
      ) : (
        <>
          <div className="account__who">
            {user.picture && <img src={user.picture} alt="" className="account__pic" referrerPolicy="no-referrer" />}
            <div style={{ flex: 1 }}>
              <b>{displayName(user)}</b>
              <small className="u-fonts-64">{user.email}</small>
            </div>
            <button className="pill ghost" onClick={signOut}>Sign out</button>
          </div>
          <h2 className="u-title-3">Orders from this device</h2>
          {orders.length === 0 ? (
            <div className="account__empty">
              <p className="u-fonts-64">No orders yet.</p>
              <a href="/#shop" className="pill">Shop best sellers</a>
            </div>
          ) : (
            <>
              <p className="u-fonts-64">We call to confirm every order. Questions? Reply to your confirmation call or message us.</p>
              <div className="orders">{orders.map((o) => <OrderCard key={o.id} o={o} />)}</div>
            </>
          )}
        </>
      )}
    </section>
  );
}
