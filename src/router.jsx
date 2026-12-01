import { createContext, useContext, useEffect, useLayoutEffect, useRef, useState } from 'react';

const RouterCtx = createContext({ path: '/', navigate: () => {} });

const scrollToHash = (hash, smooth) => {
  const el = hash && document.getElementById(decodeURIComponent(hash.slice(1)));
  if (el) el.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto' });
  else if (!hash) scrollTo(0, 0);
};

/**
 * Minimal History-API router. Intercepts same-origin <a> clicks so moving
 * between the home page and product pages never reloads the bundle.
 */
export function Router({ children }) {
  const [loc, setLoc] = useState(() => ({ path: location.pathname, hash: location.hash, n: 0 }));
  const pending = useRef(null);

  useEffect(() => {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    const onPop = () => setLoc((l) => ({ path: location.pathname, hash: location.hash, n: l.n + 1 }));
    addEventListener('popstate', onPop);

    const onClick = (e) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = e.target.closest('a[href]');
      if (!a || a.target || a.hasAttribute('download')) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin) return;
      e.preventDefault();
      navigate(url.pathname + url.search + url.hash);
    };
    document.addEventListener('click', onClick);
    return () => {
      removeEventListener('popstate', onPop);
      document.removeEventListener('click', onClick);
    };
  }, []);

  function navigate(to) {
    const url = new URL(to, location.href);
    if (url.pathname === location.pathname && url.search === location.search) {
      if (url.hash !== location.hash) history.pushState(null, '', url.pathname + url.search + url.hash);
      scrollToHash(url.hash, true);
      return;
    }
    history.pushState(null, '', url.pathname + url.search + url.hash);
    pending.current = url.hash;
    setLoc((l) => ({ path: url.pathname, search: url.search, hash: url.hash, n: l.n + 1 }));
  }

  // After a page change, land on the requested section (or the top).
  useLayoutEffect(() => {
    if (loc.n === 0) return;
    const hash = pending.current ?? loc.hash;
    pending.current = null;
    scrollToHash(hash, false);
  }, [loc]);

  return <RouterCtx.Provider value={{ path: loc.path, search: loc.search ?? location.search, navigate }}>{children}</RouterCtx.Provider>;
}

export const useRouter = () => useContext(RouterCtx);

export function matchProduct(path) {
  const m = path.match(/^\/products\/([\w-]+)\/?$/);
  return m && m[1];
}
