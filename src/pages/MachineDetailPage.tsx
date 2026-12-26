import { useEffect, useState } from 'react';
import {
  ArrowRight,
  Check,
  Download,
  FileText,
  GitCompareArrows,
  Maximize2,
  Plus,
} from 'lucide-react';
import { BRAND_CONSTELLATION_NODES } from '../data/brands';
import { MACHINES, SITE_INFO, getMachineBySlug } from '../data/machines';
import { useCustomerWorkspace } from '../context/CustomerWorkspaceContext';
import { FullScreenMachineModal } from '../components/site/FullScreenMachineModal';
import { Link } from '../router';
import { MachineSpotlightCard } from '../components/site/MachineCards';
import { Button } from '../components/ui/button';

export function MachineDetailPage({ slug }: { slug: string }) {
  const machine = getMachineBySlug(slug);
  const { toggleCompare, isInCompare, addToRfq, isInRfq } = useCustomerWorkspace();
  const [activeImgIdx, setActiveImgIdx] = useState(0);
  const [zoomOpen, setZoomOpen] = useState(false);

  useEffect(() => {
    setActiveImgIdx(0);
    setZoomOpen(false);
  }, [slug]);

  if (!machine) {
    return (
      <div className="flex min-h-[80vh] flex-col items-center justify-center gap-6 bg-ink px-4 pt-24 text-center text-ink-foreground">
        <h1 className="display-lg">Machine not found.</h1>
        <Button asChild variant="signal" size="xl">
          <Link to="/machines">View all machines</Link>
        </Button>
      </div>
    );
  }

  const galleryImages = Array.from(new Set([machine.image, ...machine.gallery]));
  const currentStageImage = galleryImages[activeImgIdx] ?? machine.image;
  const parentBrand = BRAND_CONSTELLATION_NODES.find(
    (b) => b.brandKey === (machine.brand ?? 'IMA SpA'),
  );

  const sameCategory = MACHINES.filter(
    (m) => m.slug !== machine.slug && m.category === machine.category
  ).slice(0, 3);
  const relatedMachines =
    sameCategory.length >= 3
      ? sameCategory
      : [
          ...sameCategory,
          ...MACHINES.filter((m) => m.slug !== machine.slug && m.category !== machine.category),
        ].slice(0, 3);

  const fullSpecs = [
    ...machine.specs,
    { label: 'Principal Brand', value: machine.brand ?? 'IMA SpA' },
    { label: 'Origin', value: machine.origin ?? 'Brescia, Italy' },
    { label: 'Service SLA', value: '24/7 · ≤ 2 h on-site in Dhaka zone (26 In-House Engineers)' },
  ].filter((spec, idx, arr) => arr.findIndex((s) => s.label === spec.label) === idx);

  const inCompare = isInCompare(machine.slug);
  const inRfq = isInRfq(machine.slug);

  return (
    <>
      <section className="relative min-h-[100svh] overflow-hidden bg-ink text-ink-foreground">
        <div className="absolute inset-0 studio-luxury" />
        <p
          aria-hidden={true}
          className="wordmark pointer-events-none absolute inset-x-0 top-[18%] select-none whitespace-nowrap px-4 text-center text-[clamp(2.2rem,7.2vw,9rem)] tracking-[0.22em] leading-none text-ink-foreground/[0.05]"
        >
          {machine.family}
        </p>
        <div className="relative flex min-h-[100svh] flex-col">
          <div className="site-container pt-28 sm:pt-32 text-center">
            <div className="flex flex-wrap items-center justify-center gap-2 text-xs text-ink-muted">
              {parentBrand ? (
                <Link
                  to="/brands/$brandId"
                  params={{ brandId: parentBrand.id }}
                  className="font-semibold text-white hover:underline"
                >
                  {parentBrand.shortName}
                </Link>
              ) : (
                <span>{machine.brand ?? 'IMA SpA'}</span>
              )}
              <span aria-hidden="true">·</span>
              <span>{machine.badge}</span>
              <span aria-hidden="true">·</span>
              <span>{machine.category}</span>
            </div>

            <h1 className="display-hero mt-4 animate-slide-title">{machine.headline}</h1>

            {machine.floatingFeatures && machine.floatingFeatures.length > 0 && (
              <div className="mt-5 flex flex-wrap justify-center gap-2">
                {machine.floatingFeatures.slice(0, 4).map((feat) => (
                  <span
                    key={feat}
                    className="rounded-md border border-white/15 bg-white/8 px-3 py-1 text-xs font-medium text-white/90"
                  >
                    {feat}
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="relative flex flex-1 flex-col items-center justify-center px-[6vw] py-8">
            <div className="pointer-events-none absolute size-80 rounded-full bg-signal/20 blur-3xl" />
            <div className="pointer-events-none absolute size-64 rounded-full bg-[#009246]/15 blur-3xl" />
            <div
              onClick={() => setZoomOpen(true)}
              className="group relative flex w-full max-w-[1040px] items-center justify-center rounded-3xl p-4 sm:p-8 cursor-zoom-in"
            >
              <img
                key={currentStageImage}
                src={currentStageImage}
                alt={machine.name}
                referrerPolicy="no-referrer"
                className="machine-shadow machine-reflect max-h-[46vh] w-full object-contain transition-transform duration-300 group-hover:scale-[1.02]"
              />
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setZoomOpen(true);
                }}
                className="glass absolute right-4 bottom-4 inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/20 cursor-pointer"
              >
                <Maximize2 className="size-3.5" /> Inspect HD
              </button>
            </div>

            {galleryImages.length > 1 && (
              <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
                {galleryImages.map((imgUrl, idx) => (
                  <button
                    key={imgUrl + idx}
                    type="button"
                    onClick={() => setActiveImgIdx(idx)}
                    className={`overflow-hidden rounded-xl border p-1.5 transition-all cursor-pointer ${
                      activeImgIdx === idx
                        ? 'border-signal bg-white/15 ring-1 ring-signal'
                        : 'border-white/15 bg-white/5 opacity-75 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={imgUrl}
                      alt={`${machine.name} angle ${idx + 1}`}
                      referrerPolicy="no-referrer"
                      className="h-12 w-16 rounded object-contain"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="site-container grid grid-cols-1 sm:grid-cols-2 gap-y-6 sm:gap-y-8 pb-12 sm:pb-14 lg:grid-cols-4">
            {machine.specs.map((spec) => (
              <div key={spec.label} className="border-l border-ink-border pl-5">
                <p className="font-display text-[clamp(1.35rem,2.4vw,2.25rem)] tabular-nums">
                  {spec.value}
                </p>
                <p className="mt-1 text-sm text-ink-muted">{spec.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="site-container grid gap-12 py-28 lg:grid-cols-[1fr_1.2fr]">
        <div>
          <p className="eyebrow text-signal">
            {machine.brand ?? 'IMA SpA'} · {machine.origin ?? 'Italy'}
          </p>
          <h2 className="display-lg mt-2">{machine.tagline}</h2>
          {parentBrand && (
            <div className="mt-6">
              <Link
                to="/brands/$brandId"
                params={{ brandId: parentBrand.id }}
                className="inline-flex items-center gap-2 text-sm font-semibold text-foreground underline underline-offset-4 hover:text-signal"
              >
                Explore full {parentBrand.shortName} Brand Website <ArrowRight className="size-4" />
              </Link>
            </div>
          )}
        </div>
        <div>
          <p className="text-xl font-light leading-relaxed text-muted-foreground">
            {machine.description}
          </p>
          <p className="mt-6 text-base leading-relaxed text-muted-foreground">
            Delivered direct from {machine.origin ?? 'Europe'} to Dhaka, commissioned on your floor
            and supported 24/7 by our 26 in-house engineers — with genuine OEM spares in stock in
            our Dhaka warehouse.
          </p>
          <div className="mt-10 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => addToRfq(machine.slug, 1, true)}
              className={`inline-flex items-center gap-2 rounded-xl px-6 py-3.5 text-sm font-semibold transition-colors cursor-pointer ${
                inRfq
                  ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                  : 'bg-ink text-ink-foreground hover:bg-ink/90'
              }`}
            >
              {inRfq ? (
                <>
                  <Check className="size-4" /> Added to Line Quote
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
              className={`inline-flex items-center gap-2 rounded-xl border px-5 py-3.5 text-sm font-semibold transition-colors cursor-pointer ${
                inCompare
                  ? 'border-signal bg-signal text-white'
                  : 'border-border bg-background text-foreground hover:bg-muted'
              }`}
            >
              <GitCompareArrows className="size-4" />
              {inCompare ? 'Comparing Model' : 'Compare Specs'}
            </button>

            <Button asChild variant="outline" size="xl">
              <Link to="/contact">Schedule Factory Audit</Link>
            </Button>

            {machine.pdfUrl && (
              <Button asChild variant="signal" size="xl">
                <a href={machine.pdfUrl} target="_blank" rel="noopener noreferrer">
                  <FileText className="size-4" />{' '}
                  {machine.pdfTitle ?? 'Official PDF Brochure'}
                </a>
              </Button>
            )}

            <Button asChild variant="outline" size="xl">
              <a href={SITE_INFO.phoneHref}>Call {SITE_INFO.phone}</a>
            </Button>
          </div>
        </div>
      </section>

      <section className="bg-muted py-24">
        <div className="site-container">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow text-signal">Studio &amp; Technical Sheets</p>
              <h2 className="display-md mt-2">In detail.</h2>
            </div>
            {machine.pdfUrl && (
              <a
                href={machine.pdfUrl}
                target="_blank"
                rel="noopener noreferrer"
                download
                className="inline-flex items-center gap-2 rounded-full border border-border bg-background px-5 py-2.5 text-xs font-semibold text-foreground transition-colors hover:bg-accent"
              >
                <Download className="size-4 text-signal" /> Download Complete PDF Catalogue
              </a>
            )}
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            {machine.gallery.map((imgUrl, idx) => (
              <button
                key={imgUrl + idx}
                type="button"
                onClick={() => {
                  const foundIdx = galleryImages.indexOf(imgUrl);
                  setActiveImgIdx(foundIdx >= 0 ? foundIdx : 0);
                  setZoomOpen(true);
                }}
                className={`studio-luxury group relative flex items-center justify-center overflow-hidden rounded-2xl border border-white/15 p-6 shadow-xl cursor-zoom-in ${
                  idx === 0
                    ? 'aspect-[4/3] md:col-span-2 md:row-span-2 md:aspect-auto'
                    : 'aspect-[4/3]'
                }`}
              >
                <img
                  src={imgUrl}
                  alt={`${machine.name} detail ${idx + 1}`}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="machine-shadow max-h-full w-full rounded-lg object-contain transition-transform duration-300 group-hover:scale-[1.03]"
                />
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="site-container py-16 sm:py-24">
        <h2 className="display-md mb-8 sm:mb-10">Technical specifications.</h2>
        <dl className="divide-y divide-border border-y border-border">
          {fullSpecs.map((spec) => (
            <div key={spec.label} className="grid grid-cols-1 gap-1.5 py-4 sm:grid-cols-2 sm:gap-4 sm:py-5">
              <dt className="text-sm sm:text-base text-muted-foreground">{spec.label}</dt>
              <dd className="text-base sm:text-lg font-medium tabular-nums">{spec.value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="bg-ink py-24 text-ink-foreground">
        <div className="site-container">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
            <h2 className="display-md">More from the fleet.</h2>
            <Button asChild variant="glass" size="xl">
              <Link to="/machines">All machines ({MACHINES.length})</Link>
            </Button>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            {relatedMachines.map((rel) => (
              <MachineSpotlightCard key={rel.slug} machine={rel} />
            ))}
          </div>
        </div>
      </section>

      <FullScreenMachineModal
        machine={zoomOpen ? machine : null}
        initialImageIdx={activeImgIdx}
        onClose={() => setZoomOpen(false)}
      />
    </>
  );
}

