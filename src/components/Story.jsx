import { byId, tk } from '../data';
import { useCart } from '../cart';
import Ph from './Ph';
import { Arrow, Check, Use } from './Icons';

const WORDMARKS = [
  ['a', 'glowly'], ['b', 'Kivra'], ['c', 'Noora'], ['d', 'velēn'], ['e', 'oriel.'],
  ['b', 'Maisy & Co'], ['a', 'softa'], ['c', 'Lirae'], ['d', 'dewlab'], ['e', 'petalé'],
];

export function How() {
  const phrases = [
    <>Short ingredient lists</>,
    <>Made for humid days</>,
    <>Keeps the <span className="it">glow</span></>,
  ];
  return (
    <section id="how" className="sec how">
      <div className="how__main">
        <div className="how__left">
          <div className="u-tag dot-tag">Our philosophy</div>
          <h2 className="sec__title" data-flash="">
            Skincare made
            <br />
            for our
            <br />
            <span className="it">weather.</span>
          </h2>
          <p>
            Sticky summers, dusty roads, long days in air-conditioning. We keep our formulas short: one ingredient that does the real work, a few plant extracts to keep it gentle, and nothing heavy that sits on your skin.
          </p>
        </div>
        <div className="how__right">
          {[0, 1].map((c) => (
            <div className="how__col" key={c} aria-hidden={c === 1 || undefined}>
              {phrases.map((ph, i) => (
                <div className="how__item" key={i}><div data-crawl="">{ph}</div></div>
              ))}
            </div>
          ))}
        </div>
      </div>
      <div className="how__bottom">
        <div className="u-tag">Brands we admire</div>
        <div className="marquee">
          {[0, 1].map((r) => (
            <div className="marquee__row" key={r} aria-hidden={r === 1 || undefined}>
              {WORDMARKS.map(([cls, name], i) => (
                <div className="wm" key={i}>
                  <span className={cls}>{cls === 'd' && <i />}{name}</span>
                </div>
              ))}
            </div>
          ))}
          <div className="marquee__fade r" />
          <div className="marquee__fade l" />
        </div>
      </div>
    </section>
  );
}

const CELLS = [
  ['styled:0', 1], ['studio:0'], ['styled:1'], ['life:1', 1], ['styled2:3'],
  ['ringa:1'], ['styled2:0', 1], ['life:3'], ['styled:4'], ['studio:1'],
];

