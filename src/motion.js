import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import SplitType from 'split-type';

gsap.registerPlugin(ScrollTrigger);

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const store = {
  get(k) { try { return localStorage.getItem(k); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch { /* storage unavailable */ } },
};
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** True until the first page view has been handled (preloader runs at most once per load). */
let firstView = true;

const hidePreloader = () => {
  const pre = $('.preloader');
  if (pre) pre.style.display = 'none';
  document.documentElement.classList.remove('is-loading');
};

/** Wrap every word in a span, keeping nested markup (italics, <br>) intact. */
function splitWords(el, cls) {
  if (el.dataset.split) return $$(`.${cls}`, el);
  el.dataset.split = '1';
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  const words = [];
  nodes.forEach((node) => {
    const faded = !!node.parentElement.closest('.u-fonts-50');
    const frag = document.createDocumentFragment();
    node.textContent.split(/(\s+)/).forEach((piece) => {
      if (!piece) return;
      if (/^\s+$/.test(piece)) return frag.appendChild(document.createTextNode(piece));
      const span = document.createElement('span');
      span.className = cls;
      span.dataset.finalOpacity = faded ? '.5' : '1';
      span.textContent = piece;
      frag.appendChild(span);
      words.push(span);
    });
    node.parentNode.replaceChild(frag, node);
  });
  return words;
}

const flashColors = () => {
  const cs = getComputedStyle(document.body);
  return [cs.getPropertyValue('--flash-a').trim(), cs.getPropertyValue('--flash-b').trim()];
};

/** Letter-roll hover on [hover-stagger] labels inside `root` (each element set up once). */
function hoverStagger(root = document) {
  if (reduced()) return;
  $$('[hover-stagger]:not([data-hs])', root).forEach((el) => {
    el.dataset.hs = '1';
    const target = el.closest('[hover-stagger-wrap]') || el;
    const cs = getComputedStyle(el);
    if (cs.position === 'static') el.style.position = 'relative';
    if (cs.display === 'inline') el.style.display = 'inline-block';
    el.style.overflow = 'hidden';
    el.style.webkitMaskImage = el.style.maskImage = 'linear-gradient(#000 0 0)';
    el.style.webkitMaskSize = el.style.maskSize = '100% 70%';
    el.style.webkitMaskPosition = el.style.maskPosition = 'center';
    el.style.webkitMaskRepeat = el.style.maskRepeat = 'no-repeat';
    const a = document.createElement('span');
    a.textContent = el.textContent;
    a.style.display = 'inline-block';
    el.textContent = '';
    el.appendChild(a);
    const b = a.cloneNode(true);
    Object.assign(b.style, { position: 'absolute', left: 0, top: '100%' });
    el.appendChild(b);
    const ca = new SplitType(a, { types: 'chars' }).chars;
    const cb = new SplitType(b, { types: 'chars' }).chars;
    const tl = gsap.timeline({ paused: true, defaults: { duration: 0.2, stagger: 0.02, ease: 'power1.inOut' } })
      .fromTo(ca, { yPercent: 0, opacity: 1 }, { yPercent: -100, opacity: 1 }, 0)
      .fromTo(cb, { yPercent: 0, opacity: 1 }, { yPercent: -100, opacity: 1 }, 0);
    target.addEventListener('mouseenter', () => tl.restart());
    target.addEventListener('mouseleave', () => tl.reverse());
  });
}

/* =====================================================================
 * Global: header, menu, theme, scroll %. Runs once for the whole app.
 * ===================================================================== */
export function initGlobal({ isHome }) {
  if (!isHome) {
    // Landing directly on a product page: no preloader, no header intro.
    firstView = false;
    hidePreloader();
  }

  $$('[data-current-year]').forEach((s) => (s.textContent = new Date().getFullYear()));

  /* ---------- Theme ---------- */
  const applyTheme = (on, initial) => {
    document.body.classList.toggle('light', on);
    store.set('anfiskin-light', String(on));
    $$('[data-theme-toggle]').forEach((b) => b.setAttribute('aria-pressed', String(!on)));
    $('meta[name="theme-color"]')?.setAttribute('content', on ? '#f9f0f5' : '#0b090d');
    if (!initial) dispatchEvent(new CustomEvent('theme:changed', { detail: on }));
  };
  applyTheme(store.get('anfiskin-light') !== 'false', true);
  $$('[data-theme-toggle]').forEach((b) =>
    b.addEventListener('click', () => applyTheme(!document.body.classList.contains('light')))
  );

  /* ---------- Menu ---------- */
  (function menu() {
    const card = $('.menu__wrap');
    const btn = $('[data-menu-btn]');
    const label = $('.menu-btn__label', btn);
    const [top, bot] = $$('.menu-btn__line', btn);
    const groups = $$('.menu__item', card);
    const mq = (q) => matchMedia(q).matches;
    const rem = () => parseFloat(getComputedStyle(document.documentElement).fontSize);
    const pill = $('.header__main');
    // Collapsed, the card hides exactly behind the header pill.
    // Line the card up exactly with the pill (measured, so it holds at every root size).
    const closed = () => {
      const top = pill.getBoundingClientRect().top - parseFloat(getComputedStyle($('.menu')).paddingTop) - (gsap.getProperty(pill, 'y') || 0);
      return { width: pill.offsetWidth, height: pill.offsetHeight, y: top, padding: 0 };
    };
    const opened = () => (mq('(max-width: 991px)')
      ? { width: '16.2rem', height: '39rem', padding: '5rem 1rem 1rem 1rem' }
      : { width: '18rem', height: '39rem', padding: '6.25rem 1.25rem 2.5rem 1.25rem' });

    gsap.set(card, { ...closed(), overflow: 'hidden' });
    gsap.set(top, { y: -0.2 * rem() });
    gsap.set(bot, { y: 0.2 * rem() });

    let openTl;
    const build = () => {
      openTl?.kill();
      openTl = gsap.timeline({ paused: true })
        .to(card, { y: 0, ...opened(), duration: 0.4, ease: 'power2.out' })
        .to(groups, { opacity: 1, stagger: 0.05, duration: 0.3 }, '-=0.2');
    };
    build();
    const burger = gsap.timeline({ paused: true, defaults: { duration: 0.25, ease: 'power2.out', transformOrigin: 'center' } })
      .fromTo(top, { y: () => -0.2 * rem(), rotate: 0 }, { y: () => 0.025 * rem(), rotate: 45 }, 0)
      .fromTo(bot, { y: () => 0.2 * rem(), rotate: 0 }, { y: () => -0.025 * rem(), rotate: -45 }, 0);

    let sc;
    const scramble = (to) => {
      clearInterval(sc);
      const from = label.textContent;
      const L = Math.max(from.length, to.length);
      const T = 20;
      let f = 0;
      sc = setInterval(() => {
        f++;
        let out = '';
        for (let i = 0; i < L; i++) out += i < to.length && f / T > i / L ? to[i] : '•';
        label.textContent = out;
        if (f >= T) { clearInterval(sc); label.textContent = to; }
      }, 20);
    };

    let isOpen = false;
    const open = () => {
      isOpen = true;
      btn.classList.add('is-open');
      btn.setAttribute('aria-expanded', 'true');
      burger.play();
      scramble('Close');
      btn.setAttribute('aria-label', 'Close menu');
      build();
      openTl.play(0);
    };
    const close = () => {
      if (!isOpen) return;
      isOpen = false;
      btn.classList.remove('is-open');
      btn.setAttribute('aria-expanded', 'false');
      burger.reverse();
      scramble('Menu');
      btn.setAttribute('aria-label', 'Open menu');
      gsap.to([...groups].reverse(), { opacity: 0, stagger: 0.05, duration: 0.2 });
      openTl.reverse(0.3);
    };
    btn.addEventListener('click', () => (isOpen ? close() : open()));
    document.addEventListener('click', (e) => {
      if (isOpen && !card.contains(e.target) && !btn.contains(e.target)) close();
    });
    document.addEventListener('keydown', (e) => e.key === 'Escape' && close());
    groups.forEach((g) => g.addEventListener('click', (e) => e.target.closest('a') && close()));
    addEventListener('resize', () => {
      if (isOpen) gsap.to(card, { ...opened(), duration: 0.2 });
      else gsap.set(card, closed());
    });
  })();

  hoverStagger($('.header'));
  hoverStagger($('.menu'));

  /* ---------- Scroll % + header backdrop ---------- */
  const progress = $('#progress');
  const header = $('.header');
  let lastPct = '', lastScrolled = null;
  const tick = () => {
    const scrolled = scrollY > 40;
    if (scrolled !== lastScrolled) header.classList.toggle('is-scrolled', (lastScrolled = scrolled));
    const m = document.documentElement.scrollHeight - innerHeight;
    const v = m <= 0 ? 0 : Math.min(100, Math.max(0, (scrollY / m) * 100));
    const pct = `${Math.round(v)}%`;
    if (pct !== lastPct) progress.textContent = lastPct = pct;
    requestAnimationFrame(tick);
  };
  tick();
}

/* =====================================================================
 * Home page: preloader, hero intro, ring, flashes, crawl, ritual stack.
 * Returns a cleanup so it can be torn down when leaving the page.
 * ===================================================================== */
export function initHome() {
  const rm = reduced();
  const raf = [];
  const disposers = [];
  const playPreloader = firstView && !rm;
  firstView = false;

  const ctx = gsap.context(() => {
    /* ---------- Hidden intro states ---------- */
    if (!rm) {
      gsap.set('[data-hero-text]', { opacity: 0 });
      gsap.set('[data-hero-cta]', { opacity: 0, y: 16 });
      gsap.set('.hero__card', { opacity: 0, scale: 0.5 });
      gsap.set('.hero .chip', { opacity: 0, x: 40, scale: 0.9 });
      if (playPreloader) gsap.set(['.header__logo a', '.header__main', '.menu__wrap-main', '.is-header-btn'], { opacity: 0, y: 24, scale: 0.9 });
    }

    /* ---------- Ring ---------- */
    $$('.hero__carousel__deg').forEach((h) => {
      const d = +h.dataset.deg;
      gsap.set(h, { rotate: d });
      gsap.set($('.ph', h), { rotate: -d });
    });
    if (!rm) {
      gsap.to('.hero__carousel__in', { rotate: 360, duration: 32, ease: 'none', repeat: -1 });
      gsap.to('.hero__card .ph', { rotate: '-=360', duration: 32, ease: 'none', repeat: -1 });
    }

  });

  // Effects for sections further down are set up once the browser is idle, so the opening
  // hero animation never competes with them.
  const setupBelowFold = () => {
    if (disposed) return;
    ctx.add(() => {
    /* ---------- Scroll word flashes ---------- */
    $$('[data-flash], [data-flash-stb]', $('.page')).forEach((el) => {
      const words = splitWords(el, 'flash-word');
      if (rm) return;
      const ink = el.hasAttribute('data-flash-stb') ? 'var(--ink)' : 'var(--fonts-100)';
      el.classList.add('flash-pending');
      ScrollTrigger.create({
        trigger: el,
        start: 'top 90%',
        once: true,
        onEnter: () => {
          const [fa, fb] = flashColors();
          el.classList.remove('flash-pending');
          gsap.fromTo(words, { opacity: 0, color: fa }, {
            keyframes: [
              { opacity: 1, color: fa, duration: 0.2, ease: 'power2.out' },
              { color: fb, duration: 0.05 },
              { color: ink, duration: 0.1 },
            ],
            stagger: 0.1,
            onComplete: () => gsap.set(words, { clearProps: 'color,opacity' }),
          });
        },
      });
    });

    /* ---------- Ritual: pinned 3D stack ---------- */
    if (!rm && !matchMedia('(max-width: 767px)').matches) {
      const slides = $$('.list__main__slide');
      slides.forEach((slide, i) => {
        if (i === slides.length - 1) return;
        const wrap = $('.list__main__content__wrap', slide);
        const card = $('.list__main__content', slide);
        gsap.to(card, {
          rotationZ: (Math.random() - 0.5) * 10,
          scale: 0.7,
          rotationX: 40,
          ease: 'power1.in',
          scrollTrigger: { pin: wrap, trigger: slide, start: 'top 0%', end: () => '+=' + innerHeight, scrub: true, invalidateOnRefresh: true },
        });
        gsap.to(card, {
          autoAlpha: 0,
          ease: 'power1.in',
          scrollTrigger: { trigger: card, start: 'top -80%', end: () => '+=' + innerHeight * 0.5, scrub: true, invalidateOnRefresh: true },
        });
      });
    }
    });
    hoverStagger($('.page'));
    ScrollTrigger.refresh();
    if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
  };
  let disposed = false;
  const idle = window.requestIdleCallback || ((f) => setTimeout(f, 200));
  const idleId = idle(setupBelowFold, { timeout: 1500 });
  disposers.push(() => { disposed = true; (window.cancelIdleCallback || clearTimeout)(idleId); });

  /* ---------- Hero intro ---------- */
  const playHeroIntro = () => ctx.add(() => {
    const [a, b] = flashColors();
    const tl = gsap.timeline();
    $$('[data-hero-text]').forEach((el) => {
      const words = splitWords(el, 'hero-flash-word');
      gsap.set(words, { opacity: 0, color: a });
      gsap.set(el, { opacity: 1 });
      tl.to(words, {
        keyframes: [
          { opacity: 1, color: a, duration: 0.05 },
          { color: b, duration: 0.05 },
          { opacity: (i, w) => +w.dataset.finalOpacity, color: 'var(--fonts-100)', duration: 0.05 },
        ],
        stagger: 0.2,
        ease: 'power2.out',
        onComplete: () => gsap.set(words, { clearProps: 'color' }),
      }, 0);
    });
    const pop = { opacity: 1, y: 0, scale: 1, ease: 'power2.out' };
    if (playPreloader) {
      tl.to('.header__logo a', { ...pop, duration: 0.5 }, 0.1)
        .to(['.header__main', '.menu__wrap-main'], { ...pop, duration: 0.6 }, 0.2)
        .to('.is-header-btn', { ...pop, duration: 0.5 }, 0.35);
    }
    tl.to('.hero__card', { opacity: 1, scale: 1, duration: 0.5, stagger: 0.12, ease: 'power2.out' }, 0.3)
      .to('.hero .chip', { opacity: 1, x: 0, scale: 1, duration: 0.5, stagger: 0.12, ease: 'power2.out' }, 0.35)
      .to('[data-hero-cta]', { opacity: 1, y: 0, duration: 0.6, ease: 'power2.out' }, 0.9);
  });

  /* ---------- Preloader (first view only) ---------- */
  if (playPreloader) {
    const pre = $('.preloader');
    let started = false;
    const start = () => {
      if (started) return;
      started = true;
      const returning = store.get('anfiskin_preloader_v1') === '1';
      store.set('anfiskin_preloader_v1', '1');
      // Kept short on purpose: ~2.6s first visit, ~0.5s for returning visitors.
      // ~1.3s on a first visit, ~0.8s for returning visitors; any tap or key skips it.
      const sp = returning ? 0.15 : 0.25;
      const hash = location.hash;
      scrollTo(0, 0);
      document.documentElement.style.overflow = document.body.style.overflow = 'hidden';

      const imgs = $$('[data-pre-img]', pre);
      let idx = 0;
      const iv = setInterval(() => {
        imgs.forEach((im, i) => (im.style.zIndex = i === idx ? 9 : 1));
        idx = (idx + 1) % imgs.length;
      }, 500 * sp);

      const counter = $('[data-counter]', pre);
      if (returning) {
        counter.textContent = 'Synced';
        gsap.fromTo(counter, { opacity: 0, y: 8, filter: 'blur(6px)' }, { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.2, delay: 0.1, ease: 'power2.out' });
      } else {
        const steps = [0, 17, 35, 58, 76, 89, 100];
        const ct = gsap.timeline({ delay: 0.5 * sp });
        const v = { n: 0 };
        for (let i = 1; i < steps.length; i++) {
          ct.fromTo(v, { n: steps[i - 1] }, {
            n: steps[i], duration: (2.5 * sp) / 6, ease: 'power2.out',
            onUpdate: () => (counter.textContent = Math.round(v.n)),
          });
        }
      }

      const kids = [...pre.children];
      const intro = gsap.timeline({
        onComplete: () => {
          document.documentElement.classList.remove('is-loading');
          pre.style.visibility = 'hidden';
          clearInterval(iv);
          playHeroIntro();
          gsap.delayedCall(0.6, () => {
            document.documentElement.style.overflow = document.body.style.overflow = '';
            ScrollTrigger.refresh();
            if (hash) document.getElementById(hash.slice(1))?.scrollIntoView();
          });
        },
      })
        .set(kids, { animation: 'none', opacity: 1, filter: 'blur(0px)' }) // hand over from the CSS fade-in
        .to(kids, { opacity: 0, filter: 'blur(12px)', duration: 1 * sp, delay: Math.max(0, 1.1 - performance.now() / 1000) + 0.35 * sp, stagger: 0.05 * sp, ease: 'power2.in' })
        .to(pre, { opacity: 0, duration: 0.6 * sp, ease: 'power2.in' });

      // Let impatient visitors through straight away.
      const skip = () => {
        if (intro.progress() < 1) intro.progress(1);
        pre.style.pointerEvents = 'none';
        removeEventListener('keydown', skip);
      };
      pre.style.pointerEvents = 'auto';
      pre.addEventListener('pointerdown', skip, { once: true });
      addEventListener('keydown', skip, { once: true });
      disposers.push(() => removeEventListener('keydown', skip));
    };
    start();
  } else {
    hidePreloader();
    if (!rm) playHeroIntro();
    // Pins add height, so re-land on the requested section once they exist.
    ScrollTrigger.refresh();
    if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
  }

  /* ---------- Philosophy column brightness ---------- */
  // Runs only while the section is on screen. Positions are measured once (and on resize),
  // then derived from the CSS animation's clock, so no layout is forced while the hero animates.
  const win = $('.how__right');
  const cols = $$('.how__col');
  let geo = null;
  let visible = false;
  const measure = () => {
    if (!win || !cols.length) return;
    const colH = cols[0].offsetHeight;
    const items = [];
    cols.forEach((col, ci) => {
      $$('.how__item', col).forEach((item) => {
        items.push({ el: $('[data-crawl]', item), top: ci * colH + item.offsetTop, h: item.offsetHeight, last: -1 });
      });
    });
    geo = { H: win.clientHeight, colH, items };
  };
  const bright = () => {
    if (!visible || !geo) return;
    const anim = cols[0].getAnimations ? cols[0].getAnimations()[0] : null;
    const dur = 24000;
    const t = anim && anim.currentTime != null ? (anim.currentTime % dur) / dur : 0;
    const shift = -t * geo.colH;
    for (const it of geo.items) {
      const top = it.top + shift;
      const bottom = top + it.h;
      let o = 0.2;
      if (bottom > 0 && top < geo.H) {
        const n = Math.min(1, Math.max(0, 1 - bottom / geo.H));
        o = 0.2 + 0.8 * Math.min(1, Math.max(0, n / (1 - 0.15)));
      }
      o = Math.round(o * 100) / 100;
      if (o !== it.last) it.el.style.opacity = it.last = o;
    }
    raf[0] = requestAnimationFrame(bright);
  };
  if (win) {
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) {
        measure();
        cancelAnimationFrame(raf[0]);
        raf[0] = requestAnimationFrame(bright);
      }
    });
    io.observe(win);
    const onResize = () => visible && measure();
    addEventListener('resize', onResize);
    disposers.push(() => io.disconnect());
    disposers.push(() => window.removeEventListener('resize', onResize));
  }

  // Fonts and media can change heights; keep triggers honest.
  document.fonts?.ready.then(() => ScrollTrigger.refresh());

  return () => {
    cancelAnimationFrame(raf[0]);
    disposers.forEach((d) => d());
    ctx.revert();
  };
}
