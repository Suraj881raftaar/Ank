import { useEffect, useRef, useState } from 'react';
import { Loader2, Maximize2, Pause, Play, RotateCcw } from 'lucide-react';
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
  const [hasEnded, setHasEnded] = useState(false);
  const [progress, setProgress] = useState(0);
  const [videoFailed, setVideoFailed] = useState(false);
  const manualPauseRef = useRef(false);

  const attemptSilentPlay = () => {
    const video = videoRef.current;
    if (!video || manualPauseRef.current) return;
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

  // Also ensure playback starts smoothly as soon as #love-letter scrolls into view
  useEffect(() => {
    const section = sectionRef.current;
    if (!section || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        const video = videoRef.current;
        if (entry.isIntersecting && video && video.paused && !hasEnded && !manualPauseRef.current) {
          attemptSilentPlay();
        }
      },
      { threshold: 0.3 }
    );
    observer.observe(section);
    return () => observer.disconnect();
  }, [hasEnded]);

  const togglePlay = () => {
    const video = videoRef.current;
    if (!video) return;
    setAutoplayBlocked(false);
    if (video.paused) {
      manualPauseRef.current = false;
      if (hasEnded) {
        video.currentTime = 0;
        setHasEnded(false);
      }
      video.play().catch(() => setIsPlaying(false));
    } else {
      manualPauseRef.current = true;
      video.pause();
    }
  };

  const handleReplay = () => {
    const video = videoRef.current;
    if (!video) return;
    onReplay?.();
    manualPauseRef.current = false;
    setAutoplayBlocked(false);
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
      {/* Scene Two — Original Love Letter Video */}
      <section
        id="love-letter"
        ref={sectionRef}
        aria-label="Original Love Letter video"
        className="relative z-10 min-h-[92dvh] w-full flex flex-col items-center justify-center px-5 pt-10 pb-6"
      >
        <div
          className="relative h-[min(74dvh,700px)] max-w-full aspect-[9/16] rounded-[24px] overflow-hidden border border-[#F0C4D0]/18 bg-[#070306]"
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
              onError={() => {
                setIsBuffering(false);
                setVideoFailed(true);
              }}
              onClick={togglePlay}
              className="w-full h-full object-contain bg-[#070306] cursor-pointer"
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

        {/* Hairline progress & accessible playback controls cleanly BELOW the video */}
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
              {isPlaying ? (
                <Pause className="w-4 h-4" />
              ) : (
                <Play className="w-4 h-4 translate-x-[1px]" />
              )}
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

          {/* Gentle user-triggered fallback shown only when browser blocks autoplay */}
          {autoplayBlocked && !isPlaying && !videoFailed && (
            <div className="mt-2 text-center">
              <button
                type="button"
                onClick={togglePlay}
                className="text-xs tracking-wider uppercase text-[#DFC08B] hover:text-[#F7F1EA] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DFC08B]"
              >
                Tap to play the film
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Calm intimate line tying the Love Letter animation directly into the Confession */}
      <section
        id="rose-garden"
        aria-label="Message after the animation"
        className="relative z-10 w-full flex items-center justify-center px-6 pt-5 pb-3 text-center"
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
