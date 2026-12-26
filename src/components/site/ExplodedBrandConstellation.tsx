import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Compass,
  Cpu,
  Eye,
  FileText,
  Gauge,
  Grid2x2,
  Layers,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  X,
  Zap,
} from 'lucide-react';
import {
  BRAND_CONSTELLATION_NODES,
  BrandNodeConfig,
  CATEGORY_COLOR_MAP,
  CategoryColorTheme,
  getMachinesForBrand,
  getPdfCatalogsForBrand,
} from '../../data/brands';
import { MACHINES, Machine, MachineCategory } from '../../data/machines';
import { Link, useRouter } from '../../router';

export { BRAND_CONSTELLATION_NODES, CATEGORY_COLOR_MAP };
export type { BrandNodeConfig, CategoryColorTheme };

interface ExplodedBrandConstellationProps {
  onSelectMachineForModal: (machine: Machine) => void;
  onJumpToBrandSection: (sectionAnchor: string) => void;
  onSelectCategoryFilter?: (category: MachineCategory) => void;
}

const TURRET_ANGLES = [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330];

export function ExplodedBrandConstellation({
  onSelectMachineForModal,
  onJumpToBrandSection,
  onSelectCategoryFilter,
}: ExplodedBrandConstellationProps) {
  const { navigate } = useRouter();
  const [viewMode, setViewMode] = useState<'turret' | 'express'>('turret');
  const [animState, setAnimState] = useState<'spread' | 'gathered'>('spread');
  const [autoCycle, setAutoCycle] = useState(true);
  const [explodedLayers, setExplodedLayers] = useState(true);
  const [hoveredBrandId, setHoveredBrandId] = useState<string | null>(null);
  const [hoveredCategory, setHoveredCategory] = useState<MachineCategory | null>(null);
  const [expressBrandId, setExpressBrandId] = useState<string>('ima');
  const [expressCategory, setExpressCategory] = useState<'All' | MachineCategory>('All');
  const [activeBrandPortal, setActiveBrandPortal] = useState<BrandNodeConfig | null>(null);
  const [portalCategoryFilter, setPortalCategoryFilter] = useState<string>('All');
  const [selectedPortalMachine, setSelectedPortalMachine] = useState<Machine | null>(null);
  const [isPortalFullscreen, setIsPortalFullscreen] = useState(false);

  const [activeCardMachineIdx, setActiveCardMachineIdx] = useState<Record<string, number>>({
    ima: 0,
    rotondi: 0,
    framis: 0,
    nexia: 0,
    newtech: 0,
  });

  // Auto-cycle Spread <-> Gather every 7s unless paused, hovered, or modal open
  useEffect(() => {
    if (!autoCycle || hoveredBrandId || hoveredCategory || activeBrandPortal || viewMode !== 'turret') {
      return;
    }
    const timer = window.setInterval(() => {
      setAnimState((prev) => (prev === 'spread' ? 'gathered' : 'spread'));
    }, 7000);
    return () => window.clearInterval(timer);
  }, [autoCycle, hoveredBrandId, hoveredCategory, activeBrandPortal, viewMode]);

  // Gently cycle showcased machines inside each brand node every 3.8s
  useEffect(() => {
    if (hoveredBrandId || activeBrandPortal) return;
    const timer = window.setInterval(() => {
      setActiveCardMachineIdx((prev) => {
        const next: Record<string, number> = {};
        for (const node of BRAND_CONSTELLATION_NODES) {
          next[node.id] = ((prev[node.id] ?? 0) + 1) % node.showcaseMachines.length;
        }
        return next;
      });
    }, 3800);
    return () => window.clearInterval(timer);
  }, [hoveredBrandId, activeBrandPortal]);

  const machinesByBrand = useMemo(() => {
    const map: Record<string, Machine[]> = {};
    for (const node of BRAND_CONSTELLATION_NODES) {
      map[node.brandKey] = getMachinesForBrand(node.brandKey);
    }
    return map;
  }, []);

  const highlightedBrandId = useMemo(() => {
    if (hoveredBrandId) return hoveredBrandId;
    if (hoveredCategory) {
      return CATEGORY_COLOR_MAP[hoveredCategory]?.brandId ?? null;
    }
    return null;
  }, [hoveredBrandId, hoveredCategory]);

  const activeExpressBrand = useMemo(
    () =>
      BRAND_CONSTELLATION_NODES.find((b) => b.id === expressBrandId) ??
      BRAND_CONSTELLATION_NODES[0],
    [expressBrandId],
  );

  const expressMachines = useMemo(() => {
    const all = machinesByBrand[activeExpressBrand.brandKey] ?? [];
    if (expressCategory === 'All') return all;
    return all.filter((m) => m.category === expressCategory);
  }, [activeExpressBrand, machinesByBrand, expressCategory]);

  const handleEnterBrandWebsite = (brandId: string, category?: MachineCategory) => {
    if (category) {
      navigate(`/brands/${brandId}?category=${encodeURIComponent(category)}`);
    } else {
      navigate(`/brands/${brandId}`);
    }
  };

  const handleOpenBrandPortal = (node: BrandNodeConfig, initialCategory: string = 'All') => {
    setAnimState('spread');
    setActiveBrandPortal(node);
    setPortalCategoryFilter(initialCategory);
    const brandList = machinesByBrand[node.brandKey] ?? [];
    const filtered =
      initialCategory === 'All'
        ? brandList
        : brandList.filter((m) => m.category === initialCategory);
    setSelectedPortalMachine(filtered[0] ?? brandList[0] ?? null);
  };

  const portalMachines = useMemo(() => {
    if (!activeBrandPortal) return [];
    const list = machinesByBrand[activeBrandPortal.brandKey] ?? [];
    if (portalCategoryFilter === 'All') return list;
    return list.filter((m) => m.category === portalCategoryFilter);
  }, [activeBrandPortal, machinesByBrand, portalCategoryFilter]);

  const portalCategories = useMemo(() => {
    if (!activeBrandPortal) return [];
    const list = machinesByBrand[activeBrandPortal.brandKey] ?? [];
    return Array.from(new Set(list.map((m) => m.category)));
  }, [activeBrandPortal, machinesByBrand]);

  const portalBrochures = useMemo(() => {
    if (!activeBrandPortal) return [];
    return getPdfCatalogsForBrand(activeBrandPortal.brandKey);
  }, [activeBrandPortal]);

  return (
    <section
      id="italian-brand-constellation"
      className="relative w-full overflow-hidden bg-[#040710] text-white py-14 lg:py-20 border-b border-white/10 select-none"
    >
      {/* Precision Machined Blueprint Grid & Ambient Backlight */}
      <div className="pointer-events-none absolute inset-0">
        <div
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full transition-all duration-1000"
          style={{
            width: animState === 'spread' ? '1040px' : '540px',
            height: animState === 'spread' ? '1040px' : '540px',
            background:
              'radial-gradient(circle, rgba(16,185,129,0.12) 0%, rgba(59,130,246,0.08) 38%, rgba(244,63,94,0.10) 70%, transparent 100%)',
            filter: 'blur(72px)',
          }}
        />
        <div
          className="absolute inset-0 opacity-[0.055]"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(255,255,255,0.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.22) 1px, transparent 1px)',
            backgroundSize: '48px 48px',
          }}
        />
      </div>

      <div className="site-container relative z-10">
        {/* Top Section Header & Machinery Mode Controls */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-7">
          <div>
            <div className="flex flex-wrap items-center gap-2.5 text-[11px] font-bold uppercase tracking-[0.2em] text-emerald-300">
              <span className="inline-flex h-2.5 w-6 overflow-hidden rounded-xs">
                <span className="w-1/3 bg-[#009246]" />
                <span className="w-1/3 bg-white" />
                <span className="w-1/3 bg-[#CE2B37]" />
              </span>
              <span>5 Official Principal Brands</span>
              <span className="text-white/30">·</span>
              <span>9 Machinery Categories</span>
              <span className="text-white/30">·</span>
              <span className="tabular-nums">{MACHINES.length} Industrial Systems</span>
            </div>
            <h2 className="display-md mt-3 text-white text-balance">
              Machinery Brand Hub &amp; Express Brand View
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-white/70">
              Select any brand logo or machinery category below to open its{' '}
              <strong className="text-white">full dedicated brand website</strong> with complete
              catalog, CNC specs, and PDF brochures — or inspect instantly in{' '}
              <strong className="text-emerald-300">Express Brand View</strong>.
            </p>
          </div>

          {/* Primary Stage Mode & Turret Controls */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-xl border border-white/15 bg-white/[0.04] p-1">
              <button
                type="button"
                onClick={() => setViewMode('turret')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-bold uppercase tracking-wider transition-all cursor-pointer whitespace-nowrap ${
                  viewMode === 'turret'
                    ? 'bg-emerald-600 text-white shadow'
                    : 'text-white/70 hover:text-white'
                }`}
              >
                <Gauge className="size-3.5" />
                CNC Turret View
              </button>
              <button
                type="button"
                onClick={() => setViewMode('express')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-bold uppercase tracking-wider transition-all cursor-pointer whitespace-nowrap ${
                  viewMode === 'express'
                    ? 'bg-emerald-600 text-white shadow'
                    : 'text-white/70 hover:text-white'
                }`}
              >
                <Grid2x2 className="size-3.5" />
                Express Brand View
              </button>
            </div>

            {viewMode === 'turret' && (
              <>
                <button
                  type="button"
                  onClick={() => setAnimState((prev) => (prev === 'spread' ? 'gathered' : 'spread'))}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.05] px-3.5 py-2.5 text-xs font-bold uppercase tracking-wider text-white transition-colors hover:bg-white/10 cursor-pointer whitespace-nowrap"
                >
                  {animState === 'spread' ? (
                    <>
                      <RotateCcw className="size-3.5 text-rose-400" />
                      Gather Hub
                    </>
                  ) : (
                    <>
                      <Maximize2 className="size-3.5 text-emerald-400" />
                      Spread Turret
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setAutoCycle((prev) => !prev)}
                  className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    autoCycle
                      ? 'border-cyan-400/45 bg-cyan-500/15 text-cyan-200'
                      : 'border-white/15 bg-white/[0.04] text-white/60 hover:text-white'
                  }`}
                >
                  {autoCycle ? <Pause className="size-3.5" /> : <Play className="size-3.5" />}
                  {autoCycle ? 'Orbit On' : 'Orbit Paused'}
                </button>

                <button
                  type="button"
                  onClick={() => setExplodedLayers((prev) => !prev)}
                  className={`hidden sm:inline-flex items-center gap-1.5 rounded-xl border px-3 py-2.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    explodedLayers
                      ? 'border-amber-400/45 bg-amber-500/15 text-amber-200'
                      : 'border-white/15 bg-white/[0.04] text-white/60 hover:text-white'
                  }`}
                >
                  <Layers className="size-3.5" />
                  Machine Dock
                </button>
              </>
            )}
          </div>
        </div>

        {/* =====================================================================
            OFFICIAL 5-BRAND LOGO DOCK (1-CLICK FULL BRAND WEBSITE + EXPRESS VIEW)
           ===================================================================== */}
        <div className="mb-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {BRAND_CONSTELLATION_NODES.map((brand) => {
            const count = (machinesByBrand[brand.brandKey] ?? []).length;
            const isHighlighted =
              highlightedBrandId === brand.id ||
              (viewMode === 'express' && expressBrandId === brand.id);

            return (
              <div
                key={brand.id}
                onMouseEnter={() => setHoveredBrandId(brand.id)}
                onMouseLeave={() => setHoveredBrandId(null)}
                style={{
                  borderColor: isHighlighted ? brand.accentHex : 'rgba(255,255,255,0.12)',
                  boxShadow: isHighlighted ? `0 16px 36px -12px ${brand.accentHex}55` : undefined,
                }}
                className="group relative flex flex-col justify-between rounded-2xl border bg-[#080f1f]/95 p-3.5 transition-all duration-300"
              >
                {/* Top Machined Color Rail */}
                <div
                  className="pointer-events-none absolute inset-x-4 top-0 h-[2.5px] rounded-b-full transition-opacity"
                  style={{
                    backgroundColor: brand.accentHex,
                    opacity: isHighlighted ? 1 : 0.65,
                  }}
                />

                {/* Official Uploaded Brand Logo Plaque */}
                <button
                  type="button"
                  onClick={() => handleEnterBrandWebsite(brand.id)}
                  className="flex h-16 w-full items-center justify-center rounded-xl bg-white px-3 py-2 shadow-sm transition-transform duration-300 group-hover:scale-[1.02] cursor-pointer"
                  title={`Open full ${brand.shortName} website`}
                >
                  <img
                    src={brand.logoUrl}
                    alt={`${brand.shortName} Official Logo`}
                    referrerPolicy="no-referrer"
                    className="max-h-12 max-w-full object-contain"
                  />
                </button>

                <div className="mt-3 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate font-display text-sm font-bold text-white">
                      {brand.shortName}
                    </p>
                    <p className="truncate text-[10px] text-white/60">
                      {brand.logoSubtext} · {brand.founded}
                    </p>
                  </div>
                  <span
                    className="shrink-0 rounded-md px-2 py-0.5 text-[11px] font-extrabold text-white tabular-nums"
                    style={{ backgroundColor: brand.accentHex }}
                  >
                    {count}
                  </span>
                </div>

                {/* Action Row: Open Full Brand Website OR Instant Express Preview */}
                <div className="mt-3 flex items-center gap-1.5 border-t border-white/10 pt-2.5">
                  <button
                    type="button"
                    onClick={() => handleEnterBrandWebsite(brand.id)}
                    style={{ backgroundColor: brand.accentHex }}
                    className="flex-1 inline-flex items-center justify-center gap-1 rounded-lg px-2.5 py-1.5 text-[10px] font-extrabold uppercase tracking-wider text-white transition-opacity hover:opacity-90 cursor-pointer whitespace-nowrap"
                  >
                    Full Website
                    <ArrowUpRight className="size-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (viewMode === 'express') {
                        setExpressBrandId(brand.id);
                        setExpressCategory('All');
                      } else {
                        handleOpenBrandPortal(brand);
                      }
                    }}
                    className="inline-flex items-center justify-center gap-1 rounded-lg border border-white/15 bg-white/[0.06] px-2.5 py-1.5 text-[10px] font-bold uppercase tracking-wider text-white/85 transition-colors hover:bg-white/15 hover:text-white cursor-pointer whitespace-nowrap"
                    title={`Express inspect ${brand.shortName}`}
                  >
                    <Eye className="size-3" />
                    Express
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* =====================================================================
            ALL 9 BRAND CATEGORIES — MACHINERY SELECTOR RAIL
           ===================================================================== */}
        <div className="mb-6 rounded-2xl border border-white/12 bg-[#080f1f]/90 p-3.5 backdrop-blur-xl">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 mb-2.5 border-b border-white/10">
            <span className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-white/60">
              All 9 Machinery Categories · Click any category to enter its dedicated brand website
            </span>
            <Link
              to="/machines"
              className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-emerald-300 hover:text-emerald-200 transition-colors"
            >
              Full {MACHINES.length}-Machine Matrix
              <ArrowRight className="size-3" />
            </Link>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {(Object.keys(CATEGORY_COLOR_MAP) as MachineCategory[]).map((cat) => {
              const theme = CATEGORY_COLOR_MAP[cat];
              const count = MACHINES.filter((m) => m.category === cat).length;
              const isHovered = hoveredCategory === cat;

              return (
                <button
                  key={cat}
                  type="button"
                  onMouseEnter={() => setHoveredCategory(cat)}
                  onMouseLeave={() => setHoveredCategory(null)}
                  onClick={() => {
                    if (onSelectCategoryFilter) {
                      onSelectCategoryFilter(cat);
                    }
                    handleEnterBrandWebsite(theme.brandId, cat);
                  }}
                  style={{
                    borderColor: isHovered ? theme.hex : `${theme.hex}55`,
                    backgroundColor: isHovered ? `${theme.hex}33` : `${theme.hex}14`,
                  }}
                  className="group inline-flex items-center gap-2 rounded-xl border px-3 py-1.5 text-xs font-semibold text-white transition-all hover:-translate-y-0.5 cursor-pointer"
                >
                  <span
                    className="h-2.5 w-1 rounded-full"
                    style={{ backgroundColor: theme.hex }}
                  />
                  <span>{cat}</span>
                  <span className="text-[10px] text-white/55 hidden sm:inline">
                    · {theme.brandKey.split(' ')[0]}
                  </span>
                  <span
                    className="rounded-md px-1.5 py-0.5 text-[10px] font-extrabold text-white tabular-nums"
                    style={{ backgroundColor: theme.hex }}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* =====================================================================
            MODE A: EXPRESS BRAND VIEW (INLINE HIGH-SPEED MACHINERY COMMAND DECK)
           ===================================================================== */}
        {viewMode === 'express' && (
          <div className="rounded-[28px] border border-white/15 bg-gradient-to-b from-[#081022] via-[#060b18] to-[#081022] p-5 sm:p-7 shadow-[0_30px_90px_rgba(0,0,0,0.8)]">
            {/* Express Brand Header */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5 pb-6 border-b border-white/10">
              <div className="flex flex-wrap items-center gap-4">
                <div className="flex h-16 w-40 items-center justify-center rounded-xl bg-white px-3 py-2 shadow-md">
                  <img
                    src={activeExpressBrand.logoUrl}
                    alt={`${activeExpressBrand.shortName} Logo`}
                    referrerPolicy="no-referrer"
                    className="max-h-12 max-w-full object-contain"
                  />
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-white/65">
                    <span
                      className="font-extrabold uppercase tracking-wider"
                      style={{ color: activeExpressBrand.accentHex }}
                    >
                      {activeExpressBrand.divisionTitle}
                    </span>
                    <span>·</span>
                    <span>{activeExpressBrand.origin}</span>
                  </div>
                  <h3 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-white">
                    {activeExpressBrand.fullName}
                  </h3>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => handleEnterBrandWebsite(activeExpressBrand.id)}
                  style={{ backgroundColor: activeExpressBrand.accentHex }}
                  className="inline-flex items-center gap-2 rounded-xl px-5 py-3 text-xs font-extrabold uppercase tracking-wider text-white shadow-lg transition-transform hover:scale-[1.02] cursor-pointer whitespace-nowrap"
                >
                  Open Full {activeExpressBrand.shortName} Website
                  <ArrowUpRight className="size-4" />
                </button>
              </div>
            </div>

            {/* Express Metrics & Category Sub-Filters */}
            <div className="mt-5 grid gap-4 lg:grid-cols-[1fr_auto] items-center">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {activeExpressBrand.metrics.map((metric) => (
                  <div
                    key={metric.label}
                    className="rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5"
                  >
                    <p
                      className="font-display text-xl font-black tabular-nums"
                      style={{ color: activeExpressBrand.accentHex }}
                    >
                      {metric.value}
                    </p>
                    <p className="text-[11px] font-semibold text-white">{metric.label}</p>
                  </div>
                ))}
              </div>

              {activeExpressBrand.categories.length > 1 && (
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setExpressCategory('All')}
                    className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                      expressCategory === 'All'
                        ? 'bg-white text-black'
                        : 'border border-white/15 bg-white/[0.04] text-white/75 hover:text-white'
                    }`}
                  >
                    All ({(machinesByBrand[activeExpressBrand.brandKey] ?? []).length})
                  </button>
                  {activeExpressBrand.categories.map((cat) => {
                    const cTheme = CATEGORY_COLOR_MAP[cat];
                    const active = expressCategory === cat;
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setExpressCategory(cat)}
                        style={
                          active
                            ? { backgroundColor: cTheme.hex, borderColor: cTheme.hex }
                            : { borderColor: `${cTheme.hex}55` }
                        }
                        className="rounded-lg border px-3 py-1.5 text-xs font-bold text-white transition-colors cursor-pointer"
                      >
                        {cat}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Express Machine Grid */}
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {expressMachines.slice(0, 8).map((m) => (
                <div
                  key={m.slug}
                  className="group flex flex-col justify-between rounded-2xl border border-white/12 bg-[#0b1326]/90 p-3.5 transition-all hover:border-white/30"
                >
                  <div>
                    <div className="relative flex h-36 items-center justify-center rounded-xl border border-white/10 bg-[#050914] p-3">
                      <img
                        src={m.image}
                        alt={m.name}
                        referrerPolicy="no-referrer"
                        className="max-h-28 w-auto object-contain transition-transform duration-300 group-hover:scale-105"
                      />
                    </div>
                    <p
                      className="mt-2.5 text-[10px] font-bold uppercase tracking-wider"
                      style={{ color: activeExpressBrand.accentHex }}
                    >
                      {m.category}
                    </p>
                    <h4 className="mt-0.5 line-clamp-1 font-display text-sm font-bold text-white">
                      {m.name}
                    </h4>
                    <p className="mt-1 line-clamp-2 text-[11px] text-white/65">{m.tagline}</p>
                  </div>

                  <div className="mt-3 flex items-center gap-2 border-t border-white/10 pt-2.5">
                    <Link
                      to="/machines/$slug"
                      params={{ slug: m.slug }}
                      className="flex-1 inline-flex items-center justify-center gap-1 rounded-lg bg-white/10 px-2.5 py-1.5 text-[10px] font-bold uppercase tracking-wider text-white hover:bg-white/20 transition-colors"
                    >
                      Specs <ArrowRight className="size-3" />
                    </Link>
                    <button
                      type="button"
                      onClick={() => onSelectMachineForModal(m)}
                      className="inline-flex items-center justify-center rounded-lg border border-white/15 px-2.5 py-1.5 text-[10px] font-bold text-white/80 hover:bg-white/10 hover:text-white cursor-pointer"
                      title="Quick Studio Preview"
                    >
                      <Eye className="size-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {expressMachines.length > 8 && (
              <div className="mt-6 flex justify-center">
                <button
                  type="button"
                  onClick={() => handleEnterBrandWebsite(activeExpressBrand.id)}
                  style={{ borderColor: `${activeExpressBrand.accentHex}88` }}
                  className="inline-flex items-center gap-2 rounded-xl border bg-white/[0.05] px-6 py-3 text-xs font-extrabold uppercase tracking-wider text-white transition-colors hover:bg-white/10 cursor-pointer"
                >
                  View All {expressMachines.length} {activeExpressBrand.shortName} Machines on Brand
                  Website
                  <ArrowUpRight className="size-4" />
                </button>
              </div>
            )}
          </div>
        )}

        {/* =====================================================================
            MODE B: DESKTOP CNC MACHINERY RADIAL TURRET STAGE (Zero Overlap)
           ===================================================================== */}
        {viewMode === 'turret' && (
          <>
            <div className="relative mx-auto hidden xl:block h-[960px] w-full max-w-[1280px] rounded-[34px] border border-white/15 bg-gradient-to-b from-[#080f1e]/95 via-[#050914]/98 to-[#080f1e]/95 shadow-[0_35px_100px_rgba(0,0,0,0.85)] overflow-hidden">
              {/* Machined Top-Left & Top-Right Index Plates */}
              <div className="absolute left-6 top-6 z-20 flex items-center gap-3 rounded-xl border border-white/12 bg-black/55 px-4 py-2.5 backdrop-blur-md">
                <Compass
                  className="size-4 text-emerald-400 animate-spin"
                  style={{ animationDuration: '18s' }}
                />
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/50">
                    CNC ROTARY INDEX
                  </p>
                  <p className="text-xs font-bold text-white">
                    {animState === 'spread'
                      ? '5 PRINCIPAL BRANDS DEPLOYED'
                      : 'CORE HUB CONVERGENCE'}
                  </p>
                </div>
              </div>

              <div className="absolute right-6 top-6 z-20 flex items-center gap-2 rounded-xl border border-white/12 bg-black/55 px-4 py-2.5 backdrop-blur-md">
                <ArrowUpRight className="size-4 text-emerald-400" />
                <span className="text-xs text-white/85">
                  Click any <strong className="text-white">Brand Module</strong> to enter its full
                  website
                </span>
              </div>

              {/* SVG Precision Vernier Rings, Degree Ticks & Hydraulic Spokes */}
              <svg
                viewBox="0 0 1280 960"
                className="pointer-events-none absolute inset-0 h-full w-full"
              >
                <defs>
                  <radialGradient id="tricoloreCoreGlow" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#009246" stopOpacity="0.38" />
                    <stop offset="50%" stopColor="#ffffff" stopOpacity="0.08" />
                    <stop offset="85%" stopColor="#CE2B37" stopOpacity="0.30" />
                    <stop offset="100%" stopColor="#000000" stopOpacity="0" />
                  </radialGradient>
                  <linearGradient id="tricoloreRingStroke" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#009246" />
                    <stop offset="50%" stopColor="#ffffff" />
                    <stop offset="100%" stopColor="#CE2B37" />
                  </linearGradient>
                </defs>

                {/* Outer CNC Vernier Ring */}
                <circle
                  cx="640"
                  cy="495"
                  r={animState === 'spread' ? 375 : 185}
                  fill="none"
                  stroke="rgba(255,255,255,0.10)"
                  strokeWidth="1.5"
                  strokeDasharray="6 10"
                  className="transition-all duration-1000 ease-out"
                />

                {/* Degree Calibration Ticks on Outer Ring */}
                {TURRET_ANGLES.map((deg) => {
                  const rad = (deg * Math.PI) / 180;
                  const rOuter = animState === 'spread' ? 386 : 194;
                  const rInner = animState === 'spread' ? 368 : 178;
                  return (
                    <line
                      key={deg}
                      x1={640 + Math.cos(rad) * rInner}
                      y1={495 + Math.sin(rad) * rInner}
                      x2={640 + Math.cos(rad) * rOuter}
                      y2={495 + Math.sin(rad) * rOuter}
                      stroke="rgba(255,255,255,0.22)"
                      strokeWidth="1.5"
                      className="transition-all duration-1000 ease-out"
                    />
                  );
                })}

                {/* Middle Concentric Ring */}
                <circle
                  cx="640"
                  cy="495"
                  r={animState === 'spread' ? 162 : 130}
                  fill="url(#tricoloreCoreGlow)"
                  stroke="url(#tricoloreRingStroke)"
                  strokeWidth="2"
                  strokeOpacity="0.65"
                  className="transition-all duration-1000 ease-out"
                />

                {/* Inner Precision Ring */}
                <circle
                  cx="640"
                  cy="495"
                  r={animState === 'spread' ? 108 : 94}
                  fill="none"
                  stroke="rgba(255,255,255,0.28)"
                  strokeWidth="1.5"
                  className="transition-all duration-1000 ease-out"
                />

                {/* 5 Color-Coded Drive Spokes */}
                {BRAND_CONSTELLATION_NODES.map((node) => {
                  const rad = (node.spokeAngleDeg * Math.PI) / 180;
                  const innerR = animState === 'spread' ? 102 : 76;
                  const x1 = 640 + Math.cos(rad) * innerR;
                  const y1 = 495 + Math.sin(rad) * innerR;
                  const x2 = 640 + (animState === 'spread' ? node.spreadX : node.gatherX);
                  const y2 = 495 + (animState === 'spread' ? node.spreadY : node.gatherY);
                  const isHighlighted = highlightedBrandId === node.id;

                  return (
                    <g key={node.id}>
                      <line
                        x1={x1}
                        y1={y1}
                        x2={x2}
                        y2={y2}
                        stroke={node.accentHex}
                        strokeOpacity={isHighlighted ? 0.95 : 0.42}
                        strokeWidth={isHighlighted ? 4 : 2.5}
                        className="transition-all duration-1000 ease-out"
                      />
                      <line
                        x1={x1}
                        y1={y1}
                        x2={x2}
                        y2={y2}
                        stroke="#ffffff"
                        strokeOpacity={0.65}
                        strokeWidth={1.5}
                        strokeDasharray="10 26"
                        className="transition-all duration-1000 ease-out"
                      />
                      <circle
                        cx={x1}
                        cy={y1}
                        r={5.5}
                        fill={node.accentHex}
                        stroke="#ffffff"
                        strokeWidth="1.5"
                        className="transition-all duration-1000 ease-out"
                      />
                      <circle
                        cx={x2}
                        cy={y2}
                        r={isHighlighted ? 9 : 6}
                        fill={node.accentHex}
                        stroke="#ffffff"
                        strokeWidth="2"
                        className="transition-all duration-1000 ease-out"
                      />
                    </g>
                  );
                })}
              </svg>

              {/* CENTER CORE: ITALIAN TRICOLORE MACHINERY HUB */}
              <button
                type="button"
                onClick={() => setAnimState((prev) => (prev === 'spread' ? 'gathered' : 'spread'))}
                className="group absolute left-1/2 top-[495px] z-30 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center justify-center rounded-full cursor-pointer transition-transform duration-700 hover:scale-105 focus:outline-none"
                style={{
                  width: animState === 'spread' ? '196px' : '218px',
                  height: animState === 'spread' ? '196px' : '218px',
                }}
                title="Click Central Hub to Spread or Gather all 5 Brands"
              >
                <div className="absolute inset-0 rounded-full border-2 border-white/25 bg-[#070d1b]/95 shadow-[0_0_55px_rgba(16,185,129,0.38)] backdrop-blur-xl transition-all duration-700 group-hover:border-white/55" />

                <div
                  className="absolute inset-2.5 rounded-full opacity-90 transition-transform duration-1000 group-hover:rotate-45"
                  style={{
                    background:
                      'conic-gradient(from 0deg, #009246 0deg 120deg, #ffffff 120deg 240deg, #CE2B37 240deg 360deg)',
                    padding: '3px',
                    WebkitMask:
                      'radial-gradient(farthest-side, transparent calc(100% - 4px), #000 calc(100% - 3px))',
                    mask: 'radial-gradient(farthest-side, transparent calc(100% - 4px), #000 calc(100% - 3px))',
                  }}
                />

                <div className="relative z-10 flex size-[148px] flex-col items-center justify-center rounded-full border border-white/25 bg-gradient-to-b from-[#0e182d] to-[#060a14] p-3 text-center shadow-inner">
                  <div className="flex h-9 w-16 overflow-hidden rounded-lg border border-white/35 shadow-[0_8px_22px_rgba(0,0,0,0.65)]">
                    <div className="h-full w-1/3 bg-[#009246]" />
                    <div className="h-full w-1/3 bg-white" />
                    <div className="h-full w-1/3 bg-[#CE2B37]" />
                  </div>

                  <p className="mt-2 font-display text-[11px] font-black uppercase tracking-[0.18em] text-white">
                    5 BRANDS
                  </p>
                  <p className="text-[10px] font-bold text-emerald-300 tabular-nums">
                    {MACHINES.length} Machines
                  </p>
                  <span className="mt-1.5 inline-flex items-center gap-1 rounded-md bg-white/12 px-2.5 py-0.5 text-[9px] font-extrabold uppercase tracking-wider text-white group-hover:bg-emerald-600 transition-colors">
                    <Zap className="size-2.5 text-amber-300" />
                    {animState === 'spread' ? 'Gather Hub' : 'Spread All'}
                  </span>
                </div>
              </button>

              {/* 5 MACHINED BRAND MODULES WITH REAL OFFICIAL LOGOS */}
              {BRAND_CONSTELLATION_NODES.map((node) => {
                const offsetX = animState === 'spread' ? node.spreadX : node.gatherX;
                const offsetY = animState === 'spread' ? node.spreadY : node.gatherY;
                const count = (machinesByBrand[node.brandKey] ?? []).length;
                const isHighlighted = highlightedBrandId === node.id;
                const currentShowcaseIdx = activeCardMachineIdx[node.id] ?? 0;
                const activeShowcaseMachine =
                  node.showcaseMachines[currentShowcaseIdx] ?? node.showcaseMachines[0];

                return (
                  <div
                    key={node.id}
                    onMouseEnter={() => setHoveredBrandId(node.id)}
                    onMouseLeave={() => setHoveredBrandId(null)}
                    onClick={() => handleEnterBrandWebsite(node.id)}
                    style={{
                      transform: `translate(calc(-50% + ${offsetX}px), calc(-50% + ${offsetY}px)) scale(${
                        animState === 'gathered' ? 0.62 : isHighlighted ? 1.03 : 1
                      })`,
                      opacity: animState === 'gathered' ? 0.88 : 1,
                      background: node.cardBgGradient,
                      borderColor: isHighlighted ? node.accentHex : `${node.accentHex}77`,
                      boxShadow: isHighlighted
                        ? `0 24px 65px -10px ${node.accentHex}66, 0 0 28px ${node.accentHex}44`
                        : `0 18px 45px rgba(0,0,0,0.75), 0 0 16px ${node.accentHex}1f`,
                    }}
                    className="group absolute left-1/2 top-[495px] z-20 w-[336px] rounded-[24px] border-2 p-3.5 backdrop-blur-xl transition-all duration-1000 ease-out cursor-pointer"
                  >
                    {/* Top Brand Header: Real Official Logo Plaque + Machine Count */}
                    <div className="mb-2.5 flex items-center justify-between gap-2.5">
                      <div className="flex h-11 flex-1 items-center justify-center rounded-xl bg-white px-2.5 py-1.5 shadow-sm">
                        <img
                          src={node.logoUrl}
                          alt={`${node.shortName} Official Logo`}
                          referrerPolicy="no-referrer"
                          className="max-h-8 max-w-full object-contain"
                        />
                      </div>

                      <div className="shrink-0 text-right">
                        <span
                          className="inline-block rounded-lg px-2.5 py-1 text-[10px] font-extrabold text-white shadow tabular-nums"
                          style={{ backgroundColor: node.accentHex }}
                        >
                          {count} Machines
                        </span>
                        <p className="mt-0.5 text-[9px] font-semibold text-white/65">
                          {node.logoSubtext}
                        </p>
                      </div>
                    </div>

                    {/* Brand Categories (1-Click Deep Link into Brand Website) */}
                    <div className="mb-2 flex flex-wrap items-center gap-1">
                      {node.categories.map((cat) => {
                        const cTheme = CATEGORY_COLOR_MAP[cat];
                        return (
                          <button
                            key={cat}
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleEnterBrandWebsite(node.id, cat);
                            }}
                            style={{
                              backgroundColor: `${cTheme.hex}24`,
                              borderColor: `${cTheme.hex}77`,
                            }}
                            className="inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[9px] font-bold text-white hover:scale-105 transition-transform cursor-pointer"
                          >
                            <span
                              className="h-2 w-0.5 rounded-full"
                              style={{ backgroundColor: cTheme.hex }}
                            />
                            {cat}
                          </button>
                        );
                      })}
                    </div>

                    {/* Transparent Studio Machine Cutout Stage */}
                    <div className="relative flex h-32 items-center justify-center overflow-hidden rounded-xl border border-white/12 bg-[#070d1a]/90 p-2">
                      <div
                        className="pointer-events-none absolute inset-0 opacity-35 transition-opacity group-hover:opacity-65"
                        style={{
                          background: `radial-gradient(circle at center, ${node.accentHex}66 0%, transparent 72%)`,
                        }}
                      />
                      <img
                        src={activeShowcaseMachine.image}
                        alt={activeShowcaseMachine.name}
                        referrerPolicy="no-referrer"
                        className="relative z-10 max-h-28 w-auto object-contain transition-all duration-500 group-hover:scale-105 drop-shadow-[0_12px_18px_rgba(0,0,0,0.75)]"
                      />
                      <span
                        className="absolute bottom-1.5 left-2 rounded-md px-2 py-0.5 text-[9px] font-bold text-white shadow backdrop-blur-md"
                        style={{ backgroundColor: `${node.accentHex}dd` }}
                      >
                        {activeShowcaseMachine.name}
                      </span>
                    </div>

                    {/* 4-Machine Interactive Mini Cutout Dock */}
                    {explodedLayers && (
                      <div className="mt-2 grid grid-cols-4 gap-1.5">
                        {node.showcaseMachines.map((sm, idx) => {
                          const isCurrent = idx === currentShowcaseIdx;
                          return (
                            <button
                              key={sm.slug + idx}
                              type="button"
                              onMouseEnter={(e) => {
                                e.stopPropagation();
                                setActiveCardMachineIdx((prev) => ({ ...prev, [node.id]: idx }));
                              }}
                              onClick={(e) => {
                                e.stopPropagation();
                                navigate(`/machines/${sm.slug}`);
                              }}
                              style={{
                                borderColor: isCurrent ? node.accentHex : 'rgba(255,255,255,0.12)',
                                backgroundColor: isCurrent
                                  ? `${node.accentHex}28`
                                  : 'rgba(255,255,255,0.03)',
                              }}
                              className="flex h-11 items-center justify-center rounded-lg border p-1 transition-all hover:scale-105 cursor-pointer"
                              title={sm.name}
                            >
                              <img
                                src={sm.image}
                                alt={sm.name}
                                referrerPolicy="no-referrer"
                                className="max-h-9 w-auto object-contain"
                              />
                            </button>
                          );
                        })}
                      </div>
                    )}

                    {/* Bottom Specs & Dual CTA: Open Full Website + Express View */}
                    <div className="mt-2.5 flex items-center justify-between gap-2 border-t border-white/10 pt-2">
                      <div className="flex gap-2.5">
                        {node.flagshipSpecs.map((sp) => (
                          <div key={sp.label}>
                            <p className="text-[8px] uppercase tracking-wider text-white/50">
                              {sp.label}
                            </p>
                            <p className="text-[10px] font-bold text-white tabular-nums">
                              {sp.value}
                            </p>
                          </div>
                        ))}
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleOpenBrandPortal(node);
                          }}
                          className="inline-flex items-center justify-center rounded-lg border border-white/20 bg-white/10 p-1.5 text-white hover:bg-white/20 transition-colors cursor-pointer"
                          title={`Express View ${node.shortName}`}
                        >
                          <Eye className="size-3.5" />
                        </button>
                        <span
                          className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[10px] font-extrabold uppercase tracking-wider text-white shadow-md transition-transform group-hover:translate-x-0.5 whitespace-nowrap"
                          style={{ backgroundColor: node.accentHex }}
                        >
                          Website
                          <ArrowUpRight className="size-3" />
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* =====================================================================
                MOBILE & TABLET INTERACTIVE RADIAL TURRET + OFFICIAL LOGO BRAND CARDS
               ===================================================================== */}
            <div className="xl:hidden space-y-5">
              {/* Interactive Mobile & Tablet Radial Stage */}
              <div className="relative mx-auto h-[460px] sm:h-[540px] w-full overflow-hidden rounded-[26px] border border-white/15 bg-gradient-to-b from-[#080f1e]/95 via-[#050914]/98 to-[#080f1e]/95 shadow-[0_25px_70px_rgba(0,0,0,0.85)]">
                <div className="absolute inset-x-3 top-3 z-30 flex items-center justify-between gap-2">
                  <div className="inline-flex items-center gap-1.5 rounded-xl border border-white/12 bg-black/60 px-2.5 py-1.5 backdrop-blur-md">
                    <Compass
                      className="size-3.5 text-emerald-400 animate-spin"
                      style={{ animationDuration: '18s' }}
                    />
                    <span className="text-[10px] font-bold uppercase tracking-wider text-white">
                      {animState === 'spread' ? '5-Brand Turret' : 'Core Hub'}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setAnimState((prev) => (prev === 'spread' ? 'gathered' : 'spread'))
                    }
                    className="inline-flex min-h-[36px] items-center gap-1 rounded-xl border border-emerald-400/40 bg-emerald-500/20 px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-wider text-emerald-200 backdrop-blur-md active:scale-95 transition-transform cursor-pointer"
                  >
                    <Zap className="size-3 text-amber-300" />
                    {animState === 'spread' ? 'Gather' : 'Spread'}
                  </button>
                </div>

                {/* Mobile SVG Rings & Spokes */}
                <svg
                  viewBox="0 0 400 440"
                  className="pointer-events-none absolute inset-0 h-full w-full"
                >
                  <defs>
                    <radialGradient id="mobileTricoloreCoreGlow" cx="50%" cy="50%" r="50%">
                      <stop offset="0%" stopColor="#009246" stopOpacity="0.42" />
                      <stop offset="50%" stopColor="#ffffff" stopOpacity="0.10" />
                      <stop offset="85%" stopColor="#CE2B37" stopOpacity="0.34" />
                      <stop offset="100%" stopColor="#000000" stopOpacity="0" />
                    </radialGradient>
                    <linearGradient id="mobileTricoloreRingStroke" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#009246" />
                      <stop offset="50%" stopColor="#ffffff" />
                      <stop offset="100%" stopColor="#CE2B37" />
                    </linearGradient>
                  </defs>

                  <circle
                    cx="200"
                    cy="236"
                    r={animState === 'spread' ? 140 : 72}
                    fill="none"
                    stroke="rgba(255,255,255,0.12)"
                    strokeWidth="1.25"
                    strokeDasharray="5 7"
                    className="transition-all duration-1000 ease-out"
                  />
                  <circle
                    cx="200"
                    cy="236"
                    r={animState === 'spread' ? 64 : 52}
                    fill="url(#mobileTricoloreCoreGlow)"
                    stroke="url(#mobileTricoloreRingStroke)"
                    strokeWidth="1.75"
                    strokeOpacity="0.7"
                    className="transition-all duration-1000 ease-out"
                  />

                  {BRAND_CONSTELLATION_NODES.map((node) => {
                    const mSpreadX = node.spreadX * 0.255;
                    const mSpreadY = node.spreadY * 0.42;
                    const mGatherX = node.gatherX * 0.3;
                    const mGatherY = node.gatherY * 0.36;
                    const x2 = 200 + (animState === 'spread' ? mSpreadX : mGatherX);
                    const y2 = 236 + (animState === 'spread' ? mSpreadY : mGatherY);

                    return (
                      <g key={node.id}>
                        <line
                          x1="200"
                          y1="236"
                          x2={x2}
                          y2={y2}
                          stroke={node.accentHex}
                          strokeOpacity="0.65"
                          strokeWidth="2"
                          className="transition-all duration-1000 ease-out"
                        />
                        <circle
                          cx={x2}
                          cy={y2}
                          r="4.5"
                          fill={node.accentHex}
                          stroke="#ffffff"
                          strokeWidth="1.5"
                          className="transition-all duration-1000 ease-out"
                        />
                      </g>
                    );
                  })}
                </svg>

                {/* Mobile Center Core */}
                <button
                  type="button"
                  onClick={() =>
                    setAnimState((prev) => (prev === 'spread' ? 'gathered' : 'spread'))
                  }
                  className="absolute left-1/2 top-[54%] z-30 -translate-x-1/2 -translate-y-1/2 flex size-[86px] sm:size-[110px] flex-col items-center justify-center rounded-full border-2 border-white/30 bg-[#070d1b]/95 shadow-[0_0_40px_rgba(16,185,129,0.4)] active:scale-95 transition-transform cursor-pointer"
                >
                  <div className="flex h-4 w-8 sm:w-9 overflow-hidden rounded-sm border border-white/35">
                    <div className="h-full w-1/3 bg-[#009246]" />
                    <div className="h-full w-1/3 bg-white" />
                    <div className="h-full w-1/3 bg-[#CE2B37]" />
                  </div>
                  <p className="mt-1 font-display text-[9px] font-black uppercase tracking-wider text-white">
                    5 BRANDS
                  </p>
                  <p className="text-[8px] font-bold text-emerald-300 tabular-nums">
                    {MACHINES.length} Models
                  </p>
                </button>

                {/* Mobile 5 Radial Brand Logo Nodes */}
                {BRAND_CONSTELLATION_NODES.map((node) => {
                  const mSpreadX = node.spreadX * 0.255;
                  const mSpreadY = node.spreadY * 0.43;
                  const mGatherX = node.gatherX * 0.3;
                  const mGatherY = node.gatherY * 0.36;
                  const offsetX = animState === 'spread' ? mSpreadX : mGatherX;
                  const offsetY = animState === 'spread' ? mSpreadY : mGatherY;
                  const activeShowcaseMachine =
                    node.showcaseMachines[activeCardMachineIdx[node.id] ?? 0] ??
                    node.showcaseMachines[0];

                  return (
                    <button
                      key={node.id}
                      type="button"
                      onClick={() => handleEnterBrandWebsite(node.id)}
                      style={{
                        transform: `translate(calc(-50% + ${offsetX}px), calc(-50% + ${offsetY}px)) scale(${
                          animState === 'gathered' ? 0.72 : 1
                        })`,
                        background: node.cardBgGradient,
                        borderColor: `${node.accentHex}cc`,
                      }}
                      className="absolute left-1/2 top-[54%] z-20 flex w-[96px] sm:w-[132px] flex-col items-center rounded-2xl border p-1.5 shadow-xl backdrop-blur-md transition-all duration-1000 ease-out active:scale-95 cursor-pointer"
                    >
                      <div className="flex h-6 sm:h-7 w-full items-center justify-center rounded-lg bg-white px-1.5 py-0.5">
                        <img
                          src={node.logoUrl}
                          alt={node.shortName}
                          referrerPolicy="no-referrer"
                          className="max-h-4 sm:max-h-5 max-w-full object-contain"
                        />
                      </div>
                      <img
                        src={activeShowcaseMachine.image}
                        alt={activeShowcaseMachine.name}
                        referrerPolicy="no-referrer"
                        className="mt-1 h-10 sm:h-13 w-auto object-contain"
                      />
                      <span
                        className="mt-1 w-full truncate rounded-md px-1.5 py-0.5 text-center text-[8px] font-extrabold uppercase tracking-wider text-white"
                        style={{ backgroundColor: node.accentHex }}
                      >
                        Open Website
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Mobile Detailed Brand Cards with Official Logos */}
              <div className="grid gap-4 sm:grid-cols-2">
                {BRAND_CONSTELLATION_NODES.map((node) => {
                  const count = (machinesByBrand[node.brandKey] ?? []).length;
                  const activeShowcaseMachine =
                    node.showcaseMachines[activeCardMachineIdx[node.id] ?? 0] ??
                    node.showcaseMachines[0];

                  return (
                    <div
                      key={node.id}
                      style={{
                        background: node.cardBgGradient,
                        borderColor: `${node.accentHex}77`,
                      }}
                      className="rounded-2xl border-2 p-4 shadow-xl"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex h-12 flex-1 items-center justify-center rounded-xl bg-white px-3 py-1.5">
                          <img
                            src={node.logoUrl}
                            alt={`${node.shortName} Logo`}
                            referrerPolicy="no-referrer"
                            className="max-h-9 max-w-full object-contain"
                          />
                        </div>
                        <span
                          className="shrink-0 rounded-lg px-2.5 py-1 text-xs font-extrabold text-white tabular-nums"
                          style={{ backgroundColor: node.accentHex }}
                        >
                          {count} Models
                        </span>
                      </div>

                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {node.categories.map((cat) => {
                          const cTheme = CATEGORY_COLOR_MAP[cat];
                          return (
                            <button
                              key={cat}
                              type="button"
                              onClick={() => handleEnterBrandWebsite(node.id, cat)}
                              style={{
                                backgroundColor: `${cTheme.hex}24`,
                                borderColor: `${cTheme.hex}77`,
                              }}
                              className="rounded-md border px-2 py-0.5 text-[10px] font-bold text-white"
                            >
                              {cat}
                            </button>
                          );
                        })}
                      </div>

                      <div className="mt-3 flex h-32 items-center justify-center rounded-xl border border-white/10 bg-[#050914]/90 p-2">
                        <img
                          src={activeShowcaseMachine.image}
                          alt={activeShowcaseMachine.name}
                          referrerPolicy="no-referrer"
                          className="max-h-28 w-auto object-contain"
                        />
                      </div>

                      <div className="mt-3 flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleEnterBrandWebsite(node.id)}
                          style={{ backgroundColor: node.accentHex }}
                          className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl px-3.5 py-2.5 text-xs font-extrabold uppercase tracking-wider text-white"
                        >
                          Enter Full Website
                          <ArrowUpRight className="size-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleOpenBrandPortal(node)}
                          className="inline-flex items-center justify-center gap-1 rounded-xl border border-white/20 bg-white/10 px-3 py-2.5 text-xs font-bold text-white"
                        >
                          <Eye className="size-3.5" />
                          Express
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </>
        )}
      </div>

      {/* =====================================================================
          EXPRESS BRAND QUICK-INSPECT MODAL (WITH DIRECT FULL WEBSITE LAUNCH)
         ===================================================================== */}
      {activeBrandPortal && (
        <div
          className={`fixed inset-0 z-[100] flex items-center justify-center bg-black/85 backdrop-blur-xl ${
            isPortalFullscreen ? 'p-0' : 'p-0 sm:p-4 lg:p-6'
          }`}
          onClick={() => {
            setIsPortalFullscreen(false);
            setActiveBrandPortal(null);
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{ borderColor: `${activeBrandPortal.accentHex}88` }}
            className={`relative flex flex-col overflow-hidden border-2 bg-[#070d1c] text-white shadow-[0_35px_120px_rgba(0,0,0,0.95)] transition-all ${
              isPortalFullscreen
                ? 'h-[100dvh] w-screen max-w-none rounded-none'
                : 'h-[100dvh] sm:h-auto sm:max-h-[92vh] w-full max-w-6xl rounded-none sm:rounded-[26px]'
            }`}
          >
            {/* Top Brand Accent Rail */}
            <div
              className="h-1.5 w-full shrink-0"
              style={{
                background: `linear-gradient(90deg, ${activeBrandPortal.accentHex}, #ffffff, ${activeBrandPortal.secondaryHex})`,
              }}
            />

            {/* Modal Header with Official Uploaded Brand Logo */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-4 py-3.5 sm:px-7 sm:py-4">
              <div className="flex flex-wrap items-center gap-3">
                <div className="flex h-11 w-28 sm:h-12 sm:w-32 items-center justify-center rounded-xl bg-white px-2.5 py-1.5 shadow">
                  <img
                    src={activeBrandPortal.logoUrl}
                    alt={`${activeBrandPortal.shortName} Logo`}
                    referrerPolicy="no-referrer"
                    className="max-h-8 sm:max-h-9 max-w-full object-contain"
                  />
                </div>
                <div className="min-w-0">
                  <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/55">
                    Express Brand Inspector · {activeBrandPortal.origin}
                  </p>
                  <h3 className="truncate font-display text-base sm:text-xl font-extrabold text-white">
                    {activeBrandPortal.fullName}
                  </h3>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const targetId = activeBrandPortal.id;
                    const targetCat =
                      portalCategoryFilter !== 'All'
                        ? (portalCategoryFilter as MachineCategory)
                        : undefined;
                    setIsPortalFullscreen(false);
                    setActiveBrandPortal(null);
                    handleEnterBrandWebsite(targetId, targetCat);
                  }}
                  style={{ backgroundColor: activeBrandPortal.accentHex }}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-3.5 sm:px-4 py-2 text-xs font-extrabold uppercase tracking-wider text-white shadow-lg transition-transform hover:scale-[1.02] cursor-pointer"
                >
                  Open Brand Site
                  <ArrowUpRight className="size-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setIsPortalFullscreen((f) => !f)}
                  className="hidden sm:inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.06] px-3 py-2 text-xs font-semibold text-white/85 hover:bg-white/15 cursor-pointer"
                  aria-label={isPortalFullscreen ? 'Restore modal size' : 'Expand modal full screen'}
                >
                  {isPortalFullscreen ? (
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
                    const anchor = activeBrandPortal.sectionAnchor;
                    setIsPortalFullscreen(false);
                    setActiveBrandPortal(null);
                    onJumpToBrandSection(anchor);
                  }}
                  className="hidden md:inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.06] px-3 py-2 text-xs font-semibold text-white/80 hover:bg-white/15 hover:text-white cursor-pointer"
                >
                  Page Section
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsPortalFullscreen(false);
                    setActiveBrandPortal(null);
                  }}
                  className="inline-flex size-10 items-center justify-center rounded-xl border border-white/15 bg-white/10 text-white hover:bg-white/20 cursor-pointer"
                  aria-label="Close Express Brand View"
                >
                  <X className="size-4" />
                </button>
              </div>
            </div>

            {/* Category Sub-Filter Tabs */}
            {portalCategories.length > 1 && (
              <div className="flex flex-wrap items-center gap-2 border-b border-white/10 bg-black/25 px-5 py-2.5 sm:px-7">
                <button
                  type="button"
                  onClick={() => {
                    setPortalCategoryFilter('All');
                    setSelectedPortalMachine((machinesByBrand[activeBrandPortal.brandKey] ?? [])[0] ?? null);
                  }}
                  className={`rounded-lg px-3 py-1 text-xs font-bold transition-colors cursor-pointer ${
                    portalCategoryFilter === 'All'
                      ? 'bg-white text-black'
                      : 'border border-white/15 bg-white/[0.04] text-white/75 hover:text-white'
                  }`}
                >
                  All ({(machinesByBrand[activeBrandPortal.brandKey] ?? []).length})
                </button>
                {portalCategories.map((cat) => {
                  const cTheme = CATEGORY_COLOR_MAP[cat];
                  const active = portalCategoryFilter === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => {
                        setPortalCategoryFilter(cat);
                        const nextList = (machinesByBrand[activeBrandPortal.brandKey] ?? []).filter(
                          (m) => m.category === cat,
                        );
                        setSelectedPortalMachine(nextList[0] ?? null);
                      }}
                      style={
                        active
                          ? { backgroundColor: cTheme.hex, borderColor: cTheme.hex }
                          : { borderColor: `${cTheme.hex}55` }
                      }
                      className="rounded-lg border px-3 py-1 text-xs font-bold text-white cursor-pointer"
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>
            )}

            {/* Modal Split Content: Machine List + Live Express Spotlight */}
            <div className="grid flex-1 overflow-y-auto lg:grid-cols-[1.15fr_1fr]">
              {/* Left: Brand Machine Selector Grid */}
              <div className="border-b border-white/10 p-5 sm:p-6 lg:border-b-0 lg:border-r">
                <p className="mb-3 text-[11px] font-bold uppercase tracking-wider text-white/55 tabular-nums">
                  {portalMachines.length} Machines in {activeBrandPortal.shortName}
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {portalMachines.map((m) => {
                    const isSelected = selectedPortalMachine?.slug === m.slug;
                    return (
                      <button
                        key={m.slug}
                        type="button"
                        onClick={() => setSelectedPortalMachine(m)}
                        style={{
                          borderColor: isSelected
                            ? activeBrandPortal.accentHex
                            : 'rgba(255,255,255,0.12)',
                          backgroundColor: isSelected
                            ? `${activeBrandPortal.accentHex}22`
                            : 'rgba(255,255,255,0.03)',
                        }}
                        className="flex flex-col items-center rounded-xl border p-2.5 text-left transition-all hover:bg-white/[0.07] cursor-pointer"
                      >
                        <div className="flex h-20 w-full items-center justify-center rounded-lg bg-[#050914] p-1.5">
                          <img
                            src={m.image}
                            alt={m.name}
                            referrerPolicy="no-referrer"
                            className="max-h-16 w-auto object-contain"
                          />
                        </div>
                        <p className="mt-2 line-clamp-2 w-full text-[11px] font-bold text-white leading-snug">
                          {m.name}
                        </p>
                        <p className="mt-0.5 w-full truncate text-[9px] text-white/55">
                          {m.category}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Right: Live Selected Machine Technical Spotlight */}
              <div className="flex flex-col justify-between p-5 sm:p-6 bg-[#050914]/60">
                {selectedPortalMachine ? (
                  <div>
                    <div className="flex h-52 items-center justify-center rounded-2xl border border-white/12 bg-[#050914] p-4">
                      <img
                        src={selectedPortalMachine.image}
                        alt={selectedPortalMachine.name}
                        referrerPolicy="no-referrer"
                        className="max-h-44 w-auto object-contain drop-shadow-[0_16px_28px_rgba(0,0,0,0.85)]"
                      />
                    </div>

                    <div className="mt-4 flex flex-wrap items-center gap-2 text-[11px] font-bold uppercase tracking-wider">
                      <span style={{ color: activeBrandPortal.accentHex }}>
                        {selectedPortalMachine.category}
                      </span>
                      <span className="text-white/30">·</span>
                      <span className="text-white/65">{selectedPortalMachine.badge}</span>
                    </div>

                    <h4 className="mt-1 font-display text-xl sm:text-2xl font-bold text-white">
                      {selectedPortalMachine.name}
                    </h4>
                    <p className="mt-1.5 text-xs leading-relaxed text-white/75">
                      {selectedPortalMachine.tagline}
                    </p>

                    <div className="mt-4 grid grid-cols-2 gap-2.5">
                      {selectedPortalMachine.specs.slice(0, 4).map((sp) => (
                        <div
                          key={sp.label}
                          className="rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2"
                        >
                          <p className="text-[9px] uppercase tracking-wider text-white/50">
                            {sp.label}
                          </p>
                          <p className="mt-0.5 text-xs font-bold text-white tabular-nums">
                            {sp.value}
                          </p>
                        </div>
                      ))}
                    </div>

                    <div className="mt-5 flex flex-wrap items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => {
                          const slug = selectedPortalMachine.slug;
                          setActiveBrandPortal(null);
                          navigate(`/machines/${slug}`);
                        }}
                        style={{ backgroundColor: activeBrandPortal.accentHex }}
                        className="inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-extrabold uppercase tracking-wider text-white shadow cursor-pointer"
                      >
                        <Cpu className="size-3.5" />
                        Full Machine Page
                        <ArrowRight className="size-3.5" />
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          const target = selectedPortalMachine;
                          setActiveBrandPortal(null);
                          onSelectMachineForModal(target);
                        }}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.06] px-3.5 py-2.5 text-xs font-bold text-white hover:bg-white/15 cursor-pointer"
                      >
                        <Maximize2 className="size-3.5" />
                        HD Zoom
                      </button>

                      {selectedPortalMachine.pdfUrl && (
                        <a
                          href={selectedPortalMachine.pdfUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.06] px-3.5 py-2.5 text-xs font-bold text-white hover:bg-white/15"
                        >
                          <FileText className="size-3.5" />
                          PDF
                        </a>
                      )}
                    </div>
                  </div>
                ) : null}

                {portalBrochures.length > 0 && (
                  <div className="mt-6 border-t border-white/10 pt-4">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-white/50">
                      Official {activeBrandPortal.shortName} Brochures
                    </p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {portalBrochures.slice(0, 3).map((cat) => (
                        <a
                          key={cat.id}
                          href={cat.pdfUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-lg border border-white/12 bg-white/[0.04] px-2.5 py-1.5 text-[11px] font-semibold text-white/85 hover:bg-white/10"
                        >
                          <FileText className="size-3 text-emerald-400" />
                          <span className="max-w-[180px] truncate">{cat.title}</span>
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
