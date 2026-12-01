import { useEffect, useState } from 'react';
import { ALL, byId, tk, FREE_SHIPPING, DELIVERY } from '../data';
import { useCart } from '../cart';
import Ph from './Ph';
import { Bag, Chat, Close, Doctor, Leaf, Truck, Use } from './Icons';

/* ---------- Skin quiz ---------- */
const QUESTIONS = [
  { q: 'How does your skin feel by midday?', a: [['Tight or flaky', 'dry'], ['Shiny in the T-zone', 'oily'], ['A bit of both', 'combo'], ['Comfortable', 'normal']] },
  { q: 'What would you most like to change?', a: [['Dullness', 'glow'], ['Visible pores', 'pores'], ['Fine lines', 'lines'], ['Redness', 'calm']] },
  { q: 'How many steps do you want?', a: [['Just one', 1], ['Two or three', 3], ['The full ritual', 4], ['Surprise me', 4]] },
];

function pick(ans) {
  if (ans[2] >= 4) return 'glow-ritual';
  if (ans[1] === 'pores' || ans[0] === 'oily') return ans[2] === 1 ? 'velvet-gel' : 'hydra-pair';
  if (ans[1] === 'lines' || ans[0] === 'dry') return ans[2] === 1 ? 'cloud-cream' : 'night-repair';
  return ans[2] === 1 ? 'radiance-serum' : 'night-repair';
}

