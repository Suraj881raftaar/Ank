import { useEffect, useRef, useState } from 'react';
import { COPY } from '../data/experienceData';

export function FinalScene() {
  const ref = useRef<HTMLElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisible(true);
        }
      },
      { threshold: 0.25 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      id="finale"
      ref={ref}
      aria-label="Closing"
      className="relative z-10 w-full flex flex-col items-center justify-center pt-5 pb-[max(3rem,calc(env(safe-area-inset-bottom)+1.5rem))] sm:pb-14 px-6 text-center"
      style={{
        background:
          'linear-gradient(to top, rgba(9, 3, 8, 0.84) 0%, rgba(9, 3, 8, 0.38) 55%, rgba(9, 3, 8, 0.0) 100%)',
      }}
    >
      <div
        className={`max-w-xl mx-auto space-y-3 transition-all duration-1000 ${
          visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3'
        }`}
      >
        <p
          className="font-editorial italic text-[clamp(1.35rem,3.1vw,1.9rem)] leading-[1.45] text-[#EBCAD3] text-balance"
          style={{ textShadow: '0 6px 28px rgba(9, 3, 8, 0.95)' }}
        >
          {COPY.closingNote}
        </p>
        <p
          className="font-editorial text-[clamp(1.85rem,4.4vw,2.65rem)] tracking-[0.04em] text-[#F7F1EA]"
          style={{ textShadow: '0 6px 32px rgba(9, 3, 8, 0.95)' }}
        >
          {COPY.closingSignature}
        </p>
      </div>
    </section>
  );
}
