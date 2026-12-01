import { useState } from 'react';
import { PRODUCTS, SETS, tk, productUrl } from '../data';
import { useCart } from '../cart';
import Ph from './Ph';
import { Bag, Check, Leaf, Refresh, Shield, Truck } from './Icons';

export function ProductCard({ p }) {
  const { add } = useCart();
  const [done, setDone] = useState(false);
  const onAdd = () => {
    add(p.id);
    setDone(true);
    setTimeout(() => setDone(false), 1600);
  };
  return (
    <article className="pcard">
      <div className="pcard__label">
        <b>{p.label}</b>
        <span>{p.sub}</span>
      </div>
      <div className="pcard__media">
        <a href={productUrl(p.id)} className="pcard__link" aria-label={`View ${p.name}`}>
          <Ph img={p.img} className="main" alt={p.name} />
          <Ph img={p.alt} className="alt" />
        </a>
        {p.compare && <span className="pcard__badge">−{Math.round((1 - p.price / p.compare) * 100)}%</span>}
        <button className={`pcard__add ${done ? 'done' : ''}`} onClick={onAdd} aria-label={`Add ${p.name} to bag`}>
          {done ? <><span style={{ width: '.8rem', display: 'inline-flex' }}><Check /></span> Added</> : <><span style={{ width: '1rem', display: 'inline-flex' }}><Bag /></span> Add to bag<span className="price">&nbsp;· {tk(p.price)}</span></>}
        </button>
      </div>
      <div className="pcard__info">
        <h3 className="pcard__name"><a href={productUrl(p.id)}>{p.name}</a></h3>
        <div className="pcard__meta">
          <span>{tk(p.price)}</span>
          {p.compare && <s>{tk(p.compare)}</s>}
          <span aria-hidden="true">·</span>
          <span>{p.size}</span>
        </div>
        <div className="pcard__meta">
          <span className="stars" aria-label={`Rated ${p.rating} out of 5`}>★★★★★</span>
          <span>{p.rating} ({p.reviews.toLocaleString('en')})</span>
        </div>
      </div>
    </article>
  );
}

export default function Shop() {
  const [tab, setTab] = useState('best');
  const items = tab === 'best' ? PRODUCTS : SETS;
  return (
    <section id="shop" className="sec">
      <h2 className="sr-only">{tab === 'best' ? 'Best sellers' : 'Sets'}</h2>
      <div className="sec__head">
        <div className="tabs" role="tablist" aria-label="Shop collections">
          <button role="tab" aria-selected={tab === 'best'} onClick={() => setTab('best')}>best sellers</button>
          <button role="tab" aria-selected={tab === 'sets'} onClick={() => setTab('sets')}>sets</button>
        </div>
        <p className="u-body-2 u-fonts-64" style={{ maxWidth: '22rem' }}>
          Four formulas that work on their own and even better together. Light enough for Dhaka summers, gentle enough for every day.
        </p>
      </div>
      <div className="shop-grid swap" key={tab} role="tabpanel">
        {items.map((p) => <ProductCard key={p.id} p={p} />)}
      </div>
      <div className="shop-more">
        <a href="/shop" className="pill ghost">View all products →</a>
      </div>
      <div className="perks">
        <div className="perk"><Truck /> Free delivery over ৳3,000</div>
        <div className="perk"><Refresh /> Cash on delivery</div>
        <div className="perk"><Leaf /> Vegan &amp; cruelty-free</div>
        <div className="perk"><Shield /> Dermatologist tested</div>
      </div>
    </section>
  );
}
