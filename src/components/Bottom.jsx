import { useEffect, useState } from 'react';
import { ALL, byId, tk, FREE_SHIPPING, DELIVERY } from '../data';
import { useCart } from '../cart';
import Ph from './Ph';
import { CONTACT, phoneUrl, whatsappUrl } from '../contact';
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
              Start with <span className="it">this.</span>
            </h3>
            <div className="quiz__result">
              <Ph img={result.img} />
              <div>
                <b style={{ fontWeight: 500 }}>{result.name}</b>
                <div className="u-fonts-64" style={{ fontSize: '.85rem', marginTop: '.2rem' }}>{result.sub} · {tk(result.price)}</div>
              </div>
            </div>
            <div className="plan__btns" style={{ flexWrap: 'wrap' }}>
            <button className="pill ghost" onClick={() => window.location.assign('/skin-scan.html')}>Try a selfie check</button>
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
          <div className="u-tag dot-tag" style={{ marginBottom: '2rem' }}>Not sure where to start?</div>
          <h2 className="sec__title" data-flash="">
            Tell us about
            <br />
            your <span className="it">skin.</span>
          </h2>
          <ul className="plan__list">
            <li><Doctor /> Answer 3 quick questions and we’ll suggest a product</li>
            <li><Chat /> Or call us, and we’ll help you choose</li>
            <li><Truck /> Cash on delivery, no advance payment</li>
            <li><Leaf /> Exchange or refund within 7 days</li>
          </ul>
          <div className="plan__btns">
            <button className="pill" onClick={() => setQuiz(true)}>Take the skin quiz</button>
            <button className="pill ghost" onClick={() => notify('Call booking is coming soon. For now, try the 3-question quiz.')}>Talk to us</button>
          </div>
          <p className="plan__note">
            Everyone’s skin is different. If something doesn’t suit you, tell us within 7 days and we’ll sort it out.
          </p>
        </div>
        <div className="plan__media">
          <Ph img="studio:0" fy={0.25} alt="Model holding the Lunelle serum" />
          <div className="plan__float">
            <Ph img="base:0" />
            <div>
              <b>Takes under a minute</b>
              <small>3 questions, no sign-up</small>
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
  ['faces:1', 'Lena M.', 'Radiance dropper serum', 'I use three drops at night. After about a month my skin tone looks much more even, and it doesn’t feel sticky at all.'],
  ['faces:0', 'Hana K.', 'Velvet cleansing gel', 'It actually takes my sunscreen off and my face doesn’t feel tight afterwards. On my second tube now.'],
  ['faces:2', 'Amara O.', 'Cloud peptide cream', 'My cheeks get dry in winter. This fixed it in about a week, and it isn’t greasy.'],
  ['faces:3', 'Priya S.', 'Full glow ritual set', 'Bought it as a gift for my sister and ended up ordering one for myself too.'],
  ['faces:4', 'Saoirse B.', 'Dew radiance day oil', 'My skin is sensitive and this hasn’t caused any redness. Sunscreen goes on fine over it.'],
  ['faces:5', 'Camila R.', 'Night repair duo', 'Took a few weeks, but the lines near my eyes look softer. Delivery was quick too.'],
];

