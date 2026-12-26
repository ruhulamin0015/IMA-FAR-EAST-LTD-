import { useEffect, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight, FileText, Maximize2, Pause, Play } from 'lucide-react';
import { MACHINES, getMachineBySlug } from '../../data/machines';
import { Link } from '../../router';
import { FullScreenMachineModal } from './FullScreenMachineModal';
import { Button } from '../ui/button';

const SLIDE_DURATION = 4400;

const HERO_SLIDE_SLUGS = [
  'typhoon-70',
  'zephiro-50',
  '890b-phoenix',
  '892-mithos',
  'rotondi-fp-touch-series',
  'rotondi-sr3100-arsh-shirt-finishing',
  'framis-mc201z-mphk40-mphk18-presses',
  'newtech-2025-2250-jacket-pocket-welting',
  'newtech-3000-11-back-pocket-setter',
  'nexia-nray4-dual-laser-mannequin',
];

export function HeroSlider() {
  const heroMachines = HERO_SLIDE_SLUGS.map((s) => getMachineBySlug(s)).filter(
    (m): m is NonNullable<typeof m> => Boolean(m),
  );
  const slides = heroMachines.length > 0 ? heroMachines : MACHINES.slice(0, 10);

  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [fullInspectOpen, setFullInspectOpen] = useState(false);
  const [imgError, setImgError] = useState(false);

  const current = slides[index] ?? slides[0];

  useEffect(() => {
    setImgError(false);
  }, [index, current.slug]);

  useEffect(() => {
    if (paused || fullInspectOpen) return;
    const timer = window.setTimeout(
      () => setIndex((prev) => (prev + 1) % slides.length),
      SLIDE_DURATION,
    );
    return () => window.clearTimeout(timer);
  }, [index, paused, fullInspectOpen, slides.length]);

  const prevSlide = () => {
    setIndex((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const nextSlide = () => {
    setIndex((prev) => (prev + 1) % slides.length);
  };

  return (
    <>
      <section className="relative h-[100svh] min-h-[700px] overflow-hidden bg-ink text-ink-foreground">
        {/* Monochrome Stuttgart Obsidian Studio Backdrop */}
        <div key={`bg-${index}`} className="absolute inset-0 studio-luxury animate-fade-in" />

        {/* Architectural Horizon Plane Line */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[40%] border-t border-white/10" />

        {/* Giant Architectural Family Watermark */}
        <p
          key={`wm-${index}`}
          aria-hidden="true"
          className="wordmark pointer-events-none absolute inset-x-0 top-[14%] select-none whitespace-nowrap px-4 text-center text-[clamp(2rem,6.5vw,8rem)] leading-none tracking-[0.22em] text-white/[0.045] animate-fade-in"
        >
          {current.family}
        </p>

        {/* Expansive Full-Height Floating Machine Stage */}
        <div
          onClick={() => setFullInspectOpen(true)}
          className="absolute inset-0 flex items-center justify-center px-[5vw] pt-[11vh] pb-[32vh] sm:pb-[24vh] lg:justify-end lg:pr-[5vw] lg:pb-[18vh] cursor-zoom-in"
        >
          <div
            key={`m-${index}`}
            className="relative flex w-full max-w-[980px] items-center justify-center animate-slide-machine lg:w-[62%]"
          >
            <div className="pointer-events-none absolute size-80 rounded-full bg-white/[0.06] blur-3xl animate-pulse-halo" />
            {imgError ? (
              <div className="flex h-[40vh] w-full items-center justify-center text-sm text-white/60">
                {current.name}
              </div>
            ) : (
              <img
                src={current.image}
                alt={current.name}
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                className="machine-shadow machine-reflect animate-float-machine h-auto max-h-[40vh] w-full object-contain sm:max-h-[48vh] lg:max-h-[58vh]"
                fetchPriority={index === 0 ? 'high' : 'auto'}
              />
            )}
          </div>
        </div>

        {/* Dramatic Foreground Contrast Gradient */}
        <div className="pointer-events-none absolute inset-0 shade-hero" />

        {/* Editorial Campaign Headline, Unboxed Telemetry & Sharp Porsche CTAs */}
        <div className="site-container absolute inset-x-0 bottom-[14vh] sm:bottom-[15vh] z-10">
          <div key={`t-${index}`} className="max-w-2xl">
            <div
              className="mb-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs uppercase tracking-[0.16em] text-white/70 animate-slide-title"
              style={{ animationDelay: '0.03s' }}
            >
              <span className="font-mono font-semibold text-signal tabular-nums">
                {String(index + 1).padStart(2, '0')} / {String(slides.length).padStart(2, '0')}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-semibold text-white">
                {current.brand ?? 'IMA SpA'} ({current.origin ?? 'Italy'})
              </span>
              <span aria-hidden="true">·</span>
              <span>{current.category}</span>
            </div>

            <h1 className="display-hero animate-slide-title text-white" style={{ animationDelay: '0.08s' }}>
              {current.headline}
            </h1>

            <p
              className="mt-3 max-w-xl text-sm font-light text-white/75 animate-slide-title sm:text-base lg:text-lg line-clamp-2"
              style={{ animationDelay: '0.14s' }}
            >
              {current.tagline}
            </p>

            <div
              className="mt-5 hidden flex-wrap gap-6 border-l border-white/25 pl-4 sm:flex animate-slide-title"
              style={{ animationDelay: '0.2s' }}
            >
              {current.specs.slice(0, 3).map((spec) => (
                <div key={spec.label}>
                  <p className="font-display text-lg text-white tabular-nums">{spec.value}</p>
                  <p className="text-xs text-white/60">{spec.label}</p>
                </div>
              ))}
            </div>

            <div
              className="mt-5 sm:mt-6 flex flex-wrap gap-2.5 sm:gap-3 animate-slide-title"
              style={{ animationDelay: '0.25s' }}
            >
              <Button
                asChild
                variant="signal"
                size="xl"
                className="min-h-[44px] rounded-sm whitespace-nowrap"
              >
                <Link to="/machines/$slug" params={{ slug: current.slug }}>
                  <span>Inspect {current.headline.replace('.', '')}</span>
                  <ArrowRight className="size-4" />
                </Link>
              </Button>
              <button
                type="button"
                onClick={() => setFullInspectOpen(true)}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-sm border border-white/30 bg-white/[0.06] px-5 text-sm font-medium text-white backdrop-blur-md transition-colors hover:border-white hover:bg-white hover:text-[#0e0e12] cursor-pointer whitespace-nowrap"
              >
                <Maximize2 className="size-4" />
                <span>Full-Screen Preview</span>
              </button>
              {current.pdfUrl && (
                <Button
                  asChild
                  variant="outlineLight"
                  size="xl"
                  className="hidden sm:inline-flex min-h-[44px] rounded-sm whitespace-nowrap"
                >
                  <a href={current.pdfUrl} target="_blank" rel="noopener noreferrer">
                    <FileText className="size-4" /> Official PDF
                  </a>
                </Button>
              )}
            </div>
          </div>
        </div>

        {/* Bottom 10-Machine Monochrome Selector Strip & Transport Controls */}
        <div className="site-container absolute inset-x-0 bottom-5 z-10 flex items-end gap-4">
          <ol className="grid flex-1 grid-cols-5 gap-1.5 sm:grid-cols-10 md:gap-2">
            {slides.map((machine, i) => (
              <li key={machine.slug} className="min-w-0">
                <button
                  type="button"
                  onClick={() => setIndex(i)}
                  className="group block w-full py-1 text-left cursor-pointer"
                  aria-label={`Show ${machine.name}`}
                  aria-current={i === index}
                >
                  <span
                    className={`mb-1 hidden truncate text-[10px] transition-colors xl:block ${
                      i === index
                        ? 'font-semibold text-white'
                        : 'text-white/50 group-hover:text-white/85'
                    }`}
                  >
                    {String(i + 1).padStart(2, '0')} {machine.headline.replace('.', '')}
                  </span>
                  <span className="relative block h-[2px] overflow-hidden bg-white/20">
                    {i < index && <span className="absolute inset-0 bg-white/75" />}
                    {i === index && (
                      <span
                        key={`p-${index}`}
                        className="absolute inset-0 origin-left bg-signal"
                        style={{
                          animation: `progress-fill ${SLIDE_DURATION}ms linear both`,
                          animationPlayState: paused || fullInspectOpen ? 'paused' : 'running',
                        }}
                      />
                    )}
                  </span>
                </button>
              </li>
            ))}
          </ol>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={prevSlide}
              className="inline-flex size-10 items-center justify-center rounded-sm border border-white/25 bg-black/30 text-white backdrop-blur-md transition-colors hover:border-white hover:bg-white hover:text-[#0e0e12] cursor-pointer"
              aria-label="Previous machine"
            >
              <ChevronLeft className="size-4" />
            </button>
            <button
              type="button"
              onClick={() => setPaused((prev) => !prev)}
              className="inline-flex size-10 items-center justify-center rounded-sm border border-white/25 bg-black/30 text-white backdrop-blur-md transition-colors hover:border-white hover:bg-white hover:text-[#0e0e12] cursor-pointer"
              aria-label={paused ? 'Play slideshow' : 'Pause slideshow'}
            >
              {paused ? <Play className="size-4" /> : <Pause className="size-4" />}
            </button>
            <button
              type="button"
              onClick={nextSlide}
              className="inline-flex size-10 items-center justify-center rounded-sm border border-white/25 bg-black/30 text-white backdrop-blur-md transition-colors hover:border-white hover:bg-white hover:text-[#0e0e12] cursor-pointer"
              aria-label="Next machine"
            >
              <ChevronRight className="size-4" />
            </button>
          </div>
        </div>
      </section>

      <FullScreenMachineModal
        machine={fullInspectOpen ? current : null}
        onClose={() => setFullInspectOpen(false)}
        onPrevMachine={prevSlide}
        onNextMachine={nextSlide}
      />
    </>
  );
}

