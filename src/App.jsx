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
