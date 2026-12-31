import { useEffect, useRef, useState } from 'react';
import { COPY } from '../data/experienceData';

interface ConfessionSceneProps {
  onReveal?: () => void;
}

export function ConfessionScene({ onReveal }: ConfessionSceneProps) {
  const ref = useRef<HTMLElement | null>(null);
  const [revealed, setRevealed] = useState(false);
  const pulsedRef = useRef(false);

  useEffect(() => {
    const el = ref.current;
    const prefersReduced =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced || !el || typeof IntersectionObserver === 'undefined') {
      setRevealed(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setRevealed(true);
          if (!pulsedRef.current) {
            pulsedRef.current = true;
            onReveal?.();
          }
        }
      },
      { threshold: 0.12 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [onReveal]);

  const revealClass = revealed
    ? 'opacity-100 translate-y-0'
    : 'opacity-0 translate-y-2.5';

  return (
    <section
      id="confession"
      ref={ref}
      aria-label="The Confession"
      className="relative z-10 w-full flex items-center justify-center px-5 sm:px-6 pt-4 pb-3"
    >
      {/* Intimate warm burgundy letter sanctuary without heavy backdrop-blur over WebGL */}
      <article
        className="w-full max-w-2xl mx-auto text-center px-6 sm:px-12 py-8 sm:py-11 rounded-[28px]"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(50, 12, 26, 0.88) 0%, rgba(16, 5, 10, 0.78) 72%, rgba(9, 3, 8, 0.42) 100%)',
          boxShadow: 'inset 0 0 0 1px rgba(240, 196, 208, 0.15)',
        }}
      >
        <div className="max-w-xl mx-auto space-y-4 sm:space-y-5 font-editorial">
          <p
            className={`text-[clamp(1.85rem,4.4vw,2.6rem)] font-medium leading-[1.24] tracking-[0.01em] text-[#F7F1EA] transition-all duration-700 ease-out ${revealClass}`}
            style={{
              textShadow: '0 0 28px rgba(240, 196, 208, 0.24)',
              transitionDelay: '0ms',
            }}
          >
            {COPY.confessionOpening}
          </p>

          {COPY.confessionParagraphs.map((paragraph, idx) => (
            <p
              key={idx}
              className={`text-[clamp(1.18rem,2.75vw,1.52rem)] font-normal leading-[1.68] text-[#F7F1EA]/90 text-balance transition-all duration-700 ease-out ${revealClass}`}
              style={{ transitionDelay: `${(idx + 1) * 140}ms` }}
            >
              {paragraph}
            </p>
          ))}

          <p
            className={`pt-1 text-[clamp(1.22rem,2.85vw,1.58rem)] font-normal leading-[1.68] text-[#F7F1EA]/92 text-balance transition-all duration-700 ease-out ${revealClass}`}
            style={{ transitionDelay: `${(COPY.confessionParagraphs.length + 1) * 140}ms` }}
          >
            {COPY.confessionClosingPrefix}
            <span
              className="italic font-medium text-[#F4D0DA]"
              style={{ textShadow: '0 0 22px rgba(184, 91, 117, 0.34)' }}
            >
              {COPY.confessionClosingHighlight}
            </span>
          </p>

          <p
            className={`pt-2 font-sans text-xs sm:text-sm tracking-[0.2em] uppercase text-[#EBCAD3]/85 transition-all duration-700 ease-out ${revealClass}`}
            style={{ transitionDelay: `${(COPY.confessionParagraphs.length + 2) * 140}ms` }}
          >
            {COPY.confessionSignature}
          </p>
        </div>
      </article>
    </section>
  );
}
