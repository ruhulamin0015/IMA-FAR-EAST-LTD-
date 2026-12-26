import { useState } from 'react';
import { Check, GitCompareArrows, Maximize2, Plus } from 'lucide-react';
import { Link } from '../../router';
import { Machine } from '../../data/machines';
import { useCustomerWorkspace } from '../../context/CustomerWorkspaceContext';
import { ArrowCircle } from './ArrowCircle';

export function MachineShowcaseCard({ machine }: { machine: Machine }) {
  const { toggleCompare, isInCompare, addToRfq, isInRfq } = useCustomerWorkspace();
  const compared = isInCompare(machine.slug);
  const quoted = isInRfq(machine.slug);

  return (
    <Link
      to="/machines/$slug"
      params={{ slug: machine.slug }}
      className="group relative flex flex-col justify-between overflow-hidden rounded-lg border border-white/12 bg-ink-soft text-ink-foreground shadow-xl transition-all duration-300 hover:-translate-y-1 hover:border-white/30"
    >
      <div className="absolute inset-0 studio-luxury" />
      <div className="pointer-events-none absolute inset-x-0 top-0 z-20 h-[2px] bg-white/25 transition-colors group-hover:bg-signal" />

      {/* Clean Unboxed Metadata Header */}
      <div className="relative z-10 flex items-center justify-between gap-2 px-5 pt-5 text-[11px] font-medium text-white/70">
        <span className="truncate font-semibold text-white/90">
          {machine.brand ?? 'IMA SpA'} <span aria-hidden="true">·</span> {machine.category}
        </span>
        <span className="shrink-0 truncate max-w-[140px] text-white/55">{machine.badge}</span>
      </div>

      {/* Studio Pedestal Stage */}
      <div className="relative z-10 mx-5 my-4 flex aspect-[16/10] items-center justify-center overflow-hidden rounded-md bg-gradient-to-b from-white/[0.05] to-black/35 p-4 ring-1 ring-white/10">
        <img
          src={machine.image}
          alt={machine.name}
          loading="lazy"
          referrerPolicy="no-referrer"
          className="machine-shadow max-h-full max-w-full object-contain transition-transform duration-500 group-hover:scale-[1.04]"
        />
      </div>

      {/* Card Footer Info, Specs & Customer Quick Actions */}
      <div className="relative z-10 flex flex-col justify-between border-t border-white/10 bg-ink/80 px-5 pb-5 pt-4 backdrop-blur-sm">
        <div>
          <h3 className="font-display text-lg sm:text-xl font-semibold text-white leading-snug">
            {machine.name}
          </h3>
          <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-white/70">
            {machine.tagline}
          </p>
          {machine.specs[0] && (
            <p className="mt-2.5 text-xs text-white/60">
              {machine.specs[0].label}:{' '}
              <span className="font-mono font-semibold text-white tabular-nums">
                {machine.specs[0].value}
              </span>
            </p>
          )}
        </div>

        <div className="mt-4 flex items-center justify-between gap-2 border-t border-white/10 pt-3">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                toggleCompare(machine.slug);
              }}
              className={`inline-flex items-center gap-1 rounded-sm border px-2.5 py-1.5 text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                compared
                  ? 'border-white bg-white text-[#0e0e12]'
                  : 'border-white/20 bg-white/5 text-white/80 hover:bg-white/15 hover:text-white'
              }`}
            >
              <GitCompareArrows className="size-3" />
              {compared ? 'Comparing' : 'Compare'}
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                addToRfq(machine.slug, 1, false);
              }}
              className={`inline-flex items-center gap-1 rounded-sm px-2.5 py-1.5 text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                quoted
                  ? 'bg-signal text-white'
                  : 'bg-white/10 text-white hover:bg-white/20'
              }`}
            >
              {quoted ? <Check className="size-3" /> : <Plus className="size-3" />}
              {quoted ? 'In Quote' : 'Quote'}
            </button>
          </div>
          <ArrowCircle />
        </div>
      </div>
    </Link>
  );
}

