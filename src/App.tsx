import { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { OpeningScene } from './components/OpeningScene';
import { LoveLetterAnimation } from './components/LoveLetterAnimation';
import { ConfessionScene } from './components/ConfessionScene';
import { FinalScene } from './components/FinalScene';

// Lazy-load the Three.js scene so typography and video shell mount instantly on mid-range Android
const RoseGarden3D = lazy(() => import('./components/RoseGarden3D'));

function LoveLetterExperience() {
  const [hasBegun, setHasBegun] = useState(false);
  const [bloomSignal, setBloomSignal] = useState(0);
  const scrollProgressRef = useRef(0);
  const timersRef = useRef<number[]>([]);

  const clearAutoTimers = useCallback(() => {
    for (const id of timersRef.current) {
      window.clearTimeout(id);
    }
    timersRef.current = [];
  }, []);

  useEffect(() => {
    const updateScroll = () => {
      const maxScroll = Math.max(
        document.documentElement.scrollHeight - window.innerHeight,
        1
      );
      scrollProgressRef.current = Math.max(0, Math.min(1, window.scrollY / maxScroll));
    };

    const cancelOnUserScroll = () => {
      clearAutoTimers();
    };

    updateScroll();
    window.addEventListener('scroll', updateScroll, { passive: true });
    window.addEventListener('resize', updateScroll, { passive: true });
    window.addEventListener('wheel', cancelOnUserScroll, { passive: true });
    window.addEventListener('touchstart', cancelOnUserScroll, { passive: true });
    return () => {
      clearAutoTimers();
      window.removeEventListener('scroll', updateScroll);
      window.removeEventListener('resize', updateScroll);
      window.removeEventListener('wheel', cancelOnUserScroll);
      window.removeEventListener('touchstart', cancelOnUserScroll);
    };
  }, [clearAutoTimers]);

  const smoothScrollTo = useCallback((id: string) => {
    const target = document.getElementById(id);
    if (!target) return;
    target.scrollIntoView({ behavior: 'smooth', block: id === 'love-letter' ? 'start' : 'center' });
  }, []);

  const handleBegin = () => {
    clearAutoTimers();
    setHasBegun(true);
    setBloomSignal((n) => n + 1);
    smoothScrollTo('love-letter');
  };

  const handleAnimationComplete = useCallback(() => {
    const prefersReduced =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    clearAutoTimers();
    // Gently glide down to the unified interlude quote, confession card, and signature
    const toEnding = window.setTimeout(() => {
      window.scrollTo({
        top: document.documentElement.scrollHeight,
        behavior: 'smooth',
      });
    }, 1000);
    timersRef.current.push(toEnding);
  }, [clearAutoTimers]);

  return (
    <div className="relative min-h-[100dvh] bg-[#090308] text-[#F7F1EA]">
      {/* Full-viewport interactive 3D rose, tumbling petals, and glowing bokeh */}
      <Suspense
        fallback={
          <div
            aria-hidden="true"
            className="fixed inset-0 z-0 pointer-events-none"
            style={{
              background:
                'radial-gradient(circle at 50% 35%, rgba(86, 20, 42, 0.5) 0%, #090308 68%)',
            }}
          />
        }
      >
        <RoseGarden3D
          bloomSignal={bloomSignal}
          scrollProgressRef={scrollProgressRef}
        />
      </Suspense>

      {/* Seamless cinematic scroll journey */}
      <main className="relative z-10 w-full">
        <OpeningScene onBegin={handleBegin} />
        <LoveLetterAnimation
          shouldStart={hasBegun}
          onComplete={handleAnimationComplete}
          onReplay={clearAutoTimers}
        />
        <ConfessionScene />
        <FinalScene />
      </main>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <LoveLetterExperience />
    </ErrorBoundary>
  );
}
