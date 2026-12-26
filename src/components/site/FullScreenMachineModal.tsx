import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Download,
  GitCompareArrows,
  Maximize,
  Minimize,
  Plus,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { Machine } from '../../data/machines';
import { useCustomerWorkspace } from '../../context/CustomerWorkspaceContext';
import { Link } from '../../router';

interface FullScreenMachineModalProps {
  machine: Machine | null;
  onClose: () => void;
  initialImageIdx?: number;
  onPrevMachine?: () => void;
  onNextMachine?: () => void;
}

export function FullScreenMachineModal({
  machine,
  onClose,
  initialImageIdx = 0,
  onPrevMachine,
  onNextMachine,
}: FullScreenMachineModalProps) {
  const { toggleCompare, isInCompare, addToRfq, isInRfq } = useCustomerWorkspace();
  const [imgIdx, setImgIdx] = useState(initialImageIdx);
  const [zoomed, setZoomed] = useState(false);
  const [isNativeFullscreen, setIsNativeFullscreen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setImgIdx(initialImageIdx);
    setZoomed(false);
  }, [machine?.slug, initialImageIdx]);

  useEffect(() => {
    if (!machine) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !document.fullscreenElement) {
        onClose();
      } else if (e.key === 'ArrowLeft' && onPrevMachine) {
        onPrevMachine();
      } else if (e.key === 'ArrowRight' && onNextMachine) {
        onNextMachine();
      }
    };
    const onFsChange = () => {
      setIsNativeFullscreen(Boolean(document.fullscreenElement));
    };
    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('fullscreenchange', onFsChange);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('fullscreenchange', onFsChange);
      if (document.fullscreenElement) {
        document.exitFullscreen().catch(() => undefined);
      }
    };
  }, [machine, onClose, onPrevMachine, onNextMachine]);

  if (!machine) return null;

  const images = Array.from(new Set([machine.image, ...machine.gallery]));
  const activeImage = images[imgIdx] ?? machine.image;
  const inCompare = isInCompare(machine.slug);
  const inRfq = isInRfq(machine.slug);

  const toggleBrowserFullscreen = async () => {
    try {
      if (!document.fullscreenElement && containerRef.current?.requestFullscreen) {
        await containerRef.current.requestFullscreen();
      } else if (document.fullscreenElement && document.exitFullscreen) {
        await document.exitFullscreen();
      }
    } catch {
      // Ignore fullscreen denial on restricted embeds gracefully
    }
  };

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 z-[120] flex h-[100dvh] w-screen flex-col bg-[#050914] text-white animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-label={`Full-screen details for ${machine.name}`}
    >
      {/* Top Precision Control Bar */}
      <header className="flex shrink-0 items-center justify-between gap-3 border-b border-white/10 bg-[#080d18] px-4 py-3 sm:px-6">
        <div className="min-w-0 flex-1">
          <p className="truncate text-[11px] font-semibold text-emerald-400">
            {machine.brand ?? 'IMA SpA'} · {machine.category} · {machine.badge}
          </p>
          <h2 className="truncate font-display text-lg sm:text-xl font-bold text-white">
            {machine.name}
          </h2>
        </div>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          {onPrevMachine && onNextMachine && (
            <div className="hidden sm:flex items-center gap-1 mr-1">
              <button
                type="button"
                onClick={onPrevMachine}
                className="inline-flex size-10 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-white hover:bg-white/15 cursor-pointer"
                aria-label="Previous machine"
              >
                <ChevronLeft className="size-4" />
              </button>
              <button
                type="button"
                onClick={onNextMachine}
                className="inline-flex size-10 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-white hover:bg-white/15 cursor-pointer"
                aria-label="Next machine"
              >
                <ChevronRight className="size-4" />
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={() => setZoomed((z) => !z)}
            className={`inline-flex h-10 items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              zoomed
                ? 'border-emerald-400 bg-emerald-500/20 text-emerald-200'
                : 'border-white/15 bg-white/5 text-white hover:bg-white/15'
            }`}
            aria-label={zoomed ? 'Reset image zoom' : 'Zoom image'}
          >
            {zoomed ? <ZoomOut className="size-4" /> : <ZoomIn className="size-4" />}
            <span className="hidden sm:inline">{zoomed ? '1× Fit' : 'Zoom 1.7×'}</span>
          </button>

          <button
            type="button"
            onClick={toggleBrowserFullscreen}
            className="hidden sm:inline-flex h-10 items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 text-xs font-semibold text-white hover:bg-white/15 cursor-pointer whitespace-nowrap"
            aria-label={isNativeFullscreen ? 'Exit browser fullscreen' : 'Enter browser fullscreen'}
          >
            {isNativeFullscreen ? <Minimize className="size-4" /> : <Maximize className="size-4" />}
            <span>{isNativeFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="inline-flex size-10 items-center justify-center rounded-xl border border-white/20 bg-white/10 text-white hover:bg-white/20 cursor-pointer"
            aria-label="Close full-screen preview"
          >
            <X className="size-5" />
          </button>
        </div>
      </header>

      {/* Main Responsive Split Stage (Stacked scrollable on Phone/Tablet, Side-by-Side on PC) */}
      <div className="flex-1 overflow-y-auto lg:overflow-hidden">
        <div className="grid min-h-full lg:h-full lg:grid-cols-12">
          {/* Left / Top: Giant Studio Machinery Stage */}
          <div className="studio-luxury relative flex flex-col justify-between p-4 sm:p-6 lg:col-span-7 lg:border-r lg:border-white/10 lg:p-8">
            <div
              onClick={() => setZoomed((z) => !z)}
              className="relative flex min-h-[38vh] sm:min-h-[46vh] lg:flex-1 items-center justify-center overflow-auto rounded-2xl border border-white/10 bg-black/30 p-4 cursor-zoom-in"
            >
              <img
                src={activeImage}
                alt={machine.name}
                referrerPolicy="no-referrer"
                className={`machine-shadow max-h-[55vh] lg:max-h-[68vh] w-auto object-contain transition-transform duration-300 ${
                  zoomed ? 'scale-150 sm:scale-[1.7] cursor-zoom-out' : 'scale-100'
                }`}
              />
            </div>

            {/* Angle Switcher + Mobile Prev/Next */}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2 overflow-x-auto pb-1">
                {images.map((url, idx) => (
                  <button
                    key={url + idx}
                    type="button"
                    onClick={() => {
                      setImgIdx(idx);
                      setZoomed(false);
                    }}
                    className={`h-14 w-18 shrink-0 overflow-hidden rounded-xl border p-1 transition-all cursor-pointer ${
                      idx === imgIdx
                        ? 'border-emerald-400 bg-white/15 ring-1 ring-emerald-400'
                        : 'border-white/15 bg-white/5 opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={url}
                      alt={`${machine.name} view ${idx + 1}`}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-contain"
                    />
                  </button>
                ))}
              </div>

              {onPrevMachine && onNextMachine && (
                <div className="flex sm:hidden items-center gap-2 ml-auto">
                  <button
                    type="button"
                    onClick={onPrevMachine}
                    className="inline-flex h-10 items-center gap-1 rounded-xl border border-white/15 bg-white/10 px-3 text-xs font-semibold text-white"
                  >
                    <ChevronLeft className="size-4" /> Prev
                  </button>
                  <button
                    type="button"
                    onClick={onNextMachine}
                    className="inline-flex h-10 items-center gap-1 rounded-xl border border-white/15 bg-white/10 px-3 text-xs font-semibold text-white"
                  >
                    Next <ChevronRight className="size-4" />
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Right / Bottom: Complete Scrollable Engineering Datasheet */}
          <div className="flex flex-col justify-between bg-[#080d18] p-5 sm:p-7 lg:col-span-5 lg:h-full lg:overflow-y-auto">
            <div className="space-y-6">
              <div>
                <p className="text-xs font-semibold text-emerald-400">
                  {machine.brand ?? 'IMA SpA'} · {machine.origin ?? 'Italy'}
                </p>
                <h3 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-white">
                  {machine.name}
                </h3>
                <p className="mt-2 text-base font-medium text-white/85">{machine.tagline}</p>
                <p className="mt-3 text-sm leading-relaxed text-white/70">{machine.description}</p>
              </div>

              {machine.floatingFeatures && machine.floatingFeatures.length > 0 && (
                <div>
                  <p className="mb-2 text-xs font-semibold text-white/55">Key Highlights</p>
                  <ul className="space-y-1.5 text-xs sm:text-sm text-white/85">
                    {machine.floatingFeatures.map((feat) => (
                      <li key={feat} className="flex items-start gap-2">
                        <Check className="mt-0.5 size-3.5 shrink-0 text-emerald-400" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div>
                <p className="mb-2.5 text-xs font-semibold text-white/55">
                  Technical Specifications
                </p>
                <dl className="divide-y divide-white/10 rounded-xl border border-white/10 bg-[#0b1222]">
                  {machine.specs.map((spec) => (
                    <div
                      key={spec.label}
                      className="flex items-center justify-between gap-4 px-4 py-3 text-xs sm:text-sm"
                    >
                      <dt className="text-white/60">{spec.label}</dt>
                      <dd className="text-right font-mono font-semibold text-white tabular-nums">
                        {spec.value}
                      </dd>
                    </div>
                  ))}
                  <div className="flex items-center justify-between gap-4 px-4 py-3 text-xs sm:text-sm">
                    <dt className="text-white/60">Support</dt>
                    <dd className="text-right font-medium text-white">
                      24/7 Dhaka Engineering Desk
                    </dd>
                  </div>
                </dl>
              </div>
            </div>

            {/* Sticky Bottom Action Bar */}
            <div className="mt-6 flex flex-wrap gap-2.5 border-t border-white/10 pt-5">
              <button
                type="button"
                onClick={() => {
                  addToRfq(machine.slug, 1, true);
                  onClose();
                }}
                className={`inline-flex flex-1 min-w-[150px] min-h-[44px] items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
                  inRfq
                    ? 'bg-emerald-600 text-white'
                    : 'bg-[#CE2B37] text-white hover:opacity-90'
                }`}
              >
                {inRfq ? (
                  <>
                    <Check className="size-4" /> In Line Quote
                  </>
                ) : (
                  <>
                    <Plus className="size-4" /> Add to Line Quote
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => toggleCompare(machine.slug)}
                className={`inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border px-4 py-2.5 text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                  inCompare
                    ? 'border-emerald-400 bg-emerald-500/20 text-emerald-200'
                    : 'border-white/20 bg-white/5 text-white hover:bg-white/15'
                }`}
              >
                <GitCompareArrows className="size-4" />
                {inCompare ? 'Comparing' : 'Compare'}
              </button>

              {machine.pdfUrl && (
                <a
                  href={machine.pdfUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-white/20 bg-white/5 px-4 py-2.5 text-xs sm:text-sm font-semibold text-white hover:bg-white/15"
                >
                  <Download className="size-4" /> PDF
                </a>
              )}

              <Link
                to="/machines/$slug"
                params={{ slug: machine.slug }}
                onClick={onClose}
                className="inline-flex w-full min-h-[44px] items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.06] px-4 py-2.5 text-xs sm:text-sm font-semibold text-white hover:bg-white/12"
              >
                Open Full Machine Page <ArrowRight className="size-4" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
