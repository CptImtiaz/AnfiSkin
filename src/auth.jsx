import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';

/**
 * "Sign in with Google" (Google Identity Services), no backend session needed:
 * Google gives us a signed ID token, which the server verifies on every order.
 * Returning customers are signed back in automatically by Google One Tap.
 */
const CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID;
const PROFILE_KEY = 'anfiskin_user';
const TOKEN_KEY = 'anfiskin_gtoken';

const store = {
  get(k, s = localStorage) { try { return JSON.parse(s.getItem(k)); } catch { return null; } },
  set(k, v, s = localStorage) { try { v == null ? s.removeItem(k) : s.setItem(k, JSON.stringify(v)); } catch { /* storage unavailable */ } },
};

/** Reads (does not verify) the payload of a Google ID token, for display only. */
function decode(token) {
  try {
    const b64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    return JSON.parse(decodeURIComponent(escape(atob(b64))));
  } catch {
    return null;
  }
}
const fresh = (t) => !!t && t.exp * 1000 > Date.now() + 60_000;

/** Asks the server to send the one-time welcome email (it skips customers it already knows). */
function welcome(credential, email) {
  const KEY = 'anfiskin_welcomed';
  const done = store.get(KEY) || [];
  if (done.includes(email)) return;
  fetch('/api/welcome', { method: 'POST', headers: { authorization: `Bearer ${credential}` } })
    .then((r) => r.json())
    .then((r) => r.ok && store.set(KEY, [...done, email].slice(-20)))
    .catch(() => {});
}

let gisPromise;
function loadGoogle() {
  return (gisPromise ||= new Promise((resolve, reject) => {
    if (window.google?.accounts?.id) return resolve(window.google);
    const s = document.createElement('script');
    s.src = 'https://accounts.google.com/gsi/client';
    s.async = true;
    s.onload = () => (window.google?.accounts?.id ? resolve(window.google) : reject(new Error('Google sign-in failed to load')));
    s.onerror = () => reject(new Error('Google sign-in failed to load. Check your connection.'));
    document.head.appendChild(s);
  }));
}

const AuthCtx = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => store.get(PROFILE_KEY));
  const [token, setToken] = useState(() => {
    const t = store.get(TOKEN_KEY, sessionStorage);
    return fresh(t) ? t : null;
  });
  const [error, setError] = useState('');
  const ready = useRef(null);

  const onCredential = useCallback(({ credential }) => {
    const p = decode(credential);
    if (!p?.email) return setError('Google sign-in did not return an email address.');
    const profile = { email: p.email, name: p.name || '', picture: p.picture || '' };
    const t = { credential, exp: p.exp };
    store.set(PROFILE_KEY, profile);
    store.set(TOKEN_KEY, t, sessionStorage);
    setUser(profile);
    setToken(t);
    setError('');
    welcome(credential, profile.email);
  }, []);

  /** Loads Google's script and initialises it once. */
  const init = useCallback(() => {
    if (!CLIENT_ID) return Promise.reject(new Error('Sign-in is not set up yet.'));
    return (ready.current ||= loadGoogle().then((google) => {
      google.accounts.id.initialize({
        client_id: CLIENT_ID,
        callback: onCredential,
        auto_select: true, // returning customers are signed in without a click
        cancel_on_tap_outside: true,
        use_fedcm_for_prompt: true,
        itp_support: true,
      });
      return google;
    }));
  }, [onCredential]);

  // Drop the token when it expires (Google ID tokens last about an hour).
  useEffect(() => {
    if (!token) return;
    const ms = token.exp * 1000 - Date.now() - 60_000;
    const id = setTimeout(() => setToken(null), Math.max(0, ms));
    return () => clearTimeout(id);
  }, [token]);

  /** Renders Google's official button into `el`. */
  const renderButton = useCallback(
    (el) =>
      init()
        .then((google) => {
          if (!el) return;
          el.innerHTML = '';
          google.accounts.id.renderButton(el, {
            type: 'standard', theme: 'outline', size: 'large', shape: 'pill', text: 'continue_with', logo_alignment: 'left',
            width: Math.min(400, Math.max(220, el.clientWidth || 320)),
          });
        })
        .catch((e) => setError(e.message)),
    [init]
  );

  /** Shows Google One Tap; with auto_select a returning customer is signed in silently. */
  const prompt = useCallback(() => init().then((g) => g.accounts.id.prompt()).catch(() => {}), [init]);

  const signOut = useCallback(() => {
    window.google?.accounts?.id?.disableAutoSelect();
    store.set(PROFILE_KEY, null);
    store.set(TOKEN_KEY, null, sessionStorage);
    setUser(null);
    setToken(null);
  }, []);

  /** fetch() with the Google ID token; returns parsed JSON or throws with the server's message. */
  const api = useCallback(async (path, { method = 'GET', body } = {}) => {
    const res = await fetch(path, {
      method,
      headers: { 'content-type': 'application/json', ...(token ? { authorization: `Bearer ${token.credential}` } : {}) },
      body: body ? JSON.stringify(body) : undefined,
    });
    const out = await res.json().catch(() => ({}));
    if (res.status === 401 && out.reauth) {
      store.set(TOKEN_KEY, null, sessionStorage);
      setToken(null);
    }
    if (!res.ok) throw Object.assign(new Error(out.error || 'Something went wrong. Please try again.'), { status: res.status, fields: out.fields });
    return out;
  }, [token]);

  const value = useMemo(
    () => ({
      configured: !!CLIENT_ID,
      user,
      signedIn: !!user && fresh(token),
      error,
      renderButton,
      prompt,
      signOut,
      api,
    }),
    [user, token, error, renderButton, prompt, signOut, api]
  );

  return <AuthCtx.Provider value={value}>{children}</AuthCtx.Provider>;
}

export const useAuth = () => useContext(AuthCtx);
export const displayName = (user) => user?.name || user?.email?.split('@')[0] || '';