export function MachineSpotlightCard({
  machine,
  indexNumber,
  featured = false,
  onInspectModal,
}: {
  machine: Machine;
  indexNumber?: number;
  featured?: boolean;
  onInspectModal?: (machine: Machine) => void;
}) {
  const { toggleCompare, isInCompare, addToRfq, isInRfq } = useCustomerWorkspace();
  const [imgFailed, setImgFailed] = useState(false);
  const compared = isInCompare(machine.slug);
  const quoted = isInRfq(machine.slug);

  return (
    <Link
      to="/machines/$slug"
      params={{ slug: machine.slug }}
      className="group relative flex h-full flex-col justify-between overflow-hidden rounded-lg border border-black/[0.08] bg-[#f4f5f7] text-[#0e0e12] transition-all duration-300 hover:-translate-y-1 hover:border-black/20 hover:shadow-[0_24px_48px_-14px_rgba(14,14,18,0.14)]"
    >
      {/* Top Unboxed Porsche Architectural Header */}
      <div className="flex items-center justify-between gap-2 px-5 pt-4 text-[11px] uppercase tracking-[0.14em]">
        <span className="truncate font-semibold text-[#0e0e12]">
          {indexNumber !== undefined && (
            <span className="mr-1.5 font-mono text-[#64748b] tabular-nums">
              {String(indexNumber).padStart(2, '0')}
            </span>
          )}
          {machine.brand ?? 'IMA SpA'}
        </span>
        <span className="shrink-0 truncate max-w-[160px] font-medium text-[#64748b]">
          {machine.category}
        </span>
      </div>

      {/* Expansive Light Studio Pedestal — 100% Full Uncropped Machine Clarity */}
      <div
        className={`relative mx-4 my-3 flex items-center justify-center overflow-hidden rounded-md bg-[radial-gradient(ellipse_at_center,#ffffff_0%,#f8f9fb_76%,#eceef2_100%)] ring-1 ring-black/[0.04] ${
          featured ? 'aspect-[16/9] p-5 sm:p-7' : 'aspect-[16/10] p-4 sm:p-6'
        }`}
      >
        {imgFailed ? (
          <div className="flex h-full w-full items-center justify-center text-xs font-medium text-neutral-500">
            {machine.name}
          </div>
        ) : (
          <img
            src={machine.image}
            alt={`${machine.name} — ${machine.brand ?? 'IMA SpA'} (${machine.category})`}
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="h-full w-full object-contain drop-shadow-[0_14px_22px_rgba(14,14,18,0.16)] transition-transform duration-500 group-hover:scale-[1.04]"
          />
        )}
      </div>

      {/* Crisp Editorial Typography + Spec + Porsche Architectural Actions */}
      <div className="flex flex-1 flex-col justify-between gap-3 border-t border-black/[0.06] bg-white/85 px-5 py-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <h3
              className={`font-display ${
                featured ? 'text-xl sm:text-2xl' : 'text-lg sm:text-xl'
              } font-semibold tracking-tight text-[#0e0e12] leading-snug line-clamp-2`}
            >
              {machine.name}
            </h3>
            <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#525660]">
              {machine.tagline}
            </p>
            {machine.specs[0] && (
              <p className="mt-2.5 text-[11px] text-[#64748b]">
                {machine.specs[0].label}:{' '}
                <span className="font-mono font-semibold text-[#0e0e12] tabular-nums">
                  {machine.specs[0].value}
                </span>
              </p>
            )}
          </div>
          <div className="shrink-0 pt-0.5">
            <ArrowCircle dark={true} />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 border-t border-black/[0.06] pt-3">
          {onInspectModal && (
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onInspectModal(machine);
              }}
              aria-label={`Full screen view of ${machine.name}`}
              className="inline-flex min-h-[36px] items-center gap-1 rounded-sm border border-black/15 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-[#0e0e12] transition-colors hover:border-[#0e0e12] hover:bg-[#0e0e12] hover:text-white cursor-pointer whitespace-nowrap shrink-0"
            >
              <Maximize2 className="size-3" />
              Full View
            </button>
          )}
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              toggleCompare(machine.slug);
            }}
            className={`inline-flex min-h-[36px] items-center gap-1 rounded-sm border px-2.5 py-1.5 text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              compared
                ? 'border-[#0e0e12] bg-[#0e0e12] text-white'
                : 'border-black/15 bg-white text-[#525660] hover:border-black/40 hover:text-[#0e0e12]'
            }`}
          >
            <GitCompareArrows className="size-3" />
            {compared ? 'Comparing' : 'Compare'}
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              addToRfq(machine.slug, 1, false);
            }}
            className={`inline-flex min-h-[36px] items-center gap-1 rounded-sm px-2.5 py-1.5 text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              quoted
                ? 'bg-signal text-white'
                : 'border border-black/15 bg-[#f4f5f7] text-[#0e0e12] hover:border-signal hover:bg-signal hover:text-white'
            }`}
          >
            {quoted ? <Check className="size-3" /> : <Plus className="size-3" />}
            {quoted ? 'In Quote' : 'Quote'}
          </button>
        </div>
      </div>
    </Link>
  );
}

