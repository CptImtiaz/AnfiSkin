import { useEffect, useRef } from 'react';
import { useCart } from '../cart';
import { Bag, Moon, Sun, Use, User } from './Icons';

export default function Header() {
  const { count, setOpen, bump } = useCart();
  const countRef = useRef(null);

  useEffect(() => {
    const el = countRef.current;
    if (!el || !bump) return;
    el.classList.remove('bump');
    void el.offsetWidth; // restart the animation
    el.classList.add('bump');
  }, [bump]);

  return (
    <>
      <header className="header">
        <div className="header__logo">
          <a href="/" aria-label="AnfiSkin home">
            <Use id="logo" />
            <span>AnfiSkin</span>
          </a>
        </div>

        <div className="header__main">
          <button className="menu-btn" aria-label="Open menu" aria-expanded="false" data-menu-btn>
            <span className="menu-btn__icon">
              <span className="menu-btn__line" />
              <span className="menu-btn__line" />
            </span>
            <span className="menu-btn__label u-btn">Menu</span>
          </button>
          <button className="theme-btn" data-theme-toggle aria-label="Toggle colour theme">
            <Moon />
            <Sun />
          </button>
          <div className="prc">
            <span id="progress" className="u-btn">100%</span>
          </div>
        </div>

        <div className="header__right">
          <a href="/account" className="round is-header-btn acct" aria-label="Your account">
            <User />
          </a>
          <button className="round is-header-btn" aria-label={`Open bag, ${count} item${count === 1 ? '' : 's'}`} onClick={() => setOpen(true)}>
            <Bag />
            {count > 0 && <span ref={countRef} className="bag-count">{count}</span>}
          </button>
          <a href="/shop" className="pill is-header-btn cta" hover-stagger-wrap="">
            <div className="u-btn" hover-stagger="">Shop now</div>
          </a>
        </div>
      </header>

      <section className="menu">
        <div className="menu__wrap-main">
          <nav className="menu__wrap" aria-label="Site menu">
            <div className="menu__item">
              <div className="u-small-text-1 u-fonts-50">Shop</div>
              <div className="menu__links">
                <a href="/shop" className="u-title-3" hover-stagger="">All products</a>
                <a href="/#shop" className="u-title-3" hover-stagger="">Best sellers</a>
                <a href="/#categories" className="u-title-3" hover-stagger="">Categories</a>
                <a href="/#ritual" className="u-title-3" hover-stagger="">The ritual</a>
                <a href="/#plan" className="u-title-3" hover-stagger="">Skin quiz</a>
              </div>
            </div>
            <div className="menu__item is-lined">
              <div className="u-small-text-1 u-fonts-50">Help</div>
              <div className="menu__links">
                <a href="/account" className="u-title-2" hover-stagger="">My account &amp; orders</a>
                <a href="/#reviews" className="u-title-2" hover-stagger="">Reviews</a>
                <a href="#footer" className="u-title-2" hover-stagger="">Shipping &amp; returns</a>
                <a href="#footer" className="u-title-2" hover-stagger="">Contact us</a>
              </div>
            </div>
            <div className="menu__item is-last">
              <div className="u-small-text-1 u-fonts-50">Social media</div>
              <div className="menu__links row">
                <a href="#footer" className="u-title-2" hover-stagger="">Instagram</a>
                <a href="#footer" className="u-title-2" hover-stagger="">Pinterest</a>
                <a href="#footer" className="u-title-2" hover-stagger="">TikTok</a>
              </div>
            </div>
            <div className="menu__item is-auth">
              <a href="/shop" className="pill" hover-stagger-wrap="">
                <div className="u-btn" hover-stagger="">Shop now</div>
              </a>
            </div>
          </nav>
        </div>
      </section>
    </>
  );
}
