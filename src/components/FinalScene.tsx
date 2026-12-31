import { COPY } from '../data/experienceData';

export function FinalScene() {
  return (
    <section
      id="finale"
      aria-label="Closing"
      className="relative z-10 w-full flex flex-col items-center justify-center pt-6 pb-14 sm:pb-16 px-6 text-center"
      style={{
        background:
          'linear-gradient(to top, rgba(9, 3, 8, 0.80) 0%, rgba(9, 3, 8, 0.36) 55%, rgba(9, 3, 8, 0.0) 100%)',
      }}
    >
      <div className="max-w-xl mx-auto">
        <p
          className="font-editorial italic text-[clamp(1.35rem,3.2vw,1.9rem)] leading-[1.4] text-[#F7F1EA] text-balance"
          style={{ textShadow: '0 6px 32px rgba(9, 3, 8, 0.95)' }}
        >
          {COPY.finalSignature}
        </p>
      </div>
    </section>
  );
}
