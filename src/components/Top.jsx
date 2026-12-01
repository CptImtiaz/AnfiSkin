import Ph from './Ph';
import { Use } from './Icons';

export function Preloader() {
  return (
    <section className="preloader" aria-hidden="true">
      <div className="u-h1" data-counter>0</div>
      <div className="preloader__row">
        <Use id="logo" />
        <div className="preloader__spin"><Use id="spin" /></div>
      </div>
      <div className="preloader__center">
        <div className="preloader__imgs">
          {['pre:3', 'pre:0', 'pre:2', 'pre:1'].map((k) => <Ph key={k} img={k} data-pre-img="" />)}
        </div>
      </div>
    </section>
  );
}

const RING = [
  [0, 'ringa:1'], [45, 'ringa:0'], [90, 'ringb:1'], [135, 'ringa:2'],
  [180, 'ringa:3'], [225, 'ringb:0'], [270, 'ringb:3'], [315, 'ringb:2'],
];
const CHIPS = ['Serums', 'Cleansers', 'Peptide creams', 'Face oils', 'Gift sets', 'Body care'];

export function Hero() {
  return (
    <section id="hero" className="hero">
      <div className="hero__wrap">
        <div className="cell">
          <a href="/#reviews" className="hero__rating" data-hero-text="">
            <b>★</b> 4.9 average · 4,812 reviews
          </a>
        </div>
        <div className="hero__copy u-small-text-2" data-hero-text="">
          © <span data-current-year>2026</span> AnfiSkin
        </div>
        <div className="cell end">
          <a href="/#shop" className="u-small-text-2" data-hero-text="">scroll down</a>
        </div>
      </div>

      <div className="hero__slider" aria-hidden="true">
        <div className="hero__slider__wrap">
          {[0, 1].map((r) => (
            <div className="hero__row" key={r}>
              {CHIPS.map((c) => <a href="/#shop" tabIndex={-1} className="chip" key={c}>{c}</a>)}
            </div>
          ))}
          <div className="hero__fade top" />
          <div className="hero__fade bottom" />
        </div>
      </div>

      <div className="hero__carousel__wrap" aria-hidden="true">
        <div className="hero__carousel__in">
          {RING.map(([d, k]) => (
            <div className="hero__carousel__deg" data-deg={d} key={d} style={{ '--d': `${d}deg` }}>
              <div className="hero__card">
                <Ph img={k} />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="hero__center">
        <div style={{ textAlign: 'center' }}>
          <h1 className="hero__title" data-hero-text="">
            Your skin,
            <br />
            <span className="it">radiantly</span> rested.
          </h1>
          <div className="hero__cta" data-hero-cta>
            <a href="/#shop" className="pill" hover-stagger-wrap="" style={{ pointerEvents: 'auto' }}>
              <div className="u-btn" hover-stagger="">Shop best sellers</div>
            </a>
            <a href="/#plan" className="pill ghost" style={{ pointerEvents: 'auto' }}>Take the quiz</a>
          </div>
        </div>
      </div>
    </section>
  );
}
