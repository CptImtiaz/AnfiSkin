import { useEffect, useMemo, useState } from 'react';
import { ALL, CATS, CONCERNS, FREE_SHIPPING, byId, productUrl, tk } from '../data';
import { ProductCard } from './Shop';
import Ph from './Ph';
import { Leaf, Refresh, Shield, Truck } from './Icons';

const SORTS = [
  ['popular', 'Most popular'],
  ['rating', 'Top rated'],
  ['price-asc', 'Price: low to high'],
  ['price-desc', 'Price: high to low'],
];

const readQuery = () => {
  const q = new URLSearchParams(location.search);
  const cat = CATS.includes(q.get('category')) ? q.get('category') : 'All';
  const concern = CONCERNS.some(([k]) => k === q.get('concern')) ? q.get('concern') : '';
  const sort = SORTS.some(([k]) => k === q.get('sort')) ? q.get('sort') : 'popular';
  return { cat, concern, sort };
};

/** Promo tile shown inside the grid (links to the full ritual set). */
function RitualTile() {
  const set = byId('glow-ritual');
  return (
    <a href={productUrl(set.id)} className="promo-tile">
      <Ph img="styled2:0" sizes="(max-width: 767px) 100vw, 50vw" />
      <div className="promo-tile__body">
        <span className="u-small-text-2">The full ritual</span>
        <b>Cleanse, treat, hydrate.<br />Save {tk(set.compare - set.price)} on the set.</b>
        <span className="promo-tile__sub">Cleanser, serum and cream in full sizes, packed in a gift box.</span>
        <span className="promo-tile__cta">Shop the set · {tk(set.price)} →</span>
      </div>
    </a>
  );
}

export default function ShopAll() {
  const [{ cat, concern, sort }, setState] = useState(readQuery);

  useEffect(() => {
    document.title = 'AnfiSkin: All products';
    document.querySelector('meta[name="description"]')?.setAttribute(
      'content',
      'Shop every AnfiSkin serum, cleanser, moisturiser, face oil and set. Cash on delivery across Bangladesh.'
    );
  }, []);

  // Keep the filters in the address so a filtered view can be shared or bookmarked.
  useEffect(() => {
    const q = new URLSearchParams();
    if (cat !== 'All') q.set('category', cat);
    if (concern) q.set('concern', concern);
    if (sort !== 'popular') q.set('sort', sort);
    const next = `/shop${q.toString() ? `?${q}` : ''}`;
    if (location.pathname + location.search !== next) history.replaceState(null, '', next);
  }, [cat, concern, sort]);

  const set = (patch) => setState((s) => ({ ...s, ...patch }));

  const counts = useMemo(
    () => Object.fromEntries(['All', ...CATS].map((c) => [c, ALL.filter((p) => c === 'All' || p.cat === c).length])),
    []
  );

  const items = useMemo(() => {
    const list = ALL.filter((p) => (cat === 'All' || p.cat === cat) && (!concern || p.concerns.includes(concern)));
    const by = {
      popular: (a, b) => b.reviews - a.reviews,
      rating: (a, b) => b.rating - a.rating || b.reviews - a.reviews,
      'price-asc': (a, b) => a.price - b.price,
      'price-desc': (a, b) => b.price - a.price,
    }[sort];
    return [...list].sort(by);
  }, [cat, concern, sort]);

  const showPromo = cat === 'All' && !concern && items.length > 4;
  const filtered = cat !== 'All' || concern;

  return (
    <section className="shopall">
      <nav className="pdp__crumbs u-small-text-1" aria-label="Breadcrumb">
        <a href="/">Home</a><span aria-hidden="true">/</span><span aria-current="page">All products</span>
      </nav>

      <header className="shopall__head">
        <div>
          <h1 className="sec__title">All <span className="it">products.</span></h1>
          <p className="u-fonts-64 shopall__intro">
            Everything we make, in one place. Pay cash when your order arrives, and delivery is free over {tk(FREE_SHIPPING)}.
          </p>
        </div>
      </header>

      <div className="shopall__bar">
        <div className="shopall__cats" role="tablist" aria-label="Category">
          {['All', ...CATS].map((c) => (
            <button key={c} role="tab" aria-selected={cat === c} onClick={() => set({ cat: c })}>
              {c} <span>{counts[c]}</span>
            </button>
          ))}
        </div>
        <label className="shopall__sort">
          <span className="u-small-text-1 u-fonts-50">Sort</span>
          <select value={sort} onChange={(e) => set({ sort: e.target.value })}>
            {SORTS.map(([k, l]) => <option key={k} value={k}>{l}</option>)}
          </select>
        </label>
      </div>

      <div className="shopall__concerns" aria-label="Skin concern">
        <span className="u-small-text-1 u-fonts-50">Skin concern</span>
        {CONCERNS.map(([k, l]) => (
          <button key={k} className={`chip ${concern === k ? 'on' : ''}`} aria-pressed={concern === k} onClick={() => set({ concern: concern === k ? '' : k })}>
            {l}
          </button>
        ))}
        {filtered && (
          <button className="link-btn" onClick={() => set({ cat: 'All', concern: '' })}>Clear filters</button>
        )}
      </div>

      <p className="u-small-text-1 u-fonts-50 shopall__count" aria-live="polite">
        {items.length} {items.length === 1 ? 'product' : 'products'}
      </p>

      <h2 className="sr-only">Products</h2>
      {items.length ? (
        <div className="shop-grid swap" key={`${cat}-${concern}-${sort}`}>
          {items.map((p, i) => [
            showPromo && i === 0 ? <RitualTile key="promo" /> : null,
            <ProductCard key={p.id} p={p} />,
          ])}
        </div>
      ) : (
        <div className="shopall__empty">
          <p>Nothing matches that combination. Try another filter.</p>
          <button className="pill ghost" onClick={() => set({ cat: 'All', concern: '' })}>Show all products</button>
        </div>
      )}

      <div className="perks">
        <div className="perk"><Truck /> Free delivery over {tk(FREE_SHIPPING)}</div>
        <div className="perk"><Refresh /> Cash on delivery</div>
        <div className="perk"><Leaf /> Vegan &amp; cruelty-free</div>
        <div className="perk"><Shield /> Dermatologist tested</div>
      </div>
    </section>
  );
}