export function MachineCatalogCard({ machine }: { machine: Machine }) {
  const { toggleCompare, isInCompare, addToRfq, isInRfq } = useCustomerWorkspace();
  const compared = isInCompare(machine.slug);
  const quoted = isInRfq(machine.slug);

  return (
    <Link
      to="/machines/$slug"
      params={{ slug: machine.slug }}
      className="group flex flex-col justify-between rounded-2xl border border-border bg-background p-4 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
    >
      <div>
        <div className="studio-luxury relative flex aspect-[16/10] items-center justify-center overflow-hidden rounded-xl p-4">
          <img
            src={machine.image}
            alt={machine.name}
            loading="lazy"
            referrerPolicy="no-referrer"
            className="machine-shadow max-h-full max-w-full object-contain transition-transform duration-500 group-hover:scale-[1.04]"
          />
        </div>
        <div className="px-1 pt-4">
          <p className="text-xs font-medium text-muted-foreground">
            <span className="font-semibold text-foreground">{machine.brand ?? 'IMA SpA'}</span>{' '}
            <span aria-hidden="true">·</span> {machine.category}
          </p>
          <h3 className="mt-1 font-display text-xl font-semibold text-foreground">
            {machine.name}
          </h3>
          <p className="mt-1.5 line-clamp-2 text-sm text-muted-foreground">
            {machine.tagline}
          </p>
        </div>
      </div>

      <div className="mt-4 space-y-3 border-t border-border px-1 pt-3">
        <div className="flex items-center justify-between">
          <div className="text-xs text-muted-foreground">
            <span className="font-mono font-semibold text-foreground tabular-nums">
              {machine.specs[0]?.value}
            </span>{' '}
            · {machine.specs[0]?.label}
          </div>
          <ArrowCircle dark={true} />
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              toggleCompare(machine.slug);
            }}
            className={`inline-flex flex-1 items-center justify-center gap-1 rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold transition-colors cursor-pointer ${
              compared
                ? 'border-emerald-600 bg-emerald-600/10 text-emerald-700'
                : 'border-border bg-muted/50 text-foreground hover:bg-accent'
            }`}
          >
            <GitCompareArrows className="size-3" />
            {compared ? 'Comparing' : 'Compare'}
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              addToRfq(machine.slug, 1, false);
            }}
            className={`inline-flex flex-1 items-center justify-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold transition-colors cursor-pointer ${
              quoted
                ? 'bg-emerald-600 text-white'
                : 'bg-foreground text-background hover:opacity-90'
            }`}
          >
            {quoted ? <Check className="size-3" /> : <Plus className="size-3" />}
            {quoted ? 'In Quote' : 'Add to Quote'}
          </button>
        </div>
      </div>
    </Link>
  );
}

export function DiscoverCard({
  to,
  image,
  alt,
  title,
}: {
  to: string;
  image: string;
  alt: string;
  title: string;
}) {
  return (
    <Link
      to={to}
      className="group relative block aspect-square overflow-hidden rounded-2xl text-ink-foreground"
    >
      <div className="absolute inset-0 studio transition-transform duration-[1200ms] group-hover:scale-105" />
      <div className="absolute inset-0 flex items-center justify-center px-[10%] pb-[18%]">
        <img
          src={image}
          alt={alt}
          loading="lazy"
          referrerPolicy="no-referrer"
          className="machine-shadow max-h-[62%] w-full object-contain transition-transform duration-[1200ms] group-hover:scale-[1.06]"
        />
      </div>
      <div className="absolute inset-0 shade-card" />
      <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-7">
        <p className="font-display text-2xl leading-tight">{title}</p>
        <ArrowCircle />
      </div>
    </Link>
  );
}
