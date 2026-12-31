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
    if (!el || typeof IntersectionObserver === 'undefined') {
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
      { threshold: 0.25 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [onReveal]);

  return (
    <section
      id="confession"
      ref={ref}
      aria-label="The Confession"
      className="relative z-10 w-full flex items-center justify-center px-6 pt-4 pb-3"
    >
      {/* Intimate warm burgundy sanctuary without heavy backdrop-blur over WebGL */}
      <div
        className="w-full max-w-2xl mx-auto text-center px-7 sm:px-12 py-8 sm:py-10 rounded-[28px]"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(50, 12, 26, 0.86) 0%, rgba(16, 5, 10, 0.74) 72%, rgba(9, 3, 8, 0.36) 100%)',
          boxShadow: 'inset 0 0 0 1px rgba(240, 196, 208, 0.14)',
        }}
      >
        <div className="space-y-3.5 sm:space-y-4 font-editorial">
          <p
            className={`text-[clamp(2rem,4.8vw,2.9rem)] font-normal leading-[1.2] text-[#DFC08B] transition-all duration-700 ${
              revealed ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3'
            }`}
          >
            {COPY.confessionGreeting}
          </p>

          <p
            className={`text-[clamp(1.28rem,2.9vw,1.72rem)] font-normal leading-[1.62] text-[#F7F1EA]/92 text-balance max-w-xl mx-auto transition-all duration-700 delay-150 ${
              revealed ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3'
            }`}
          >
            {COPY.confessionBody}
          </p>

          <p
            className={`pt-1 text-[clamp(1.9rem,4.6vw,2.85rem)] font-medium leading-[1.22] text-[#F7F1EA] transition-all duration-700 delay-300 ${
              revealed ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3'
            }`}
          >
            {COPY.confessionHighlight}
          </p>

          <p
            className={`italic text-[clamp(1.5rem,3.4vw,2.05rem)] font-normal leading-[1.4] text-[#F0C4D0] transition-all duration-700 delay-500 ${
              revealed ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3'
            }`}
          >
            {COPY.confessionQuestion}
          </p>

          <p
            className={`pt-2 font-sans text-xs sm:text-sm tracking-[0.22em] uppercase text-[#DFC08B]/85 transition-all duration-700 delay-700 ${
              revealed ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'
            }`}
          >
            {COPY.confessionSignature}
          </p>
        </div>
      </div>
    </section>
  );
}
