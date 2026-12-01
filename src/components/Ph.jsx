/**
 * One pre-cut photo (see scripts/cut-images.py), cover-cropped by the browser.
 * `img` is "<sheet>:<cell>", e.g. "ringa:1". fx/fy move the crop's focal point.
 */
export default function Ph({ img, fx = 0.5, fy = 0.5, className = '', style, alt, priority, sizes = '(max-width: 767px) 50vw, 25vw', ...rest }) {
  const base = `/img/${img.replace(':', '-')}`;
  return (
    <img
      src={`${base}-480.webp`}
      srcSet={`${base}-480.webp 480w, ${base}-960.webp 960w`}
      sizes={sizes}
      alt={alt || ''}
      aria-hidden={alt ? undefined : true}
      loading={priority ? 'eager' : 'lazy'}
      fetchpriority={priority ? 'high' : undefined}
      decoding="async"
      draggable="false"
      className={`ph ${className}`}
      style={{ objectPosition: `${fx * 100}% ${fy * 100}%`, ...style }}
      {...rest}
    />
  );
}