export function Community() {
  const { add } = useCart();
  const hero = byId('radiance-serum');
  return (
    <section className="ai" id="community">
      <div style={{ marginTop: '-6.5rem', paddingTop: '6.5rem' }}>
        <div className="ai__top">
          <a href="/#shop" className="ai__spark" aria-label="Shop the collection">
            <Use id="spark" />
          </a>
          <div className="ai__tag dot-tag u-title-2">#AnfiGlow community</div>

          <div className="ai__grid">
            <div className="ai__input">
              <Ph img="base:0" alt={hero.name} />
              <button className="st__cap" onClick={() => add(hero.id, { openCart: true })}>
                <span>{hero.name} · {tk(hero.price)}</span><span>+</span>
              </button>
            </div>
            <div className="ai__arrow"><Arrow /></div>
            <div className="d2">
              <div className="d2__main">
                <div className="d2__head">
                  <div>
                    <b>Tagged #AnfiGlow</b>
                    <small>Photos from customers using the Radiance serum</small>
                  </div>
                  <a href="/products/radiance-serum" className="d2__gen">✦ Shop the serum</a>
                </div>
                <div className="d2__grid">
                  {CELLS.map(([k, sel], i) => (
                    <div className={`d2__cell ${sel ? 'sel' : ''}`} key={i}>
                      <Ph img={k} />
                      <span className="d2__check"><Check /></span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="ai__grid-alt" aria-hidden="true">
            <div className="ai__grid-alt__col"><Ph img="studio:1" className="t" /><Ph img="styled:0" /></div>
            <div className="ai__grid-alt__col md"><Ph img="ringa:1" /><Ph img="life:1" /></div>
            <div className="ai__grid-alt__col"><Ph img="studio:2" className="t" /><Ph img="styled2:3" /></div>
          </div>

          <div className="ai__title">
            <h3 className="u-h3" data-flash="">
              Your photos,
              <br />
              your <span className="it">glow.</span>
            </h3>
            <p className="u-body-2 u-fonts-64">
              Customers send us photos every week. Post yours with #AnfiGlow on Instagram or Facebook and you might see it here.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

const STEPS = [
  {
    cls: 's1', h: <>Step one,<br />gently <span className="it">cleanse.</span></>, n: '01',
    b: [['Low-foam gel', 'Takes off sunscreen and the day’s dust / without that tight feeling.'], ['pH 5.5', 'Skin feels soft and comfortable / after every wash.']],
    cards: [{ img: 'styled:1', w: 1, cap: 'velvet-gel' }, { img: 'base:1', pick: 1, chip: 'Best seller' }, { img: 'life:0', fy: 0.3 }, { img: 'ringa:2' }],
  },
  {
    cls: 's2', h: <>Then treat with<br />a <span className="it">serum.</span></>, n: '02',
    b: [['10% niacinamide', 'Helps with oily patches and / uneven tone over a few weeks.'], ['Three drops is enough', 'It sinks in fast, so you can / move on in a minute.']],
    cards: [{ img: 'styled:0', w: 1, cap: 'radiance-serum', chip: 'Restocked', spin: 1 }, { img: 'base:0' }, { img: 'ringa:1' }, { img: 'styled2:2' }],
  },
  {
    cls: 's3', h: <>Seal it in,<br />stay <span className="it">hydrated.</span></>, n: '03',
    b: [['Peptides and ceramides', 'Helps skin that feels dry / from AC and sun recover.'], ['Light, whipped texture', 'Rich enough for winter, / never greasy in July.']],
    cards: [{ img: 'styled2:3', w: 1, cap: 'cloud-cream' }, { img: 'ringb:0', pick: 1, chip: 'Fan favourite' }, { img: 'styled2:1' }, { img: 'life:2', fy: 0.35, pick: 1, chip: 'New' }],
  },
  {
    cls: 's4', h: <>Glow by day,<br />stay <span className="it">protected.</span></>, n: '04',
    b: [['Day oil with vitamin E', 'Two drops before sunscreen / for a soft, healthy shine.'], ['Works under sunscreen', 'No pilling, and no oily / shine by lunchtime.']],
    cards: [{ img: 'life:3', w: 1, cap: 'dew-oil' }, { img: 'studio:1', fy: 0.2 }, { img: 'base:3' }, { img: 'pre:1', fy: 0.3 }],
  },
];

const lines = (t) => t.split(' / ').flatMap((s, i) => (i ? [<br key={i} />, s] : [s]));

export function Ritual() {
  const { add } = useCart();
  return (
    <section className="list" id="ritual">
      <div className="list__head">
        <h2 className="sec__title" data-flash="">
          A four-step <span className="it">ritual.</span>
        </h2>
        <p className="u-body-2 u-fonts-64" style={{ maxWidth: '24rem' }}>
          Four steps, about ten minutes, morning and night. Scroll down to see how they fit together, or get all three main products in one set for ৳3,650.
        </p>
      </div>
      <div className="list__wrap">
        <div className="list__main__wrap">
          {STEPS.map((s) => (
            <div className="list__main__slide" key={s.n}>
              <div className="list__main__content__wrap">
                <div className={`list__main__content ${s.cls}`}>
                  <div className="st__top">
                    <div className="st__title">
                      <h3 className="st__h" data-flash-stb="">{s.h}</h3>
                      <div className="st__num" data-flash-stb="">{s.n}</div>
                    </div>
                    <div className="st__info">
                      {s.b.map(([tag, p]) => (
                        <div key={tag}>
                          <div className="st__tag">{tag}</div>
                          <p className="st__p">{lines(p)}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="st__row">
                    {s.cards.map((c, i) => {
                      const prod = c.cap && byId(c.cap);
                      return (
                        <div className={`st__card ${c.w ? 'w' : ''} ${c.pick ? 'pick' : ''}`} key={i}>
                          <Ph img={c.img} fy={c.fy} />
                          {c.chip && (
                            <span className={`st__chip ${c.spin ? 'spin' : ''}`}>
                              {c.spin && <Use id="spin" />}
                              {c.chip}
                            </span>
                          )}
                          {prod && (
                            <button className="st__cap" onClick={() => add(prod.id, { openCart: true })}>
                              <span>{prod.name} · {tk(prod.price)}</span>
                              <span>Add +</span>
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
