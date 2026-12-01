import { useEffect } from 'react';
import { CartProvider } from './cart';
import { Sprite } from './components/Icons';
import Header from './components/Header';
import { Hero, Preloader } from './components/Top';
import Shop from './components/Shop';
import Categories from './components/Categories';
import { Community, How, Ritual } from './components/Story';
import { CartDrawer, Footer, Plan, Reviews, Toast } from './components/Bottom';
import { initMotion } from './motion';

export default function App() {
  // The motion layer works on the rendered DOM once, like a page script.
  useEffect(() => initMotion(), []);

  return (
    <CartProvider>
      <Sprite />
      <Preloader />
      <Header />
      <main className="page">
        <Hero />
        <Shop />
        <Categories />
        <How />
        <Community />
        <Ritual />
        <Plan />
        <Reviews />
        <Footer />
      </main>
      <CartDrawer />
      <Toast />
    </CartProvider>
  );
}
