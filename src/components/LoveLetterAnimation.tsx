import { useEffect, useRef, useState } from 'react';
import { Loader2 } from 'lucide-react';
import {
  COPY,
  LOVE_LETTER_POSTER_SRC,
  LOVE_LETTER_VIDEO_SRC,
} from '../data/experienceData';

interface LoveLetterAnimationProps {
  /** Triggered when the viewer clicks Begin so playback starts silently */
  shouldStart: boolean;
  /** Called when the video finishes so the story can gently glide onward */
  onComplete?: () => void;
  /** Called when the viewer replays so any pending auto-scroll is cancelled */
  onReplay?: () => void;
}

export function LoveLetterAnimation({
  shouldStart,
  onComplete,
  onReplay,
}: LoveLetterAnimationProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isBuffering, setIsBuffering] = useState(false);
  const [autoplayBlocked, setAutoplayBlocked] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);

  const attemptSilentPlay = () => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = true;
    const p = video.play();
    if (p && typeof p.then === 'function') {
      p.then(() => {
        setAutoplayBlocked(false);
      }).catch(() => {
        setIsPlaying(false);
        setAutoplayBlocked(true);
      });
    }
  };

  // Start silently right away on mount and when the viewer clicks Begin
  useEffect(() => {
    attemptSilentPlay();
  }, [shouldStart]);

  // Also ensure playback resumes silently if #love-letter scrolls into view
  useEffect(() => {
    const section = sectionRef.current;
    if (!section || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        const video = videoRef.current;
        if (entry.isIntersecting && video && video.paused) {
          attemptSilentPlay();
        }
      },
      { threshold: 0.25 }
    );
    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  const handleFallbackPlay = () => {
    onReplay?.();
    attemptSilentPlay();
  };

  return (
    <>
      {/* Scene Two — Original Love Letter Video */}
      <section
        id="love-letter"
        ref={sectionRef}
        aria-label="Original Love Letter video"
        className="relative z-10 w-full flex flex-col items-center px-5 pt-8 pb-1"
      >
        <div
          className="relative w-[min(calc(100vw-40px),calc(74dvh*9/16),394px)] aspect-[9/16] rounded-[24px] overflow-hidden border border-[#F0C4D0]/18 bg-[#070306]"
          style={{
            boxShadow:
              '0 34px 96px rgba(0, 0, 0, 0.78), 0 0 88px rgba(184, 91, 117, 0.16)',
          }}
        >
          {!videoFailed ? (
            <video
              ref={videoRef}
              data-testid="love-letter-video"
              src={LOVE_LETTER_VIDEO_SRC}
              poster={LOVE_LETTER_POSTER_SRC}
              autoPlay
              loop
              playsInline
              muted
              preload="auto"
              aria-label="Original Love Letter portrait film for Ankita"
              onPlay={() => {
                setIsPlaying(true);
                setAutoplayBlocked(false);
              }}
              onPause={() => setIsPlaying(false)}
              onWaiting={() => setIsBuffering(true)}
              onPlaying={() => setIsBuffering(false)}
              onCanPlay={() => setIsBuffering(false)}
              onEnded={() => onComplete?.()}
              onError={() => {
                setIsBuffering(false);
                setVideoFailed(true);
              }}
              className="w-full h-full object-contain bg-[#070306]"
            />
          ) : (
            <img
              src={LOVE_LETTER_POSTER_SRC}
              alt="Love Letter portrait film still"
              className="w-full h-full object-contain bg-[#070306]"
            />
          )}

          {/* Accessible buffering feedback only while actively waiting for frames */}
          {isBuffering && !videoFailed && (
            <div
              aria-live="polite"
              aria-label="Loading video"
              className="absolute inset-0 flex items-center justify-center bg-[#090308]/35 pointer-events-none"
            >
              <Loader2 className="w-7 h-7 text-[#F0C4D0] animate-spin" />
            </div>
          )}
        </div>

        {/* Gentle user-triggered fallback shown only when browser blocks autoplay */}
        {autoplayBlocked && !isPlaying && !videoFailed && (
          <div className="mt-3 text-center">
            <button
              type="button"
              onClick={handleFallbackPlay}
              className="text-xs tracking-wider uppercase text-[#DFC08B] hover:text-[#F7F1EA] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DFC08B]"
            >
              Tap to play the film
            </button>
          </div>
        )}
      </section>

      {/* Calm intimate line tying the Love Letter animation directly into the Confession */}
      <section
        id="rose-garden"
        aria-label="Message after the animation"
        className="relative z-10 w-full flex items-center justify-center px-6 pt-3 pb-4 text-center"
      >
        <p
          className="max-w-xl font-editorial italic text-[clamp(1.6rem,3.8vw,2.35rem)] leading-[1.24] text-[#F7F1EA] text-balance"
          style={{ textShadow: '0 6px 28px rgba(9, 3, 8, 0.92)' }}
        >
          {COPY.portraitCaption}
        </p>
      </section>
    </>
  );
}