export function Reviews() {
  return (
    <section id="reviews" className="sec">
      <div className="sec__head">
        <h2 className="sec__title" data-flash="">
          What customers <span className="it">tell us.</span>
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
const FI = {
  wa: <path fill="currentColor" d="M12 2.5a9.4 9.4 0 0 0-8.1 14.2L2.6 21.5l4.9-1.3A9.4 9.4 0 1 0 12 2.5zm0 17.1a7.7 7.7 0 0 1-3.9-1.1l-.3-.2-2.9.8.8-2.8-.2-.3A7.7 7.7 0 1 1 12 19.6zm4.3-5.8c-.2-.1-1.4-.7-1.6-.8s-.4-.1-.5.1l-.7.9c-.1.2-.3.2-.5.1a6.3 6.3 0 0 1-3.1-2.7c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.7-1.7c-.2-.4-.4-.4-.5-.4h-.5a.9.9 0 0 0-.6.3 2.6 2.6 0 0 0-.8 1.9 4.5 4.5 0 0 0 .9 2.4 10.3 10.3 0 0 0 4 3.5c1.5.6 2 .7 2.8.6a2.3 2.3 0 0 0 1.5-1.1 1.9 1.9 0 0 0 .1-1.1c0-.1-.2-.2-.4-.3z" />,
  instagram: <g fill="none" stroke="currentColor" strokeWidth="1.6"><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r=".8" fill="currentColor" /></g>,
  facebook: <path fill="currentColor" d="M13.5 21v-7.5h2.6l.4-3h-3V8.6c0-.9.3-1.5 1.5-1.5h1.6V4.4c-.3 0-1.2-.1-2.3-.1-2.3 0-3.8 1.4-3.8 3.9v2.3H8v3h2.5V21z" />,
  tiktok: <path fill="currentColor" d="M16.6 3c.3 2 1.6 3.4 3.4 3.6v3c-1.3 0-2.5-.4-3.4-1v6.2A5.2 5.2 0 1 1 11.4 9.6v3.1a2.2 2.2 0 1 0 2.2 2.2V3z" />,
  youtube: <path fill="currentColor" d="M21.6 7.2a2.6 2.6 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4A2.6 2.6 0 0 0 2.4 7.2 27 27 0 0 0 2 12a27 27 0 0 0 .4 4.8 2.6 2.6 0 0 0 1.8 1.8C5.8 19 12 19 12 19s6.2 0 7.8-.4a2.6 2.6 0 0 0 1.8-1.8A27 27 0 0 0 22 12a27 27 0 0 0-.4-4.8zM10 15V9l5.2 3z" />,
  cash: <g fill="none" stroke="currentColor" strokeWidth="1.5"><rect x="2.5" y="6" width="19" height="12" rx="2" /><circle cx="12" cy="12" r="2.6" /></g>,
  truck: <g fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M2 7h11v9H2zM13 10h4l3 3v3h-7" /><circle cx="6" cy="17.5" r="1.7" /><circle cx="17" cy="17.5" r="1.7" /></g>,
  ret: <g fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"><path d="M20 12a8 8 0 1 1-2.3-5.7M20 4v4h-4" /></g>,
};
const FIcon = ({ n }) => <svg viewBox="0 0 24 24" aria-hidden="true">{FI[n]}</svg>;

const PROMISES = [
  ['cash', 'Cash on delivery'],
  ['truck', 'All 64 districts'],
  [null, `Free delivery over ${tk(FREE_SHIPPING)}`],
  ['ret', '7-day returns'],
  [null, 'Vegan & cruelty-free'],
];

const FOOT_LINKS = [
  ['Shop', [['All products', '/shop'], ['Serums', '/shop?category=Serums'], ['Moisturisers', '/shop?category=Moisturisers'], ['Sets', '/shop?category=Sets']]],
  ['Help', [['Delivery', '/terms'], ['Returns', '/terms'], ['Track my order', '/account'], ['Privacy', '/privacy']]],
  ['Company', [['Our story', '/#how'], ['Ingredients', '/#how'], ['Reviews', '/#reviews']]],
];

const SOCIAL = [['instagram', 'Instagram'], ['facebook', 'Facebook'], ['tiktok', 'TikTok'], ['youtube', 'YouTube']];

export function Footer() {
  const { notify } = useCart();
  const [email, setEmail] = useState('');
  const [openCol, setOpenCol] = useState('');
  const ribbon = (hidden) => (
    <div className="ffoot__track" aria-hidden={hidden || undefined}>
      {PROMISES.map(([ic, t]) => (
        <span key={t} className="ffoot__promise">{ic && <FIcon n={ic} />}{t}<i aria-hidden="true">✦</i></span>
      ))}
    </div>
  );
  return (
    <footer id="footer" className="ffoot">
      <div className="ffoot__ribbon">{ribbon(false)}{ribbon(true)}</div>
      <div className="ffoot__card">
        <div className="ffoot__glow" aria-hidden="true" />
        <div className="ffoot__top">
          <div className="ffoot__talk">
            <a href="/" className="ffoot__brand"><Use id="logo" className="foot__logo" />AnfiSkin</a>
            <h2 className="ffoot__title">Questions about your skin? We're a <span className="it">message</span> away.</h2>
            <p className="ffoot__sub">Real people answer, {CONTACT.hours}.</p>
            <div className="ffoot__btns">
              <a className="pill ffoot__wa" href={whatsappUrl()} target={CONTACT.whatsapp ? '_blank' : undefined} rel="noopener noreferrer">
                <FIcon n="wa" />WhatsApp
              </a>
              <a className="pill ffoot__ghost" href={phoneUrl()}>Call us</a>
            </div>
          </div>
          <form
            className="ffoot__news"
            onSubmit={(e) => {
              e.preventDefault();
              notify('Thanks! You’re on the list.');
              setEmail('');
            }}
          >
            <b>Get new launches first</b>
            <p>Restocks, new products and Eid offers. One email a month.</p>
            <div className="ffoot__row">
              <label htmlFor="news" className="sr-only">Email address</label>
              <input id="news" type="email" required placeholder="Your email address" value={email} onChange={(e) => setEmail(e.target.value)} />
              <button className="pill" type="submit">Join</button>
            </div>
            <small>No spam. Unsubscribe any time.</small>
          </form>
        </div>

        <div className="ffoot__cols">
          {FOOT_LINKS.map(([t, ls]) => {
            const open = openCol === t;
            return (
              <div key={t} className={`ffoot__col ${open ? 'open' : ''}`}>
                <button type="button" className="ffoot__h" aria-expanded={open} onClick={() => setOpenCol(open ? '' : t)}>
                  {t}<i aria-hidden="true">{open ? '–' : '+'}</i>
                </button>
                <ul>{ls.map(([l, h]) => <li key={l}><a href={h}>{l}</a></li>)}</ul>
              </div>
            );
          })}
          <div className="ffoot__col ffoot__follow">
            <div className="ffoot__h ffoot__h--static">Follow us</div>
            <p>{CONTACT.city}<br /><span>Cash on delivery nationwide</span></p>
            <div className="ffoot__soc">
              {SOCIAL.map(([k, label]) => (
                <a key={k} href={CONTACT.social[k] || '#footer'} aria-label={label} target={CONTACT.social[k] ? '_blank' : undefined} rel="noopener noreferrer">
                  <FIcon n={k} />
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="ffoot__legal">
          <span>© <span data-current-year>2026</span> AnfiSkin. All rights reserved.</span>
          <span className="ffoot__lg"><a href="/privacy">Privacy Policy</a><a href="/terms">Terms of Service</a></span>
        </div>
        <div className="ffoot__word" aria-hidden="true">anfi<span className="it">skin</span></div>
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
