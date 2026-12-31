import { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { OpeningScene } from './components/OpeningScene';
import { LoveLetterAnimation } from './components/LoveLetterAnimation';
import { ConfessionScene } from './components/ConfessionScene';
import { FinalScene } from './components/FinalScene';

// Lazy-load the Three.js Rose Garden so initial typography mounts immediately on mid-range Android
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

  const triggerRoseResponse = useCallback(() => {
    setBloomSignal((n) => n + 1);
  }, []);

  useEffect(() => {
    const updateScroll = () => {
      const maxScroll = Math.max(
        document.documentElement.scrollHeight - window.innerHeight,
        1
      );
      scrollProgressRef.current = Math.max(0, Math.min(1, window.scrollY / maxScroll));
    };

    const cancelOnUserInput = () => {
      clearAutoTimers();
    };

    updateScroll();
    window.addEventListener('scroll', updateScroll, { passive: true });
    window.addEventListener('resize', updateScroll, { passive: true });
    window.addEventListener('wheel', cancelOnUserInput, { passive: true });
    window.addEventListener('touchstart', cancelOnUserInput, { passive: true });
    window.addEventListener('keydown', cancelOnUserInput, { passive: true });
    return () => {
      clearAutoTimers();
      window.removeEventListener('scroll', updateScroll);
      window.removeEventListener('resize', updateScroll);
      window.removeEventListener('wheel', cancelOnUserInput);
      window.removeEventListener('touchstart', cancelOnUserInput);
      window.removeEventListener('keydown', cancelOnUserInput);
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
    triggerRoseResponse();
    smoothScrollTo('love-letter');
  };

  const handleAnimationComplete = useCallback(() => {
    triggerRoseResponse();
    const prefersReduced =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    clearAutoTimers();
    // Smoothly auto-glide straight to the Confession & Closing Signature once the video completes
    const toEnding = window.setTimeout(() => {
      window.scrollTo({
        top: document.documentElement.scrollHeight,
        behavior: 'smooth',
      });
    }, 900);
    timersRef.current.push(toEnding);
  }, [clearAutoTimers, triggerRoseResponse]);

  return (
    <div className="relative min-h-[100dvh] bg-[#090308] text-[#F7F1EA]">
      {/* Full-viewport interactive 3D rose garden with auto-blooming response */}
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

      {/* Seamless cinematic story without the duplicate portrait */}
      <main className="relative z-10 w-full">
        <OpeningScene onBegin={handleBegin} />
        <LoveLetterAnimation
          shouldStart={hasBegun}
          onComplete={handleAnimationComplete}
          onReplay={clearAutoTimers}
        />
        <ConfessionScene onReveal={triggerRoseResponse} />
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
