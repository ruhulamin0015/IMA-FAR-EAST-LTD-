import { useCallback, useEffect, useState } from 'react';
import { IMAGES } from '../../data/machines';

let hasPlayedIntro = false;
const WORDS = ['IMA', 'FAR', 'EAST', 'LTD.'];
const INTRO_DURATION_MS = 3200;

export function CinematicIntro({
  forcePlay = false,
  onFinish,
}: {
  forcePlay?: boolean;
  onFinish?: () => void;
}) {
  const [state, setState] = useState<'play' | 'exit' | 'done'>(
    !forcePlay && hasPlayedIntro ? 'done' : 'play',
  );
  const [progress, setProgress] = useState(0);

  const finish = useCallback(() => {
    hasPlayedIntro = true;
    document.documentElement.style.overflow = '';
    setState('done');
    onFinish?.();
  }, [onFinish]);

  useEffect(() => {
    if (!forcePlay && hasPlayedIntro) return;
    setState('play');
    setProgress(0);
    document.documentElement.style.overflow = 'hidden';

    const startTime = performance.now();
    const interval = window.setInterval(() => {
      const elapsed = performance.now() - startTime;
      const pct = Math.min(100, (elapsed / INTRO_DURATION_MS) * 100);
      setProgress(pct);
    }, 30);

    const exitTimer = window.setTimeout(() => {
      setState('exit');
    }, INTRO_DURATION_MS - 420);

    const doneTimer = window.setTimeout(finish, INTRO_DURATION_MS);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === ' ') {
        e.preventDefault();
        finish();
      }
    };
    window.addEventListener('keydown', onKey);

    return () => {
      window.clearInterval(interval);
      window.clearTimeout(exitTimer);
      window.clearTimeout(doneTimer);
      window.removeEventListener('keydown', onKey);
      document.documentElement.style.overflow = '';
    };
  }, [forcePlay, finish]);

  if (state === 'done') return null;

  let charIndex = 0;

  return (
    <div
      className={`fixed inset-0 z-[100] flex flex-col bg-ink text-ink-foreground ${
        state === 'exit' ? 'animate-intro-exit' : ''
      }`}
      onAnimationEnd={(e) => {
        if (state === 'exit' && e.target === e.currentTarget) finish();
      }}
      role="presentation"
    >
      {/* Subtle Ambient Studio Glow */}
      <div className="pointer-events-none absolute inset-0 studio-luxury opacity-75 animate-intro-glow" />

      {/* Top Skip Button */}
      <div className="site-container relative z-10 flex items-center justify-end pt-6 sm:pt-8">
        <button
          type="button"
          onClick={finish}
          className="eyebrow shrink-0 min-h-[40px] rounded-full border border-glass-border bg-glass px-4 py-2 text-ink-foreground transition-colors hover:bg-glass-strong cursor-pointer"
        >
          Skip intro
        </button>
      </div>

      {/* Centered Logo & Company Name Only */}
      <div className="relative z-10 flex flex-1 flex-col items-center justify-center px-4 pb-12 text-center">
        <div
          className="relative mb-6 sm:mb-7 flex items-center justify-center animate-intro-fade-up"
          style={{ animationDelay: '0.05s' }}
        >
          <div className="absolute -inset-6 rounded-full bg-signal/15 blur-2xl animate-pulse" />
          <img
            src={IMAGES.ifelLogo}
            alt="IMA Far East Ltd."
            referrerPolicy="no-referrer"
            className="relative size-32 sm:size-44 md:size-52 object-contain drop-shadow-[0_14px_42px_rgba(0,0,0,0.7)]"
          />
        </div>

        <h1
          aria-label="IMA FAR EAST LTD."
          className="wordmark flex flex-wrap justify-center gap-x-[0.45em] gap-y-2 text-[clamp(1.65rem,4.8vw,5.25rem)] leading-none text-white animate-intro-track"
        >
          {WORDS.map((word) => (
            <span key={word} className="inline-flex" aria-hidden={true}>
              {word.split('').map((char) => {
                const delay = 0.1 + charIndex++ * 0.025;
                return (
                  <span
                    key={`${word}-${charIndex}`}
                    className="inline-block animate-intro-letter"
                    style={{ animationDelay: `${delay}s` }}
                  >
                    {char}
                  </span>
                );
              })}
            </span>
          ))}
        </h1>

        {/* Clean Tricolore Underline Progress Bar */}
        <div className="mt-8 h-[3px] w-[min(360px,70vw)] overflow-hidden rounded-full bg-ink-foreground/15">
          <div
            className="h-full bg-gradient-to-r from-[#009246] via-white to-[#CE2B37] transition-all duration-75 ease-linear"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>
    </div>
  );
}
