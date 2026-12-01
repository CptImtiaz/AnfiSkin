import { useEffect, useRef, useState } from 'react';
import { ALL, PRODUCTS, SETS, byId, tk, FREE_SHIPPING, DELIVERY } from '../data';
import { useCart } from '../cart';
import Ph from './Ph';
import { ProductCard } from './Shop';
import { REVIEWS } from './Bottom';
import { Bag, Check, Leaf, Refresh, Truck } from './Icons';

const setMeta = (title, description) => {
  document.title = title;
  document.querySelector('meta[name="description"]')?.setAttribute('content', description);
};

function Gallery({ p }) {
  const [active, setActive] = useState(0);
  const track = useRef(null);

  // Mobile: the track is a horizontal scroll-snap strip; keep the dots in sync.
  const onScroll = () => {
    const el = track.current;
    setActive(Math.round(el.scrollLeft / el.clientWidth));
  };
  const go = (i) => {
    setActive(i);
    const el = track.current;
    if (el && el.scrollWidth > el.clientWidth + 1) el.scrollTo({ left: i * el.clientWidth, behavior: 'smooth' });
  };

  return (
    <div className="pdp__gallery">
      <div className="pdp__thumbs" role="tablist" aria-label="Product images">
        {p.gallery.map((k, i) => (
          <button key={k} role="tab" aria-selected={i === active} aria-label={`Image ${i + 1}`} onClick={() => go(i)}>
            <Ph img={k} sizes="5rem" />
          </button>
        ))}
      </div>
      <div className="pdp__stage">
        <div className="pdp__track" ref={track} onScroll={onScroll} tabIndex={0} aria-label={`${p.name} photos, swipe or use arrow keys`}>
          {p.gallery.map((k, i) => (
            <div key={k} className={`pdp__slide ${i === active ? 'on' : ''}`}>
              <Ph img={k} alt={i === 0 ? p.name : ''} priority={i === 0} sizes="(max-width: 991px) 100vw, 50vw" />
            </div>
          ))}
        </div>
        {p.compare && <span className="pcard__badge">−{Math.round((1 - p.price / p.compare) * 100)}%</span>}
        <div className="pdp__dots" aria-hidden="true">
          {p.gallery.map((k, i) => <i key={k} className={i === active ? 'on' : ''} />)}
        </div>
      </div>
    </div>
  );
}

function Accordion({ title, children, open }) {
  return (
    <details className="pdp__acc" open={open}>
      <summary>
        {title}
        <span aria-hidden="true" />
      </summary>
      <div className="pdp__acc__body">{children}</div>
    </details>
  );
}

