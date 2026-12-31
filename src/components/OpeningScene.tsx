import { ArrowDown } from 'lucide-react';
import { COPY } from '../data/experienceData';

interface OpeningSceneProps {
  onBegin: () => void;
}

export function OpeningScene({ onBegin }: OpeningSceneProps) {
  return (
    <section
      id="opening"
      aria-label="Opening"
      className="relative z-10 min-h-[100dvh] w-full flex flex-col items-center justify-end px-6 pb-16 sm:pb-24 pt-48 text-center"
      style={{
        background:
          'linear-gradient(to top, rgba(9, 3, 8, 0.88) 0%, rgba(9, 3, 8, 0.56) 36%, rgba(9, 3, 8, 0.0) 68%)',
      }}
    >
      <div className="max-w-2xl mx-auto flex flex-col items-center">
        <p
          className="animate-gentle-rise font-sans text-[11px] sm:text-xs uppercase tracking-[0.34em] text-[#DFC08B]/90 mb-3"
          style={{ textShadow: '0 4px 18px rgba(9, 3, 8, 0.9)' }}
        >
          For {COPY.openingName}
        </p>

        <h1
          className="animate-gentle-rise font-editorial text-[clamp(2.5rem,6.6vw,4.5rem)] font-normal leading-[1.08] tracking-[0.01em] text-[#F7F1EA] text-balance"
          style={{ textShadow: '0 6px 32px rgba(9, 3, 8, 0.94)' }}
        >
          {COPY.openingTitle}
        </h1>

        <p
          className="animate-gentle-rise-delay-1 mt-4 font-editorial italic text-[clamp(1.18rem,2.7vw,1.6rem)] text-[#EBCAD3] tracking-[0.01em]"
          style={{ textShadow: '0 4px 20px rgba(9, 3, 8, 0.92)' }}
        >
          {COPY.openingSubtitle}
        </p>

        <button
          type="button"
          onClick={onBegin}
          className="animate-gentle-rise-delay-2 mt-9 inline-flex items-center gap-2.5 px-9 py-3.5 rounded-full bg-[#B85B75] hover:bg-[#a64e67] text-[#F7F1EA] text-sm font-medium tracking-[0.08em] uppercase transition-colors duration-200 cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#DFC08B]"
          style={{ boxShadow: '0 14px 40px rgba(184, 91, 117, 0.36)' }}
        >
          <span>{COPY.openingButton}</span>
          <ArrowDown className="w-4 h-4" />
        </button>
      </div>
    </section>
  );
}
