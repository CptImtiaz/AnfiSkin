import { useEffect, useRef } from 'react';
import { cellRect, sheetUrl } from '../sheets';

// One observer shared by every photo tile.
const fits = new WeakMap();
let ro;
const observer = () =>
  (ro ||= new ResizeObserver((entries) => entries.forEach((e) => fits.get(e.target)?.())));

/** Empty div that shows one cell of a generated sheet, cover-cropped by hand. */
export default function Ph({ img, fx = 0.5, fy = 0.5, className = '', style, alt, ...rest }) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    const { s, key, x, y, w, h } = cellRect(img);
    el.style.backgroundImage = `url("${sheetUrl(key)}")`;
    const fit = () => {
      const ew = el.offsetWidth, eh = el.offsetHeight;
      if (!ew || !eh) return;
      const k = Math.max(ew / w, eh / h);
      el.style.backgroundSize = `${s.W * k}px ${s.H * k}px`;
      el.style.backgroundPosition = `${-(x * k + (w * k - ew) * fx)}px ${-(y * k + (h * k - eh) * fy)}px`;
    };
    fit();
    fits.set(el, fit);
    observer().observe(el);
    return () => observer().unobserve(el);
  }, [img, fx, fy]);

  return (
    <div
      ref={ref}
      className={`ph ${className}`}
      style={style}
      data-img={img}
      {...(alt ? { role: 'img', 'aria-label': alt } : { 'aria-hidden': true })}
      {...rest}
    />
  );
}
