import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

// Public values only. NEXT_PUBLIC_* come from the Vercel Supabase integration; VITE_* from .env.local.
const env = import.meta.env;
const url = env.NEXT_PUBLIC_SUPABASE_URL || env.VITE_SUPABASE_URL;
const anonKey = env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || env.NEXT_PUBLIC_SUPABASE_ANON_KEY || env.VITE_SUPABASE_ANON_KEY;
const configured = !!(url && anonKey);

// The Supabase library is loaded as its own chunk so it never delays the first paint.
let clientPromise;
const getClient = () =>
  (clientPromise ||= import('@supabase/supabase-js').then(({ createClient }) =>
    createClient(url, anonKey, { auth: { persistSession: true, detectSessionInUrl: true } })
  ));

// Pages that need the session right away; elsewhere the client loads when the browser is idle.
const needsAuthNow = () => /^\/(checkout|account|admin)/.test(location.pathname) || /access_token=|[?&]code=/.test(location.href);

const AuthCtx = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(configured);
  // Which sign-in methods are switched on in Supabase (so we never show a button that errors).
  const [providers, setProviders] = useState({ google: false, email: true });

  useEffect(() => {
    if (!configured) return;
    fetch(`${url}/auth/v1/settings`, { headers: { apikey: anonKey } })
      .then((r) => (r.ok ? r.json() : null))
      .then((s) => s?.external && setProviders({ google: !!s.external.google, email: s.external.email !== false }))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!configured) return;
    let sub;
    let cancelled = false;
    const start = () =>
      getClient().then((supabase) => {
        if (cancelled) return;
        supabase.auth.getSession().then(({ data }) => {
          setSession(data.session);
          setLoading(false);
        });
        sub = supabase.auth.onAuthStateChange((_e, s) => setSession(s)).data.subscription;
      });
    let idle;
    if (needsAuthNow()) start();
    else idle = (window.requestIdleCallback || ((f) => setTimeout(f, 2000)))(start);
    return () => {
      cancelled = true;
      sub?.unsubscribe();
      if (idle && window.cancelIdleCallback) cancelIdleCallback(idle);
    };
  }, []);

  const back = (path) => `${location.origin}${path || location.pathname}`;

  const signInWithGoogle = useCallback(async (path) => {
    const { error } = await (await getClient()).auth.signInWithOAuth({ provider: 'google', options: { redirectTo: back(path) } });
    if (error) throw error;
  }, []);

  const signInWithEmail = useCallback(async (email, path) => {
    const { error } = await (await getClient()).auth.signInWithOtp({ email, options: { emailRedirectTo: back(path) } });
    if (error) throw error;
  }, []);

  const signOut = useCallback(async () => (await getClient()).auth.signOut(), []);

  /** fetch() with the signed-in user's token; returns parsed JSON or throws with the server's message. */
  const api = useCallback(async (path, { method = 'GET', body } = {}) => {
    const { data } = await (await getClient()).auth.getSession();
    const res = await fetch(path, {
      method,
      headers: {
        'content-type': 'application/json',
        ...(data.session ? { authorization: `Bearer ${data.session.access_token}` } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    });
    const out = await res.json().catch(() => ({}));
    if (!res.ok) throw Object.assign(new Error(out.error || 'Something went wrong. Please try again.'), { status: res.status, fields: out.fields });
    return out;
  }, []);

  const value = useMemo(
    () => ({
      configured,
      providers,
      loading,
      session,
      user: session?.user ?? null,
      signInWithGoogle,
      signInWithEmail,
      signOut,
      api,
      saveProfile: async (data) => (await getClient()).auth.updateUser({ data }),
    }),
    [providers, loading, session, signInWithGoogle, signInWithEmail, signOut, api]
  );

  return <AuthCtx.Provider value={value}>{children}</AuthCtx.Provider>;
}

export const useAuth = () => useContext(AuthCtx);

export const displayName = (user) =>
  user?.user_metadata?.full_name || user?.user_metadata?.name || user?.user_metadata?.shipping?.name || user?.email?.split('@')[0] || '';
