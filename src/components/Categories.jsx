import { useEffect, useRef } from 'react';
import useInView from '../hooks/useInView';
import { CATEGORIES } from '../data';

/** Loads its source only when near the viewport and pauses while off-screen. */
function LazyVideo({ src, poster, className }) {
  const ref = useRef(null);
  useEffect(() => {
    const v = ref.current;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          if (!v.getAttribute('src')) v.src = src;
          v.play().catch(() => {});
        } else if (v.getAttribute('src')) {
          v.pause();
        }
      },
      { rootMargin: '300px 0px' }
    );
    io.observe(v);
    return () => io.disconnect();
  }, [src]);
  return <video ref={ref} poster={poster} preload="none" autoPlay loop muted playsInline aria-hidden="true" className={className} />;
}

export default function Categories() {
  const { ref, isVisible } = useInView(0.1);

  return (
    <section id="categories" className="bg-white text-white min-h-screen flex flex-col justify-center">
      <div
        ref={ref}
        className={`grid grid-cols-1 md:grid-cols-3 transition-all duration-1000 ease-out ${
          isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-12'
        }`}
      >
        {CATEGORIES.map((c, index) => (
          <div
            key={c.name}
            className="group relative flex flex-col justify-between items-start p-6 sm:p-8 md:p-12 min-h-[400px] sm:min-h-[500px] md:min-h-[750px] overflow-hidden"
            style={{ transitionDelay: `${index * 150}ms` }}
          >
            <LazyVideo
              src={c.video}
              poster={c.poster}
              className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-black/10 group-hover:bg-black/20 transition-colors duration-500" />
            <h2
              className="relative z-10 rotate-180 text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-medium transition-transform duration-500 group-hover:-translate-y-2"
              // rotate-180 as a class (not an inline transform) so it composes with the hover lift
              style={{ writingMode: 'vertical-lr' }}
            >
              {c.name}
            </h2>
            <a href="/#shop" className="btn-primary relative z-10 mt-auto px-8 py-3 bg-white text-black rounded-full text-sm no-underline">
              shop {c.name}
            </a>
          </div>
        ))}
      </div>
    </section>
  );
}
