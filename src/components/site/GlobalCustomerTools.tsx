import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  ClipboardList,
  Download,
  FileText,
  GitCompareArrows,
  Maximize2,
  MessageCircle,
  Minimize2,
  Minus,
  Plus,
  Printer,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { BRAND_CONSTELLATION_NODES, CATEGORY_COLOR_MAP } from '../../data/brands';
import { MACHINES, MACHINE_CATEGORIES, Machine, PDF_CATALOGS, getMachineBySlug } from '../../data/machines';
import { useCustomerWorkspace } from '../../context/CustomerWorkspaceContext';
import { useRouter } from '../../router';

export function GlobalCustomerTools() {
  const { navigate } = useRouter();
  const {
    compareMachines,
    toggleCompare,
    removeCompare,
    clearCompare,
    isInCompare,
    rfqItems,
    rfqTotalUnits,
    addToRfq,
    setRfqQty,
    removeFromRfq,
    clearRfq,
    isInRfq,
    isFinderOpen,
    setFinderOpen,
    isCompareOpen,
    setCompareOpen,
    isRfqOpen,
    setRfqOpen,
    buildWhatsAppRfqUrl,
  } = useCustomerWorkspace();

  const [finderQuery, setFinderQuery] = useState('');
  const [finderBrand, setFinderBrand] = useState<string>('All');
  const [isFullCompare, setIsFullCompare] = useState(false);
  const finderInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (isFinderOpen) {
      window.setTimeout(() => finderInputRef.current?.focus(), 40);
    } else {
      setFinderQuery('');
      setFinderBrand('All');
    }
  }, [isFinderOpen]);

  const finderResults = useMemo(() => {
    const q = finderQuery.trim().toLowerCase();
    return MACHINES.filter((m) => {
      if (finderBrand !== 'All' && (m.brand ?? 'IMA SpA') !== finderBrand) return false;
      if (!q) return true;
      return (
        m.name.toLowerCase().includes(q) ||
        (m.brand ?? '').toLowerCase().includes(q) ||
        m.category.toLowerCase().includes(q) ||
        m.tagline.toLowerCase().includes(q) ||
        m.family.toLowerCase().includes(q) ||
        m.tags.some((t) => t.toLowerCase().includes(q)) ||
        m.specs.some((s) => s.value.toLowerCase().includes(q) || s.label.toLowerCase().includes(q))
      );
    }).slice(0, 18);
  }, [finderQuery, finderBrand]);

  const matchingCatalogs = useMemo(() => {
    const q = finderQuery.trim().toLowerCase();
    if (!q) return PDF_CATALOGS.slice(0, 4);
    return PDF_CATALOGS.filter(
      (c) =>
        c.title.toLowerCase().includes(q) ||
        c.brand.toLowerCase().includes(q) ||
        c.subtitle.toLowerCase().includes(q),
    ).slice(0, 4);
  }, [finderQuery]);

  // Collect all unique spec keys across up to 3 compared machines for side-by-side alignment
  const comparisonRows = useMemo(() => {
    const labels: string[] = [];
    for (const machine of compareMachines) {
      for (const spec of machine.specs) {
        if (!labels.includes(spec.label)) {
          labels.push(spec.label);
        }
      }
    }
    return labels;
  }, [compareMachines]);

  const rfqDetailedItems = useMemo(
    () =>
      rfqItems
        .map((item) => ({
          ...item,
          machine: getMachineBySlug(item.slug),
        }))
        .filter((entry): entry is { slug: string; qty: number; machine: Machine } =>
          Boolean(entry.machine),
        ),
    [rfqItems],
  );

  const handlePrintRfq = () => {
    if (typeof window !== 'undefined') {
      window.print();
    }
  };

  return (
    <>
      {/* =====================================================================
          1. COMPACT FLOATING WORKSPACE DOCK (Bottom-Right, Only When Active Items or Subtle Trigger)
         ===================================================================== */}
      {(compareMachines.length > 0 || rfqItems.length > 0) && (
        <div className="fixed bottom-3 right-32 sm:bottom-5 sm:right-40 z-40 flex max-w-[calc(100vw-9rem)] items-center gap-1.5 sm:gap-2 rounded-2xl border border-white/15 bg-[#090d16]/95 p-1.5 text-white shadow-[0_18px_45px_rgba(0,0,0,0.65)] backdrop-blur-xl">
          {compareMachines.length > 0 && (
            <button
              type="button"
              onClick={() => setCompareOpen(true)}
              className="inline-flex min-h-[40px] items-center gap-1.5 sm:gap-2 rounded-xl bg-white/10 px-3 sm:px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-white/20 cursor-pointer whitespace-nowrap"
            >
              <GitCompareArrows className="size-3.5 text-emerald-400" />
              <span>Compare</span>
              <span className="rounded-md bg-emerald-600 px-1.5 py-0.5 font-mono text-[10px] font-bold text-white tabular-nums">
                {compareMachines.length}/3
              </span>
            </button>
          )}

          {rfqItems.length > 0 && (
            <button
              type="button"
              onClick={() => setRfqOpen(true)}
              className="inline-flex min-h-[40px] items-center gap-1.5 sm:gap-2 rounded-xl bg-[#CE2B37] px-3 sm:px-3.5 py-2 text-xs font-semibold text-white transition-opacity hover:opacity-90 cursor-pointer whitespace-nowrap"
            >
              <ClipboardList className="size-3.5" />
              <span>Line Quote</span>
              <span className="rounded-md bg-black/25 px-1.5 py-0.5 font-mono text-[10px] font-bold text-white tabular-nums">
                {rfqTotalUnits}
              </span>
            </button>
          )}
        </div>
      )}

      {/* =====================================================================
          2. GLOBAL MACHINE, BRAND & BROCHURE QUICK FINDER (CMD+K)
         ===================================================================== */}
      {isFinderOpen && (
        <div
          className="fixed inset-0 z-[110] flex items-start justify-center bg-black/80 p-0 sm:px-4 sm:pt-[7vh] sm:pb-6 backdrop-blur-lg animate-fade-in"
          role="dialog"
          aria-modal="true"
          aria-label="Global machine & brand finder"
          onClick={() => setFinderOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex h-[100dvh] sm:h-auto sm:max-h-[85vh] w-full max-w-4xl flex-col overflow-hidden rounded-none sm:rounded-2xl border border-white/15 bg-[#080d18] text-white shadow-[0_32px_100px_rgba(0,0,0,0.9)]"
          >
            {/* Top Search Bar */}
            <div className="flex items-center gap-3 border-b border-white/10 px-4 py-3.5 sm:px-5 sm:py-4">
              <Search className="size-5 shrink-0 text-emerald-400" />
              <input
                ref={finderInputRef}
                type="search"
                value={finderQuery}
                onChange={(e) => setFinderQuery(e.target.value)}
                placeholder={`Search all ${MACHINES.length} machines, models (e.g. 890B, Typhoon, SR-3100, NRAY), specs or PDFs...`}
                className="w-full bg-transparent text-sm sm:text-base text-white placeholder:text-white/45 focus:outline-none"
              />
              <kbd className="hidden sm:inline-flex shrink-0 rounded-md border border-white/15 bg-white/5 px-2 py-0.5 font-mono text-[10px] text-white/60">
                ESC
              </kbd>
              <button
                type="button"
                onClick={() => setFinderOpen(false)}
                className="inline-flex size-10 shrink-0 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-white/75 hover:bg-white/15 hover:text-white cursor-pointer"
                aria-label="Close quick finder"
              >
                <X className="size-4" />
              </button>
            </div>

            {/* 5 Principal Brand Filter Bar */}
            <div className="flex items-center gap-1.5 overflow-x-auto border-b border-white/10 bg-black/25 px-5 py-2.5">
              <button
                type="button"
                onClick={() => setFinderBrand('All')}
                className={`rounded-lg px-3 py-1 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  finderBrand === 'All'
                    ? 'bg-white text-slate-950'
                    : 'text-white/70 hover:bg-white/10 hover:text-white'
                }`}
              >
                All Brands ({MACHINES.length})
              </button>
              {BRAND_CONSTELLATION_NODES.map((b) => {
                const active = finderBrand === b.brandKey;
                return (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => setFinderBrand(b.brandKey)}
                    style={
                      active
                        ? { backgroundColor: b.accentHex, color: '#ffffff' }
                        : undefined
                    }
                    className={`inline-flex items-center gap-2 rounded-lg px-3 py-1 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      active ? '' : 'text-white/70 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    <span>{b.shortName}</span>
                  </button>
                );
              })}
            </div>

            {/* Results Body */}
            <div className="flex-1 overflow-y-auto p-5 space-y-6">
              {/* Dedicated Brand Websites Strip */}
              <div>
                <p className="mb-2.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-white/50">
                  Dedicated Brand Websites
                </p>
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5">
                  {BRAND_CONSTELLATION_NODES.map((b) => (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => {
                        setFinderOpen(false);
                        navigate(`/brands/${b.id}`);
                      }}
                      className="group flex flex-col items-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] p-2.5 transition-colors hover:border-white/30 hover:bg-white/[0.07] cursor-pointer"
                    >
                      <div className="flex h-9 w-full items-center justify-center rounded-lg bg-white px-2 py-1">
                        <img
                          src={b.logoUrl}
                          alt={b.shortName}
                          referrerPolicy="no-referrer"
                          className="max-h-7 w-auto object-contain"
                        />
                      </div>
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-white/85 group-hover:text-white">
                        {b.shortName}
                        <ArrowUpRight className="size-3" />
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Quick Category Deep Links */}
              {!finderQuery.trim() && (
                <div>
                  <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-white/50">
                    Jump by Machinery Category
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {MACHINE_CATEGORIES.map((cat) => {
                      const theme = CATEGORY_COLOR_MAP[cat];
                      return (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => {
                            setFinderOpen(false);
                            navigate(`/brands/${theme.brandId}?category=${encodeURIComponent(cat)}`);
                          }}
                          className="rounded-lg border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-white/85 hover:border-white/30 hover:bg-white/10 cursor-pointer"
                        >
                          {cat}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Matching Machines */}
              <div>
                <div className="mb-2.5 flex items-center justify-between">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-white/50">
                    Machines ({finderResults.length} shown)
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setFinderOpen(false);
                      navigate('/machines');
                    }}
                    className="text-xs font-semibold text-emerald-400 hover:underline cursor-pointer"
                  >
                    Open Full 75-Machine Matrix →
                  </button>
                </div>

                {finderResults.length === 0 ? (
                  <div className="rounded-xl border border-white/10 bg-white/[0.02] p-8 text-center text-sm text-white/60">
                    No machines matched "{finderQuery}". Try model numbers like 890B, Typhoon, SR-3100,
                    MXC, 3000-11, or NRAY.
                  </div>
                ) : (
                  <div className="grid gap-2.5 sm:grid-cols-2">
                    {finderResults.map((m) => {
                      const compared = isInCompare(m.slug);
                      const quoted = isInRfq(m.slug);
                      return (
                        <div
                          key={m.slug}
                          className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-2.5 transition-colors hover:border-white/25 hover:bg-white/[0.06]"
                        >
                          <button
                            type="button"
                            onClick={() => {
                              setFinderOpen(false);
                              navigate(`/machines/${m.slug}`);
                            }}
                            className="flex min-w-0 flex-1 items-center gap-3 text-left cursor-pointer"
                          >
                            <div className="flex size-14 shrink-0 items-center justify-center rounded-lg bg-[#050914] p-1.5 border border-white/10">
                              <img
                                src={m.image}
                                alt={m.name}
                                referrerPolicy="no-referrer"
                                className="max-h-full max-w-full object-contain"
                              />
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="text-[10px] font-semibold text-emerald-400">
                                {m.brand ?? 'IMA SpA'} <span aria-hidden="true">·</span> {m.category}
                              </p>
                              <p className="truncate font-display text-sm font-semibold text-white">
                                {m.name}
                              </p>
                              <p className="truncate text-[11px] text-white/55 font-mono tabular-nums">
                                {m.specs[0] ? `${m.specs[0].label}: ${m.specs[0].value}` : m.tagline}
                              </p>
                            </div>
                          </button>

                          <div className="flex shrink-0 items-center gap-1">
                            <button
                              type="button"
                              onClick={() => toggleCompare(m.slug)}
                              title={compared ? 'Remove from Compare' : 'Add to Compare'}
                              className={`inline-flex size-8 items-center justify-center rounded-lg border text-xs transition-colors cursor-pointer ${
                                compared
                                  ? 'border-emerald-500 bg-emerald-500/20 text-emerald-300'
                                  : 'border-white/15 bg-white/5 text-white/70 hover:bg-white/15 hover:text-white'
                              }`}
                            >
                              <GitCompareArrows className="size-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => addToRfq(m.slug, 1, false)}
                              title={quoted ? 'Added to Quote Shortlist' : 'Add to Line Quote'}
                              className={`inline-flex size-8 items-center justify-center rounded-lg border text-xs transition-colors cursor-pointer ${
                                quoted
                                  ? 'border-rose-500 bg-rose-500/25 text-rose-200'
                                  : 'border-white/15 bg-white/5 text-white/70 hover:bg-white/15 hover:text-white'
                              }`}
                            >
                              {quoted ? <Check className="size-3.5" /> : <Plus className="size-3.5" />}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Matching PDF Brochures */}
              {matchingCatalogs.length > 0 && (
                <div>
                  <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-white/50">
                    Official Manufacturer PDF Brochures
                  </p>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {matchingCatalogs.map((cat) => (
                      <a
                        key={cat.id}
                        href={cat.pdfUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5 text-xs hover:border-white/30 hover:bg-white/[0.06]"
                      >
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-white">{cat.title}</p>
                          <p className="text-[11px] text-white/55">
                            {cat.brand} <span aria-hidden="true">·</span> {cat.pages} Pages
                          </p>
                        </div>
                        <Download className="size-4 shrink-0 text-emerald-400" />
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          3. SIDE-BY-SIDE MACHINE TECHNICAL COMPARISON MODAL (UP TO 3 MACHINES)
         ===================================================================== */}
      {isCompareOpen && (
        <div
          className={`fixed inset-0 z-[110] flex items-center justify-center bg-black/85 backdrop-blur-xl animate-fade-in ${
            isFullCompare ? 'p-0' : 'p-0 sm:p-4 lg:p-6'
          }`}
          role="dialog"
          aria-modal="true"
          aria-label="Machine technical specification comparison"
          onClick={() => {
            setIsFullCompare(false);
            setCompareOpen(false);
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`flex flex-col overflow-hidden border border-white/15 bg-[#070c17] text-white shadow-2xl transition-all ${
              isFullCompare
                ? 'h-[100dvh] w-screen max-w-none rounded-none'
                : 'h-[100dvh] sm:h-auto sm:max-h-[92vh] w-full max-w-6xl rounded-none sm:rounded-2xl'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-4 py-3.5 sm:px-6 sm:py-4">
              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-emerald-400">
                  Technical Specification Matrix
                </p>
                <h3 className="truncate font-display text-lg sm:text-2xl font-bold text-white">
                  Side-by-Side Comparison ({compareMachines.length} of 3)
                </h3>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {compareMachines.length > 0 && (
                  <button
                    type="button"
                    onClick={clearCompare}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-white/15 px-3 py-1.5 text-xs font-medium text-white/75 hover:bg-white/10 hover:text-white cursor-pointer"
                  >
                    <Trash2 className="size-3.5" />
                    <span className="hidden sm:inline">Clear All</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setIsFullCompare(false);
                    setCompareOpen(false);
                    setFinderOpen(true);
                  }}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-white/10 px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/20 cursor-pointer"
                >
                  <Plus className="size-3.5" />
                  Add Model
                </button>
                <button
                  type="button"
                  onClick={() => setIsFullCompare((v) => !v)}
                  className="hidden sm:inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/15 cursor-pointer"
                  aria-label={isFullCompare ? 'Restore window size' : 'Expand comparison full screen'}
                >
                  {isFullCompare ? (
                    <>
                      <Minimize2 className="size-3.5" /> Fit
                    </>
                  ) : (
                    <>
                      <Maximize2 className="size-3.5" /> Full Screen
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsFullCompare(false);
                    setCompareOpen(false);
                  }}
                  className="inline-flex size-10 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-white hover:bg-white/15 cursor-pointer"
                  aria-label="Close comparison"
                >
                  <X className="size-4" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-auto p-4 sm:p-6">
              {compareMachines.length === 0 ? (
                <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-8 sm:p-12 text-center">
                  <GitCompareArrows className="mx-auto size-10 text-emerald-400" />
                  <h4 className="mt-4 font-display text-xl font-semibold text-white">
                    No machines selected for comparison
                  </h4>
                  <p className="mx-auto mt-2 max-w-md text-sm text-white/65">
                    Click the Compare button on any machine card or open the Quick Finder to select
                    up to 3 models side-by-side.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setIsFullCompare(false);
                      setCompareOpen(false);
                      setFinderOpen(true);
                    }}
                    className="mt-6 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-emerald-500 cursor-pointer"
                  >
                    <Search className="size-4" />
                    Select Machines to Compare
                  </button>
                </div>
              ) : (
                <table className="w-full min-w-[660px] border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-white/10 align-top">
                      <th className="sticky left-0 z-10 w-36 sm:w-48 border-r border-white/10 bg-[#070c17] pb-5 pr-3 sm:pr-4 text-xs font-semibold uppercase tracking-wider text-white/55">
                        Parameter
                      </th>
                      {compareMachines.map((m) => (
                        <th key={m.slug} className="pb-5 px-3 align-top">
                          <div className="rounded-xl border border-white/10 bg-[#0b1326] p-3.5">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[11px] font-semibold text-emerald-400">
                                {m.brand ?? 'IMA SpA'}
                              </span>
                              <button
                                type="button"
                                onClick={() => removeCompare(m.slug)}
                                className="rounded p-1 text-white/50 hover:bg-white/10 hover:text-white cursor-pointer"
                                title="Remove"
                              >
                                <X className="size-3.5" />
                              </button>
                            </div>
                            <div className="my-3 flex h-28 items-center justify-center rounded-lg bg-[#050914] p-2">
                              <img
                                src={m.image}
                                alt={m.name}
                                referrerPolicy="no-referrer"
                                className="max-h-24 w-auto object-contain"
                              />
                            </div>
                            <p className="font-display text-base font-bold text-white leading-snug">
                              {m.name}
                            </p>
                            <p className="mt-1 text-xs font-normal text-white/60 line-clamp-2">
                              {m.tagline}
                            </p>
                            <div className="mt-3 flex flex-wrap gap-1.5">
                              <button
                                type="button"
                                onClick={() => addToRfq(m.slug, 1, false)}
                                className="inline-flex flex-1 min-h-[36px] items-center justify-center gap-1 rounded-lg bg-[#CE2B37] px-2.5 py-1.5 text-[11px] font-semibold text-white hover:opacity-90 cursor-pointer whitespace-nowrap"
                              >
                                {isInRfq(m.slug) ? 'In Quote' : '+ Add to Quote'}
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setIsFullCompare(false);
                                  setCompareOpen(false);
                                  navigate(`/machines/${m.slug}`);
                                }}
                                className="inline-flex min-h-[36px] items-center justify-center rounded-lg border border-white/15 px-2.5 py-1.5 text-[11px] font-medium text-white hover:bg-white/10 cursor-pointer"
                              >
                                Inspect
                              </button>
                            </div>
                          </div>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/10">
                    <tr>
                      <td className="sticky left-0 z-10 border-r border-white/10 bg-[#070c17] py-3.5 pr-3 sm:pr-4 text-xs font-medium text-white/65">
                        Category
                      </td>
                      {compareMachines.map((m) => (
                        <td key={m.slug} className="px-3 py-3.5 text-sm font-medium text-white">
                          {m.category}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="sticky left-0 z-10 border-r border-white/10 bg-[#070c17] py-3.5 pr-3 sm:pr-4 text-xs font-medium text-white/65">
                        Origin
                      </td>
                      {compareMachines.map((m) => (
                        <td key={m.slug} className="px-3 py-3.5 text-sm text-white/85">
                          {m.origin ?? 'Brescia, Italy'}
                        </td>
                      ))}
                    </tr>
                    {comparisonRows.map((label) => (
                      <tr key={label} className="hover:bg-white/[0.02]">
                        <td className="sticky left-0 z-10 border-r border-white/10 bg-[#070c17] py-3.5 pr-3 sm:pr-4 text-xs font-medium text-white/65">
                          {label}
                        </td>
                        {compareMachines.map((m) => {
                          const found = m.specs.find((s) => s.label === label);
                          return (
                            <td
                              key={m.slug}
                              className="px-3 py-3.5 font-mono text-sm tabular-nums text-white"
                            >
                              {found ? found.value : '—'}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                    <tr>
                      <td className="sticky left-0 z-10 border-r border-white/10 bg-[#070c17] py-3.5 pr-3 sm:pr-4 text-xs font-medium text-white/65">
                        Official Brochure
                      </td>
                      {compareMachines.map((m) => (
                        <td key={m.slug} className="px-3 py-3.5">
                          {m.pdfUrl ? (
                            <a
                              href={m.pdfUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400 hover:underline"
                            >
                              <FileText className="size-3.5" />
                              Download PDF
                            </a>
                          ) : (
                            <span className="text-xs text-white/45">Available on request</span>
                          )}
                        </td>
                      ))}
                    </tr>
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          4. FACTORY LINE QUOTE BUILDER DRAWER (MY RFQ SHORTLIST)
         ===================================================================== */}
      {isRfqOpen && (
        <div
          className="fixed inset-0 z-[110] flex justify-end bg-black/75 backdrop-blur-sm animate-fade-in"
          role="dialog"
          aria-modal="true"
          aria-label="Factory line quote shortlist"
          onClick={() => setRfqOpen(false)}
        >
          <aside
            onClick={(e) => e.stopPropagation()}
            className="flex h-full w-full max-w-lg flex-col border-l border-white/15 bg-[#080d18] text-white shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between gap-4 border-b border-white/10 px-6 py-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#CE2B37]">
                  Factory Line RFQ Builder
                </p>
                <h3 className="font-display text-xl font-bold text-white">
                  Selected Machinery Line ({rfqTotalUnits} Units)
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setRfqOpen(false)}
                className="inline-flex size-9 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-white hover:bg-white/15 cursor-pointer"
                aria-label="Close quote builder"
              >
                <X className="size-4" />
              </button>
            </div>

            {/* Itemized Shortlist */}
            <div className="flex-1 overflow-y-auto p-6 space-y-3">
              {rfqDetailedItems.length === 0 ? (
                <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-8 text-center">
                  <ClipboardList className="mx-auto size-10 text-white/35" />
                  <h4 className="mt-4 font-display text-lg font-semibold text-white">
                    Your quotation line is empty
                  </h4>
                  <p className="mt-2 text-xs leading-relaxed text-white/60">
                    Add spreaders, cutters, fusing presses, bonding units, or sewing automats from
                    any page or use the Smart Line Configurator to build a complete factory floor
                    proposal.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setRfqOpen(false);
                      setFinderOpen(true);
                    }}
                    className="mt-5 inline-flex items-center gap-2 rounded-xl bg-white/10 px-4 py-2 text-xs font-semibold text-white hover:bg-white/20 cursor-pointer"
                  >
                    <Search className="size-3.5" />
                    Browse Machines
                  </button>
                </div>
              ) : (
                rfqDetailedItems.map(({ slug, qty, machine }) => (
                  <div
                    key={slug}
                    className="flex items-center gap-3.5 rounded-xl border border-white/10 bg-[#0d1424] p-3.5"
                  >
                    <div className="flex size-16 shrink-0 items-center justify-center rounded-lg bg-[#050914] p-1.5 border border-white/10">
                      <img
                        src={machine.image}
                        alt={machine.name}
                        referrerPolicy="no-referrer"
                        className="max-h-full max-w-full object-contain"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-[10px] font-semibold text-emerald-400">
                        {machine.brand ?? 'IMA SpA'} <span aria-hidden="true">·</span>{' '}
                        {machine.category}
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setRfqOpen(false);
                          navigate(`/machines/${machine.slug}`);
                        }}
                        className="mt-0.5 truncate block w-full text-left font-display text-sm font-bold text-white hover:underline cursor-pointer"
                      >
                        {machine.name}
                      </button>
                      <div className="mt-2 flex items-center justify-between gap-2">
                        <div className="inline-flex items-center rounded-lg border border-white/15 bg-black/30">
                          <button
                            type="button"
                            onClick={() => setRfqQty(slug, qty - 1)}
                            className="inline-flex size-7 items-center justify-center text-white/75 hover:text-white cursor-pointer"
                            aria-label="Decrease quantity"
                          >
                            <Minus className="size-3" />
                          </button>
                          <span className="px-2.5 font-mono text-xs font-bold tabular-nums text-white">
                            {qty}
                          </span>
                          <button
                            type="button"
                            onClick={() => setRfqQty(slug, qty + 1)}
                            className="inline-flex size-7 items-center justify-center text-white/75 hover:text-white cursor-pointer"
                            aria-label="Increase quantity"
                          >
                            <Plus className="size-3" />
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => removeFromRfq(slug)}
                          className="text-xs text-white/45 hover:text-rose-400 cursor-pointer"
                          title="Remove from line"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Footer Conversion Actions */}
            {rfqDetailedItems.length > 0 && (
              <div className="border-t border-white/10 bg-[#060a14] p-6 space-y-3">
                <div className="flex items-center justify-between text-xs text-white/65">
                  <span>
                    {rfqDetailedItems.length} distinct model
                    {rfqDetailedItems.length > 1 ? 's' : ''}
                  </span>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={handlePrintRfq}
                      className="inline-flex items-center gap-1 text-white/75 hover:text-white cursor-pointer"
                    >
                      <Printer className="size-3.5" />
                      Print Spec Brief
                    </button>
                    <button
                      type="button"
                      onClick={clearRfq}
                      className="text-white/55 hover:text-rose-400 cursor-pointer"
                    >
                      Clear Line
                    </button>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setRfqOpen(false);
                    navigate('/contact');
                  }}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-slate-950 transition-opacity hover:opacity-90 cursor-pointer"
                >
                  Submit Formal Audit &amp; Quote Request
                  <ArrowRight className="size-4" />
                </button>

                <a
                  href={buildWhatsAppRfqUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-emerald-500"
                >
                  <MessageCircle className="size-4" />
                  Send Line List via WhatsApp Engineering
                </a>
              </div>
            )}
          </aside>
        </div>
      )}
    </>
  );
}
