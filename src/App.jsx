import { useEffect } from 'react';
import { CartProvider } from './cart';
import { Router, matchProduct, useRouter } from './router';
import { Sprite } from './components/Icons';
import Header from './components/Header';
import { Hero, Preloader } from './components/Top';
import Shop from './components/Shop';
import Categories from './components/Categories';
import { Community, How, Ritual } from './components/Story';
import { CartDrawer, Footer, Plan, Reviews, Toast } from './components/Bottom';
import ProductPage from './components/ProductPage';
import { initGlobal, initHome } from './motion';

const HOME_TITLE = 'AnfiSkin — Skincare for a Radiant Ritual';
const HOME_DESC = 'AnfiSkin makes clean, dermatologist-formulated serums, cleansers and creams for luminous skin. Free shipping over €60 and a 30-day glow guarantee.';

function Home() {
  useEffect(() => {
    document.title = HOME_TITLE;
    document.querySelector('meta[name="description"]')?.setAttribute('content', HOME_DESC);
    return initHome();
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
  const { path } = useRouter();
  const productId = matchProduct(path);

  useEffect(() => {
    initGlobal({ isHome: !productId });
    // Global chrome is set up once; route changes are handled by the pages.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <>
      <Sprite />
      <Preloader />
      <Header />
      <main className="page" key={productId || 'home'}>
        {productId ? <ProductPage id={productId} /> : <Home />}
        <Footer />
      </main>
      <CartDrawer />
      <Toast />
    </>
  );
}

export default function App() {
  return (
    <CartProvider>
      <Router>
        <Pages />
      </Router>
    </CartProvider>
  );
}