function Quiz({ onClose }) {
  const [ans, setAns] = useState([]);
  const { add } = useCart();
  const step = ans.length;
  const done = step === QUESTIONS.length;
  const result = done && byId(pick(ans));

  useEffect(() => {
    const k = (e) => e.key === 'Escape' && onClose();
    addEventListener('keydown', k);
    return () => removeEventListener('keydown', k);
  }, [onClose]);

  return (
    <div className="quiz" role="dialog" aria-modal="true" aria-labelledby="quiz-title" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="quiz__card">
        <button className="round quiz__close" onClick={onClose} aria-label="Close quiz"><Close /></button>
        <div className="u-small-text-2 u-fonts-50">{done ? 'Your match' : `Question ${step + 1} of ${QUESTIONS.length}`}</div>
        <div className="quiz__bar"><i style={{ width: `${(step / QUESTIONS.length) * 100}%` }} /></div>
        {!done ? (
          <>
            <h3 id="quiz-title" className="u-title-3" style={{ fontSize: '1.9rem', lineHeight: 1.15, letterSpacing: '-.05rem' }}>{QUESTIONS[step].q}</h3>
            <div className="quiz__opts">
              {QUESTIONS[step].a.map(([label, v]) => (
                <button key={label} onClick={() => setAns([...ans, v])}>{label}</button>
              ))}
            </div>
          </>
        ) : (
          <>
            <h3 id="quiz-title" className="u-title-3" style={{ fontSize: '1.9rem', lineHeight: 1.15, letterSpacing: '-.05rem' }}>
              Your skin will love <span className="it">this.</span>
            </h3>
            <div className="quiz__result">
              <Ph img={result.img} />
              <div>
                <b style={{ fontWeight: 500 }}>{result.name}</b>
                <div className="u-fonts-64" style={{ fontSize: '.85rem', marginTop: '.2rem' }}>{result.sub} · {tk(result.price)}</div>
              </div>
            </div>
            <div className="plan__btns">
              <button className="pill" onClick={() => { add(result.id, { openCart: true }); onClose(); }}>Add to bag</button>
              <button className="pill ghost" onClick={() => setAns([])}>Start over</button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export function Plan() {
  const [quiz, setQuiz] = useState(false);
  const { notify } = useCart();
  return (
    <section id="plan" className="sec">
      <div className="plan">
        <div>
          <div className="u-tag dot-tag" style={{ marginBottom: '2rem' }}>Personalised skincare</div>
          <h2 className="sec__title" data-flash="">
            Glow with a plan
            <br />
            made just for <span className="it">you.</span>
          </h2>
          <ul className="plan__list">
            <li><Doctor /> Free 15-minute video consult with a skin therapist</li>
            <li><Chat /> A routine built for your skin type, goals and budget</li>
            <li><Truck /> Refills every 8 weeks, skip or cancel anytime</li>
            <li><Leaf /> Save 15% on every subscription order</li>
          </ul>
          <div className="plan__btns">
            <button className="pill" onClick={() => setQuiz(true)}>Take the skin quiz</button>
            <button className="pill ghost" onClick={() => notify('Consult booking opens soon. We’ll email you.')}>Book a free consult</button>
          </div>
          <p className="plan__note">
            *In a 4-week consumer study of 112 participants using the full ritual twice daily, 91% said their skin looked more radiant.
          </p>
        </div>
        <div className="plan__media">
          <Ph img="studio:0" fy={0.25} alt="Model holding the Lunelle serum" />
          <div className="plan__float">
            <Ph img="base:0" />
            <div>
              <b>Matched in 60 seconds</b>
              <small>3 questions · no sign-up</small>
            </div>
          </div>
        </div>
      </div>
      {quiz && <Quiz onClose={() => setQuiz(false)} />}
    </section>
  );
}

/* ---------- Reviews ---------- */
export const REVIEWS = [
  ['faces:1', 'Lena M.', 'Radiance dropper serum', 'My skin hasn’t looked this even in years. Three drops at night and I wake up glowing.'],
  ['faces:0', 'Hana K.', 'Velvet cleansing gel', 'Finally a cleanser that takes off sunscreen without leaving my face tight. Already on my second tube.'],
  ['faces:2', 'Amara O.', 'Cloud peptide cream', 'Rich but never greasy. My dry patches were gone by the end of the first week.'],
  ['faces:3', 'Priya S.', 'Full glow ritual set', 'The set is a lovely gift and an even better routine. Everything layers beautifully.'],
  ['faces:4', 'Saoirse B.', 'Dew radiance day oil', 'Sensitive, freckly skin here, and zero redness. It sits perfectly under my SPF.'],
  ['faces:5', 'Camila R.', 'Night repair duo', 'I noticed softer lines around my eyes after a month. The packaging is gorgeous too.'],
];

export function Reviews() {
  return (
    <section id="reviews" className="sec">
      <div className="sec__head">
        <h2 className="sec__title" data-flash="">
          Loved by <span className="it">real</span> skin.
        </h2>
        <div className="score">
          <b>4.9</b>
          <div>
            <div className="stars" style={{ fontSize: '1rem' }}>★★★★★</div>
            <div className="u-fonts-64" style={{ fontSize: '.9rem', marginTop: '.3rem' }}>from 4,812 verified reviews</div>
          </div>
        </div>
      </div>
      <div className="reviews">
        {REVIEWS.map(([img, who, prod, q]) => (
          <figure className="review" key={who}>
            <div>
              <div className="stars" aria-label="5 out of 5 stars">★★★★★</div>
              <q style={{ display: 'block', marginTop: '1rem' }}>{q}</q>
            </div>
            <figcaption className="review__who">
              <Ph img={img} />
              <div>
                <b>{who}</b>
                <small>Verified buyer · {prod}</small>
              </div>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}

/* ---------- Footer ---------- */
export function Footer() {
  const { notify } = useCart();
  const [email, setEmail] = useState('');
  return (
    <footer id="footer" className="foot">
      <div className="foot__news">
        <h2 className="sec__title foot__title">
          Get 10% off your
          <br />
          first <span className="it">ritual.</span>
        </h2>
        <form
          className="foot__form"
          onSubmit={(e) => {
            e.preventDefault();
            notify('Welcome! Your code GLOW10 is on its way.');
            setEmail('');
          }}
        >
          <label htmlFor="news" className="sr-only">Email address</label>
          <input id="news" type="email" required placeholder="Your email address" value={email} onChange={(e) => setEmail(e.target.value)} />
          <button className="pill" type="submit">Subscribe</button>
        </form>
      </div>
      <div className="foot__cols">
        <div>
          <a href="/" style={{ display: 'inline-flex', alignItems: 'center', gap: '.6rem', fontSize: '1.45rem', fontWeight: 500, letterSpacing: '-.04rem' }}>
            <Use id="logo" className="foot__logo" />
            AnfiSkin
          </a>
          <p className="u-fonts-64" style={{ marginTop: '1rem', maxWidth: '20rem', fontSize: '.95rem', lineHeight: 1.45 }}>
            Clean, dermatologist-tested skincare made in small batches. Vegan, cruelty-free and refillable.
          </p>
        </div>
        {[
          ['Shop', [['All products', '/shop'], ['Serums', '/shop?category=Serums'], ['Moisturisers', '/shop?category=Moisturisers'], ['Sets', '/shop?category=Sets']]],
          ['Help', [['Delivery', '/terms'], ['Returns', '/terms'], ['Privacy', '/privacy'], ['My account', '/account']]],
          ['Company', [['Our story', '/#how'], ['Ingredients', '/#how'], ['Reviews', '/#reviews'], ['Journal', '#footer']]],
        ].map(([t, ls]) => (
          <div key={t}>
            <div className="u-small-text-1 u-fonts-50">{t}</div>
            <ul>{ls.map(([l, h]) => <li key={l}><a href={h}>{l}</a></li>)}</ul>
          </div>
        ))}
      </div>
      <div className="foot__big" aria-hidden="true">anfi<span className="it">skin</span></div>
      <div className="foot__legal u-small-text-1 u-fonts-50">
        <span>© <span data-current-year>2026</span> AnfiSkin. All rights reserved.</span>
        <span><a href="/privacy">Privacy Policy</a> · <a href="/terms">Terms of Service</a></span>
      </div>
    </footer>
  );
}

/* ---------- Cart drawer ---------- */
export function CartDrawer() {
  const { lines, count, subtotal, setQty, open, setOpen, add } = useCart();
  const left = Math.max(0, FREE_SHIPPING - subtotal);
  const upsell = ALL.find((p) => !lines.some((l) => l.id === p.id) && p.price <= 1650);

  useEffect(() => {
    if (!open) return;
    const k = (e) => e.key === 'Escape' && setOpen(false);
    addEventListener('keydown', k);
    return () => removeEventListener('keydown', k);
  }, [open, setOpen]);

  return (
    <>
      <div className={`scrim ${open ? 'open' : ''}`} onClick={() => setOpen(false)} />
      <aside className={`cart ${open ? 'open' : ''}`} aria-label="Shopping bag" aria-hidden={!open}>
        <div className="cart__head">
          <h2 className="u-title-3">Your bag <span className="u-fonts-50">({count})</span></h2>
          <button className="round" onClick={() => setOpen(false)} aria-label="Close bag"><Close /></button>
        </div>
        {lines.length > 0 && (
          <div className="cart__ship">
            {left > 0 ? <>You’re <b>{tk(left)}</b> away from free delivery</> : <>You’ve unlocked <b>free delivery</b> ✦</>}
            <div className="quiz__bar"><i style={{ width: `${Math.min(100, (subtotal / FREE_SHIPPING) * 100)}%` }} /></div>
          </div>
        )}
        {lines.length === 0 ? (
          <div className="cart__empty">
            <span style={{ width: '2.5rem', display: 'inline-flex' }}><Bag /></span>
            <p>Your bag is empty, but your glow doesn’t have to be.</p>
            <a href="/#shop" className="pill" onClick={() => setOpen(false)}>Shop best sellers</a>
          </div>
        ) : (
          <>
            <div className="cart__items">
              {lines.map(({ id, qty }) => {
                const p = byId(id);
                return (
                  <div className="cart__item" key={id}>
                    <Ph img={p.img} />
                    <div className="cart__item__body">
                      <div>
                        <div className="cart__item__top"><span>{p.name}</span><span>{tk(p.price * qty)}</span></div>
                        <small>{p.size} · {p.sub}</small>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div className="qty">
                          <button onClick={() => setQty(id, qty - 1)} aria-label={`Decrease ${p.name}`}>−</button>
                          <span>{qty}</span>
                          <button onClick={() => setQty(id, qty + 1)} aria-label={`Increase ${p.name}`}>+</button>
                        </div>
                        <button className="link-btn" onClick={() => setQty(id, 0)}>Remove</button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
            {upsell && (
              <div className="cart__upsell">
                <div className="u-small-text-2 u-fonts-50" style={{ marginBottom: '.5rem' }}>Pairs well with</div>
                <div className="cart__item">
                  <Ph img={upsell.img} />
                  <div className="cart__item__body" style={{ justifyContent: 'center' }}>
                    <div className="cart__item__top"><span>{upsell.name}</span></div>
                    <small>{tk(upsell.price)}</small>
                  </div>
                  <button className="round" onClick={() => add(upsell.id)} aria-label={`Add ${upsell.name}`}>+</button>
                </div>
              </div>
            )}
            <div className="cart__foot">
              <div className="cart__row"><span className="u-fonts-64">Subtotal</span><span>{tk(subtotal)}</span></div>
              <div className="cart__row"><span className="u-fonts-64">Delivery</span><span>{left > 0 ? `${tk(DELIVERY.inside)} Dhaka · ${tk(DELIVERY.outside)} outside` : 'Free'}</span></div>
              <div className="cart__row total"><span>Subtotal</span><span>{tk(subtotal)}</span></div>
              <a href="/checkout" className="pill" style={{ width: '100%' }} onClick={() => setOpen(false)}>Checkout · Cash on delivery</a>
            </div>
          </>
        )}
      </aside>
    </>
  );
}

export function Toast() {
  const { toast } = useCart();
  const [last, setLast] = useState('');
  useEffect(() => { if (toast) setLast(toast); }, [toast]);
  return <div className={`toast ${toast ? 'show' : ''}`} role="status" aria-live="polite">{toast || last}</div>;
}
