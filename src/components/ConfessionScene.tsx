import { useEffect, useRef, useState } from 'react';
import { COPY } from '../data/experienceData';

export function ConfessionScene() {
  const ref = useRef<HTMLElement | null>(null);
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setRevealed(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setRevealed(true);
        }
      },
      { threshold: 0.25 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      id="confession"
      ref={ref}
      aria-label="Confession"
      className="relative z-10 w-full flex items-center justify-center px-6 pt-3 pb-3"
    >
      {/* Subtle warm burgundy radial sanctuary behind the honest words (no blur over WebGL) */}
      <div
        className="w-full max-w-2xl mx-auto text-center px-6 sm:px-10 py-7 sm:py-8 rounded-[28px]"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(46, 12, 24, 0.80) 0%, rgba(16, 5, 10, 0.66) 72%, rgba(9, 3, 8, 0.28) 100%)',
          boxShadow: 'inset 0 0 0 1px rgba(240, 196, 208, 0.14)',
        }}
      >
        <div className="space-y-4 sm:space-y-5 font-editorial">
          <p
            className={`text-[clamp(2rem,5vw,3.1rem)] font-normal leading-[1.15] text-[#F7F1EA] transition-all duration-700 ${
              revealed ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3'
            }`}
          >
            {COPY.confessionLines[0]}
          </p>

          <p
            className={`text-[clamp(1.35rem,3.1vw,1.85rem)] font-normal leading-[1.52] text-[#F7F1EA]/90 text-balance max-w-xl mx-auto transition-all duration-700 delay-150 ${
              revealed ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3'
            }`}
          >
            {COPY.confessionLines[1]}
          </p>

          <p
            className={`pt-1 italic text-[clamp(1.55rem,3.6vw,2.1rem)] font-normal leading-[1.35] text-[#F0C4D0] transition-all duration-700 delay-300 ${
              revealed ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3'
            }`}
          >
            {COPY.confessionLines[2]}
          </p>
        </div>
      </div>
    </section>
  );
}
