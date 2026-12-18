import { useEffect } from 'react';
import { CartProvider } from './cart';
import { Router, matchProduct, useRouter } from './router';
import { AuthProvider } from './auth';
import { Sprite } from './components/Icons';
import Header from './components/Header';
import { Hero, Preloader } from './components/Top';
import Shop from './components/Shop';
import Categories from './components/Categories';
import { Community, How, Ritual } from './components/Story';
import { CartDrawer, Footer, Plan, Reviews, Toast } from './components/Bottom';
import ProductPage from './components/ProductPage';
import ShopAll from './components/ShopAll';
import Checkout from './components/Checkout';
import { AccountPage } from './components/Account';
import { PrivacyPage, TermsPage } from './components/Legal';
// The animation code (GSAP + SplitType) is its own chunk; its download starts in motion-loader.js.
import { loadMotion } from './motion-loader';

const HOME_TITLE = 'AnfiSkin: Gentle skincare, delivered across Bangladesh';
const HOME_DESC = 'Serums, cleansers and creams made for Bangladeshi weather. Pay cash on delivery anywhere in the country, free delivery over ৳3,000.';

function Home() {
  useEffect(() => {
    document.title = HOME_TITLE;
    document.querySelector('meta[name="description"]')?.setAttribute('content', HOME_DESC);
    let cleanup;
    let cancelled = false;
    loadMotion().then((m) => {
      if (!cancelled) cleanup = m.initHome();
    });
    return () => {
      cancelled = true;
      cleanup?.();
    };
  }, []);

  return (
    <>
      <Hero />
      <Shop />
      <Categories />
      <How />
      <Community />
      <Ritual />
      <Plan />
      <Reviews />
    </>
  );
}

function SkinScanShortcut() {
  return (
    <>
      <style>{`
        .skin-shortcut { position:fixed; right:calc(18px + env(safe-area-inset-right)); bottom:calc(20px + env(safe-area-inset-bottom)); z-index:980; display:flex; gap:10px; align-items:center; background:none; border:0; cursor:pointer; padding:0; color:var(--btn-ink); }
        .skin-shortcut svg { width:54px; height:54px; padding:12px; background:var(--btn-bg); border:1px solid #ffffff70; border-radius:100%; box-shadow:0 5px 20px #27133636; transition:transform .2s; }
        .skin-shortcut:hover svg { transform:scale(1.06); }
        .skin-shortcut span { position:absolute; right:64px; white-space:nowrap; border-radius:18px; font:550 13px/1.2 Inter,sans-serif; padding:10px 14px; color:var(--pill-ink); background:var(--card); box-shadow:0 3px 16px #29153222; animation:hideScanLabel .4s 6s forwards; pointer-events:none; }
        .skin-shortcut:is(:hover,:focus-visible) span { animation:none; opacity:1 }
        @keyframes hideScanLabel { to { opacity:0; transform:translateX(6px) } }
        @media(max-width:600px){.skin-shortcut svg{width:48px;height:48px;padding:10px}.skin-shortcut span{right:56px}}
      `}</style>
      <button type="button" aria-label="Skin analysis" className="skin-shortcut" onClick={() => window.location.assign('/skin-scan.html')}>
        <span>Skin analysis</span>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true">
          <path d="M3 8V5a2 2 0 0 1 2-2h3m8 0h3a2 2 0 0 1 2 2v3M3 16v3a2 2 0 0 0 2 2h3m8 0h3a2 2 0 0 0 2-2v-3M8 9v2m8-2v2m-4-2v4h-1m-3 2q4 4 8 0" />
        </svg>
      </button>
    </>
  );
}

function Pages() {
  const { path, search } = useRouter();
  const productId = matchProduct(path);
  const route = productId ? 'product' : { '/shop': 'shop', '/checkout': 'checkout', '/account': 'account', '/privacy': 'privacy', '/terms': 'terms' }[path.replace(/\/$/, '') || '/'] || 'home';

  useEffect(() => {
    loadMotion().then((m) => m.initGlobal({ isHome: route === 'home' }));
    // Global chrome is set up once; route changes are handled by the pages.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <>
      <Sprite />
      <Preloader />
      <Header />
      <main className="page" key={productId || (route === 'shop' ? `shop${search || ''}` : route)}>
        {route === 'product' && <ProductPage id={productId} />}
        {route === 'shop' && <ShopAll />}
        {route === 'checkout' && <Checkout />}
        {route === 'account' && <AccountPage />}
        {route === 'privacy' && <PrivacyPage />}
        {route === 'terms' && <TermsPage />}
        {route === 'home' && <Home />}
        <Footer />
      </main>
      {route === 'home' && <SkinScanShortcut />}
      <CartDrawer />
      <Toast />
    </>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <Router>
          <Pages />
        </Router>
      </CartProvider>
    </AuthProvider>
  );
}
