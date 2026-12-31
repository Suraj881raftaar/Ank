import { useEffect, useRef, useState } from 'react';
import { Maximize2, Pause, Play, RotateCcw } from 'lucide-react';
import {
  COPY,
  LOVE_LETTER_POSTER_SRC,
  LOVE_LETTER_VIDEO_SRC,
} from '../data/experienceData';

interface LoveLetterAnimationProps {
  /** Triggered when the viewer clicks Begin so playback starts smoothly without sound */
  shouldStart: boolean;
  /** Called when the animation finishes so the experience can gently auto-advance */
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
  const [hasEnded, setHasEnded] = useState(false);
  const [progress, setProgress] = useState(0);
  const [videoFailed, setVideoFailed] = useState(false);
  const startedOnceRef = useRef(false);

  // Start silently when the user clicks Begin or scrolls the portrait into view
  useEffect(() => {
    const video = videoRef.current;
    if (!video || !shouldStart || startedOnceRef.current) return;
    startedOnceRef.current = true;
    video.muted = true;
    const p = video.play();
    if (p && typeof p.catch === 'function') {
      p.catch(() => setIsPlaying(false));
    }
  }, [shouldStart]);

  useEffect(() => {
    const section = sectionRef.current;
    const video = videoRef.current;
    if (!section || !video || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        if (entry.isIntersecting && !startedOnceRef.current) {
          startedOnceRef.current = true;
          video.muted = true;
          video.play().catch(() => setIsPlaying(false));
        }
      },
      { threshold: 0.45 }
    );
    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  const togglePlay = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      if (hasEnded) {
        video.currentTime = 0;
        setHasEnded(false);
      }
      video.play().catch(() => setIsPlaying(false));
    } else {
      video.pause();
    }
  };

  const handleReplay = () => {
    const video = videoRef.current;
    if (!video) return;
    onReplay?.();
    video.currentTime = 0;
    setProgress(0);
    setHasEnded(false);
    video.play().catch(() => setIsPlaying(false));
  };

  const handleFullscreen = () => {
    const video = videoRef.current;
    if (!video) return;
    const anyVideo = video as HTMLVideoElement & { webkitEnterFullscreen?: () => void };
    if (typeof video.requestFullscreen === 'function') {
      video.requestFullscreen().catch(() => undefined);
    } else if (typeof anyVideo.webkitEnterFullscreen === 'function') {
      anyVideo.webkitEnterFullscreen();
    }
  };

  return (
    <>
      <section
        id="love-letter"
        ref={sectionRef}
        aria-label="Love Letter portrait animation"
        className="relative z-10 min-h-[100dvh] w-full flex flex-col items-center justify-center px-5 pt-10 pb-8"
      >
        {/* Pure, unobstructed exact 9:16 portrait video — zero overlays or text on the video */}
        <div
          className="relative h-[min(74dvh,720px)] max-w-full aspect-[9/16] rounded-[24px] overflow-hidden border border-[#F0C4D0]/18 bg-[#070306]"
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
              playsInline
              muted
              preload="auto"
              aria-label="Love Letter portrait animation"
              onPlay={() => setIsPlaying(true)}
              onPause={() => setIsPlaying(false)}
              onTimeUpdate={(e) => {
                const v = e.currentTarget;
                if (v.duration > 0 && Number.isFinite(v.duration)) {
                  setProgress(Math.min(100, (v.currentTime / v.duration) * 100));
                }
              }}
              onEnded={() => {
                setProgress(100);
                setIsPlaying(false);
                setHasEnded(true);
                onComplete?.();
              }}
              onError={() => setVideoFailed(true)}
              onClick={togglePlay}
              className="w-full h-full object-contain bg-[#070306] cursor-pointer"
            />
          ) : (
            <img
              src={LOVE_LETTER_POSTER_SRC}
              alt="Love Letter portrait still"
              referrerPolicy="no-referrer"
              className="w-full h-full object-contain bg-[#070306]"
            />
          )}
        </div>

        {/* Hairline progress & minimal playback controls cleanly BELOW the video */}
        <div className="mt-5 w-full max-w-[300px]">
          <div className="w-full h-[2px] rounded-full bg-[#F0C4D0]/16 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#B85B75] to-[#DFC08B] transition-[width] duration-200 ease-out"
              style={{ width: `${progress}%` }}
            />
          </div>

          <div className="mt-3 flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={togglePlay}
              aria-label={isPlaying ? 'Pause animation' : 'Play animation'}
              className="inline-flex items-center justify-center h-10 w-10 rounded-full text-[#CBB5BE] hover:text-[#F7F1EA] hover:bg-[#F0C4D0]/10 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DFC08B]"
            >
              {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 translate-x-[1px]" />}
            </button>

            <button
              type="button"
              onClick={handleReplay}
              aria-label="Replay animation"
              className="inline-flex items-center justify-center h-10 w-10 rounded-full text-[#CBB5BE] hover:text-[#F7F1EA] hover:bg-[#F0C4D0]/10 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DFC08B]"
            >
              <RotateCcw className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={handleFullscreen}
              aria-label="Fullscreen animation"
              className="inline-flex items-center justify-center h-10 w-10 rounded-full text-[#CBB5BE] hover:text-[#F7F1EA] hover:bg-[#F0C4D0]/10 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DFC08B]"
            >
              <Maximize2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* Dedicated intimate interlude sitting closely right below the portrait animation */}
      <section
        id="interlude"
        aria-label="Message after the animation"
        className="relative z-10 w-full flex items-center justify-center px-6 pt-5 pb-2 text-center"
      >
        <p
          className={`max-w-2xl mx-auto font-editorial italic text-[clamp(1.75rem,4.1vw,2.75rem)] leading-[1.2] text-[#F7F1EA] text-balance transition-all duration-1000 ${
            hasEnded || progress > 85 ? 'opacity-100 translate-y-0' : 'opacity-95 translate-y-0'
          }`}
          style={{ textShadow: '0 6px 32px rgba(9, 3, 8, 0.92)' }}
        >
          {COPY.interludeMessage}
        </p>
      </section>
    </>
  );
}
