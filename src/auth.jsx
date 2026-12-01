import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

/** Browser client (public anon key only). Null until the store's Supabase project is connected. */
export const supabase = url && anonKey ? createClient(url, anonKey, { auth: { persistSession: true, detectSessionInUrl: true } }) : null;

const AuthCtx = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(!!supabase);

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setLoading(false);
    });
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, []);

  const back = (path) => `${location.origin}${path || location.pathname}`;

  const signInWithGoogle = useCallback(async (path) => {
    const { error } = await supabase.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: back(path) } });
    if (error) throw error;
  }, []);

  const signInWithEmail = useCallback(async (email, path) => {
    const { error } = await supabase.auth.signInWithOtp({ email, options: { emailRedirectTo: back(path) } });
    if (error) throw error;
  }, []);

  const signOut = useCallback(() => supabase?.auth.signOut(), []);

  /** fetch() with the signed-in user's token; returns parsed JSON or throws with the server's message. */
  const api = useCallback(async (path, { method = 'GET', body } = {}) => {
    const { data } = await supabase.auth.getSession();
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
      configured: !!supabase,
      loading,
      session,
      user: session?.user ?? null,
      signInWithGoogle,
      signInWithEmail,
      signOut,
      api,
      saveProfile: (data) => supabase.auth.updateUser({ data }),
    }),
    [loading, session, signInWithGoogle, signInWithEmail, signOut, api]
  );

  return <AuthCtx.Provider value={value}>{children}</AuthCtx.Provider>;
}

export const useAuth = () => useContext(AuthCtx);

export const displayName = (user) =>
  user?.user_metadata?.full_name || user?.user_metadata?.name || user?.user_metadata?.shipping?.name || user?.email?.split('@')[0] || '';
