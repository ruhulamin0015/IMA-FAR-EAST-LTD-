import React, { useState } from 'react';

export interface PageHeroProps {
  eyebrow: string;
  title: string;
  intro?: string;
  machine?: string;
  machineAlt?: string;
  backdrop?: string;
  backdropAlt?: string;
  watermark?: string;
  children?: React.ReactNode;
}

export function PageHero({
  eyebrow,
  title,
  intro,
  machine,
  machineAlt = '',
  backdrop,
  backdropAlt = '',
  watermark,
  children,
}: PageHeroProps) {
  const [backdropFailed, setBackdropFailed] = useState(false);

  return (
    <section className="relative flex min-h-[78svh] lg:min-h-[86svh] items-end overflow-hidden bg-ink text-ink-foreground">
      <div className="absolute inset-0 studio" />
      {backdrop && !backdropFailed && (
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <img
            src={backdrop}
            alt={backdropAlt}
            referrerPolicy="no-referrer"
            onError={() => setBackdropFailed(true)}
            className="h-full w-full object-cover object-center opacity-85 md:object-right animate-fade-in"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/65 to-ink/35 md:bg-gradient-to-r md:from-ink md:via-ink/78 md:via-[46%] md:to-transparent" />
          <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-ink/80 to-transparent" />
        </div>
      )}
      {watermark && (
        <p
          aria-hidden={true}
          className="wordmark pointer-events-none absolute inset-x-0 top-[16%] select-none whitespace-nowrap text-center text-[clamp(3.2rem,14vw,15rem)] leading-none text-ink-foreground/[0.05] animate-fade-in"
        >
          {watermark}
        </p>
      )}
      <div className="absolute inset-0 shade-hero" />
      <div className="site-container relative pb-12 pt-28 sm:pb-[9vh] sm:pt-32">
        <div
          className={
            machine
              ? 'grid items-center gap-8 lg:grid-cols-12 lg:gap-10'
              : undefined
          }
        >
          {machine && (
            <div className="flex items-center justify-center lg:order-2 lg:col-span-5">
              <img
                src={machine}
                alt={machineAlt}
                referrerPolicy="no-referrer"
                className="machine-shadow machine-reflect max-h-[34vh] sm:max-h-[42vh] lg:max-h-[50vh] w-full max-w-[680px] object-contain animate-slide-machine"
              />
            </div>
          )}

          <div className={machine ? 'lg:order-1 lg:col-span-7' : undefined}>
            <p className="eyebrow mb-4 sm:mb-5 text-ink-muted animate-slide-title">{eyebrow}</p>
            <h1
              className="display-hero max-w-4xl text-balance animate-slide-title"
              style={{ animationDelay: '0.1s' }}
            >
              {title}
            </h1>
            {intro && (
              <p
                className="mt-5 sm:mt-6 max-w-2xl text-base sm:text-lg font-light text-ink-muted animate-slide-title"
                style={{ animationDelay: '0.25s' }}
              >
                {intro}
              </p>
            )}
            {children}
          </div>
        </div>
      </div>
    </section>
  );
}