export default function ProductPage({ id }) {
  const p = byId(id);
  const { add, subtotal } = useCart();
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const [showBar, setShowBar] = useState(false);
  const buyRef = useRef(null);

  useEffect(() => {
    setQty(1);
    if (p) setMeta(`AnfiSkin: ${p.name}`, `${p.short} ${tk(p.price)}. Cash on delivery across Bangladesh, free delivery over ${tk(FREE_SHIPPING)}.`);
    else setMeta('AnfiSkin: Product not found', 'This product could not be found.');
  }, [p]);

  // Sticky mobile add-to-bag bar appears once the main button scrolls away.
  useEffect(() => {
    const el = buyRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setShowBar(!e.isIntersecting && e.boundingClientRect.top < 0));
    io.observe(el);
    return () => io.disconnect();
  }, [id]);

  if (!p) {
    return (
      <section className="pdp pdp--missing">
        <h1 className="sec__title">We couldn’t find <span className="it">that.</span></h1>
        <p className="u-fonts-64">The product may have moved or sold out.</p>
        <a href="/#shop" className="pill">Back to the shop</a>
      </section>
    );
  }

  const isSet = SETS.includes(p);
  const addToBag = () => {
    add(p.id, { openCart: true, qty });
    setAdded(true);
    setTimeout(() => setAdded(false), 1800);
  };
  const left = Math.max(0, FREE_SHIPPING - subtotal);
  const related = (isSet ? [...SETS, ...PRODUCTS] : [...PRODUCTS, SETS[0]]).filter((x) => x.id !== p.id).slice(0, 4);
  // This product's reviews first, topped up with others so the row is full.
  const shownReviews = [...REVIEWS.filter((r) => r[2] === p.name), ...REVIEWS.filter((r) => r[2] !== p.name)].slice(0, 3);

  return (
    <>
      <section className="pdp" aria-labelledby="pdp-title">
        <nav className="pdp__crumbs u-small-text-1" aria-label="Breadcrumb">
          <a href="/">Home</a>
          <span aria-hidden="true">/</span>
          <a href="/#shop">{isSet ? 'Sets' : 'Best sellers'}</a>
          <span aria-hidden="true">/</span>
          <span aria-current="page">{p.name}</span>
        </nav>

        <div className="pdp__main">
          <Gallery p={p} key={p.id} />

          <div className="pdp__info">
            <div className="pdp__label u-small-text-2">{p.label} · {p.sub}</div>
            <h1 id="pdp-title" className="pdp__title">{p.name}</h1>
            <a href="#pdp-reviews" className="pdp__rating">
              <span className="stars" aria-hidden="true">★★★★★</span>
              {p.rating} · {p.reviews.toLocaleString('en')} reviews
            </a>
            <div className="pdp__price">
              <b>{tk(p.price)}</b>
              {p.compare && <s>{tk(p.compare)}</s>}
              <span className="u-fonts-50">{p.size}</span>
            </div>
            <p className="pdp__short">{p.short}</p>

            <div className="pdp__tags">
              {p.tags.map((t) => <span key={t} className="chip">{t}</span>)}
            </div>

            <div className="pdp__buy" ref={buyRef}>
              <div className="qty qty--lg" aria-label="Quantity">
                <button onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="Decrease quantity">−</button>
                <span aria-live="polite">{qty}</span>
                <button onClick={() => setQty((q) => Math.min(9, q + 1))} aria-label="Increase quantity">+</button>
              </div>
              <button className={`pill pdp__add ${added ? 'done' : ''}`} onClick={addToBag}>
                {added ? <><Check /> Added to bag</> : <><Bag /> Add to bag · {tk(p.price * qty)}</>}
              </button>
            </div>
            <div className="pdp__ship u-small-text-1 u-fonts-64">
              {left > 0 ? <>Add {tk(left)} more for free delivery.</> : <>Your order ships free.</>} Pay cash when it arrives. We send orders out within 1 to 2 days.
            </div>

            <ul className="pdp__perks">
              <li><Truck /> Free delivery over {tk(FREE_SHIPPING)}</li>
              <li><Refresh /> Cash on delivery</li>
              <li><Leaf /> Vegan &amp; cruelty-free</li>
            </ul>

            <div className="pdp__accs">
              <Accordion title="Description" open>
                <p>{p.desc}</p>
              </Accordion>
              <Accordion title={isSet ? 'What’s inside' : 'Key ingredients'}>
                <ul className="pdp__ingr">
                  {p.ingredients.map(([n, d]) => (
                    <li key={n}><b>{n}</b><span>{d}</span></li>
                  ))}
                </ul>
              </Accordion>
              <Accordion title="How to use">
                <p>{p.how}</p>
              </Accordion>
              <Accordion title="Shipping & returns">
                <p>
                  Cash on delivery across Bangladesh. Delivery is {tk(DELIVERY.inside)} inside Dhaka city (1 to 2 days) and{' '}
                  {tk(DELIVERY.outside)} everywhere else (2 to 4 days), and free on orders over {tk(FREE_SHIPPING)}. Open and check your parcel when it
                  arrives. If something isn't right, tell us within 7 days and we'll exchange it or give your money back.
                </p>
              </Accordion>
            </div>
          </div>
        </div>
      </section>

      <section className="sec pdp__more">
        <div className="sec__head">
          <h2 className="sec__title">Goes well <span className="it">with.</span></h2>
          <a href="/#ritual" className="pill ghost">See the four steps</a>
        </div>
        <div className="shop-grid">
          {related.map((r) => <ProductCard key={r.id} p={r} />)}
        </div>
      </section>

      <section id="pdp-reviews" className="sec">
        <div className="sec__head">
          <h2 className="sec__title">What customers <span className="it">say.</span></h2>
          <div className="score">
            <b>{p.rating}</b>
            <div>
              <div className="stars" style={{ fontSize: '1rem' }}>★★★★★</div>
              <div className="u-fonts-64" style={{ fontSize: '.9rem', marginTop: '.3rem' }}>
                from {p.reviews.toLocaleString('en')} verified reviews
              </div>
            </div>
          </div>
        </div>
        <div className="reviews">
          {shownReviews.map(([img, who, prod, q]) => (
            <figure className="review" key={who}>
              <div>
                <div className="stars" aria-label="5 out of 5 stars">★★★★★</div>
                <q style={{ display: 'block', marginTop: '1rem' }}>{q}</q>
              </div>
              <figcaption className="review__who">
                <Ph img={img} sizes="4rem" />
                <div>
                  <b>{who}</b>
                  <small>Verified buyer · {prod}</small>
                </div>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      <div className={`pdp__bar ${showBar ? 'show' : ''}`} aria-hidden={!showBar}>
        <Ph img={p.img} sizes="3rem" />
        <div className="pdp__bar__txt">
          <b>{p.name}</b>
          <small>{tk(p.price)}</small>
        </div>
        <button className="pill" onClick={addToBag} tabIndex={showBar ? 0 : -1}>Add to bag</button>
      </div>
    </>
  );
}

export const productIds = ALL.map((p) => p.id);
