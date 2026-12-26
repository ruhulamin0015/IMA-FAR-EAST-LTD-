import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Download,
  ExternalLink,
  Eye,
  FileText,
  GitCompareArrows,
  Phone,
  Plus,
  Search,
  SlidersHorizontal,
} from 'lucide-react';
import {
  BRAND_CONSTELLATION_NODES,
  CATEGORY_COLOR_MAP,
  getBrandById,
  getMachinesForBrand,
  getPdfCatalogsForBrand,
} from '../data/brands';
import { Machine, MachineCategory, SITE_INFO } from '../data/machines';
import { useCustomerWorkspace } from '../context/CustomerWorkspaceContext';
import { FullScreenMachineModal } from '../components/site/FullScreenMachineModal';
import { Link, useRouter } from '../router';

interface BrandWebsitePageProps {
  brandId: string;
}

export function BrandWebsitePage({ brandId }: BrandWebsitePageProps) {
  const { navigate, search } = useRouter();
  const brand = getBrandById(brandId);

  const brandMachines = useMemo(
    () => (brand ? getMachinesForBrand(brand.brandKey) : []),
    [brand],
  );
  const brandCatalogs = useMemo(
    () => (brand ? getPdfCatalogsForBrand(brand.brandKey) : []),
    [brand],
  );

  const [heroSlideIdx, setHeroSlideIdx] = useState(0);
  const [selectedCategory, setSelectedCategory] = useState<'All' | MachineCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [inspectedMachine, setInspectedMachine] = useState<Machine | null>(null);
  const [inspectImgIdx, setInspectImgIdx] = useState(0);
  const [lightboxMachine, setLightboxMachine] = useState<Machine | null>(null);
  const { toggleCompare, isInCompare, addToRfq, isInRfq } = useCustomerWorkspace();

  // Reset internal brand view state whenever visitor switches to another brand website or category query
  useEffect(() => {
    setHeroSlideIdx(0);
    setSearchQuery('');
    setInspectImgIdx(0);
    setLightboxMachine(null);

    if (brand) {
      const params = new URLSearchParams(search || (typeof window !== 'undefined' ? window.location.search : ''));
      const requestedCat = params.get('category') as MachineCategory | null;
      if (requestedCat && brand.categories.includes(requestedCat)) {
        setSelectedCategory(requestedCat);
      } else {
        setSelectedCategory('All');
      }
    } else {
      setSelectedCategory('All');
    }

    setInspectedMachine(brandMachines[0] ?? null);
  }, [brandId, search, brand, brandMachines]);

  // Auto-advance flagship hero render gently every 5s
  useEffect(() => {
    if (!brand || brand.showcaseMachines.length <= 1) return;
    const timer = window.setInterval(() => {
      setHeroSlideIdx((prev) => (prev + 1) % brand.showcaseMachines.length);
    }, 5200);
    return () => window.clearInterval(timer);
  }, [brand]);

  const filteredMachines = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return brandMachines.filter((m) => {
      const catMatch = selectedCategory === 'All' || m.category === selectedCategory;
      if (!catMatch) return false;
      if (!q) return true;
      return (
        m.name.toLowerCase().includes(q) ||
        m.tagline.toLowerCase().includes(q) ||
        m.category.toLowerCase().includes(q) ||
        m.family.toLowerCase().includes(q) ||
        m.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [brandMachines, selectedCategory, searchQuery]);

  // Keep inspected machine in sync if current selection is filtered out
  useEffect(() => {
    if (filteredMachines.length === 0) return;
    if (!inspectedMachine || !filteredMachines.some((m) => m.slug === inspectedMachine.slug)) {
      setInspectedMachine(filteredMachines[0]);
      setInspectImgIdx(0);
    }
  }, [filteredMachines, inspectedMachine]);

  if (!brand) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#050914] px-6 text-white">
        <div className="max-w-md text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-rose-400">
            Brand Not Found
          </p>
          <h1 className="display-lg mt-3 text-white">Unknown Machinery Brand</h1>
          <p className="mt-3 text-sm text-white/70">
            Choose one of our five official European &amp; global machinery principals to enter its
            dedicated website.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link
              to="/"
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 text-sm font-semibold text-white hover:bg-emerald-500 transition-colors"
            >
              <ArrowLeft className="size-4" />
              Return to Main Website
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const activeHeroShowcase =
    brand.showcaseMachines[heroSlideIdx] ?? brand.showcaseMachines[0];
  const inspectImages = inspectedMachine
    ? [inspectedMachine.image, ...inspectedMachine.gallery.filter((g) => g !== inspectedMachine.image)]
    : [];
  const activeInspectImg = inspectImages[inspectImgIdx] ?? inspectedMachine?.image;

  return (
    <div className="min-h-screen bg-[#050914] text-white pt-16 sm:pt-20">
      {/* =====================================================================
          1. EXPRESS BRAND SWITCHER BAR (Jump Between All 5 Full Brand Websites)
         ===================================================================== */}
      <div className="border-b border-white/10 bg-[#080f1f]/95 backdrop-blur-xl">
        <div className="site-container flex flex-wrap items-center justify-between gap-3 py-3">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-xs font-semibold text-white/75 hover:text-white transition-colors whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="size-4" />
            All 5 Brands Hub
          </Link>

          <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0">
            {BRAND_CONSTELLATION_NODES.map((b) => {
              const isCurrent = b.id === brand.id;
              return (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => navigate(`/brands/${b.id}`)}
                  style={{
                    borderColor: isCurrent ? b.accentHex : 'rgba(255,255,255,0.12)',
                    backgroundColor: isCurrent ? `${b.accentHex}24` : 'rgba(255,255,255,0.03)',
                  }}
                  className="inline-flex items-center gap-2.5 rounded-xl border px-2.5 py-1.5 transition-all hover:bg-white/10 cursor-pointer whitespace-nowrap shrink-0"
                >
                  <span className="flex h-7 w-14 items-center justify-center overflow-hidden rounded-md bg-white px-1.5 py-0.5">
                    <img
                      src={b.logoUrl}
                      alt={`${b.shortName} logo`}
                      referrerPolicy="no-referrer"
                      className="max-h-6 w-auto object-contain"
                    />
                  </span>
                  <span className="text-xs font-semibold text-white">
                    {b.shortName}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* =====================================================================
          2. FULL BRAND HERO SHOWCASE (Dedicated Brand Identity + 3D Machine Deck)
         ===================================================================== */}
      <section
        className="relative overflow-hidden border-b border-white/10"
        style={{ background: brand.heroBgGradient }}
      >
        {/* Official Brand Hero Campaign Backdrop */}
        {brand.heroBackdrop && (
          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            <img
              src={brand.heroBackdrop}
              alt={`${brand.fullName} Industrial Line`}
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover object-center opacity-[0.16]"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#050914] via-[#050914]/80 to-[#050914]/65" />
          </div>
        )}

        {/* Top Precision Brand Accent Line */}
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-[3px]"
          style={{
            background: `linear-gradient(90deg, ${brand.accentHex} 0%, #ffffff 50%, ${brand.secondaryHex} 100%)`,
          }}
        />
        {/* Subtle Precision Engineering Grid */}
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.06]"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(255,255,255,0.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.22) 1px, transparent 1px)',
            backgroundSize: '48px 48px',
          }}
        />

        <div className="site-container relative z-10 py-12 lg:py-20">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            {/* Left Column: Official Brand Logo, Editorial Proposition & Primary CTA */}
            <div className="lg:col-span-6 space-y-6">
              <div className="flex flex-wrap items-center gap-4">
                <div className="flex h-16 sm:h-20 min-w-[150px] max-w-[240px] items-center justify-center overflow-hidden rounded-2xl bg-white px-4 py-2.5 shadow-xl ring-1 ring-white/20">
                  <img
                    src={brand.logoUrl}
                    alt={`${brand.fullName} Official Logo`}
                    referrerPolicy="no-referrer"
                    className="max-h-14 w-auto object-contain"
                  />
                </div>
                <div className="space-y-1">
                  <p className="text-xs font-semibold text-white/70">
                    {brand.origin} <span aria-hidden="true">·</span> {brand.founded}
                  </p>
                  <p className="text-sm font-semibold" style={{ color: brand.accentHex }}>
                    {brand.divisionTitle}
                  </p>
                  <p className="text-xs text-white/60">
                    Authorized Bangladesh Partner: IMA Far East Ltd.
                  </p>
                </div>
              </div>

              <h1
                className="font-display text-3xl sm:text-5xl lg:text-[54px] font-medium leading-[1.04] tracking-tight text-white"
                style={{ textWrap: 'balance' }}
              >
                {brand.heroHeadline}
              </h1>

              <p className="max-w-xl text-base leading-relaxed text-white/75">
                {brand.heroSummary}
              </p>

              {/* Brand Categories Clean Interactive Jump Links */}
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <span className="text-xs text-white/55 mr-1">Divisions:</span>
                {brand.categories.map((cat) => {
                  const theme = CATEGORY_COLOR_MAP[cat];
                  const catCount = brandMachines.filter((m) => m.category === cat).length;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => {
                        setSelectedCategory(cat);
                        document
                          .getElementById('brand-catalog-deck')
                          ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                      }}
                      style={{
                        borderColor: `${theme.hex}66`,
                        backgroundColor: `${theme.hex}1a`,
                      }}
                      className="inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-semibold text-white hover:opacity-90 transition-opacity cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <span>{cat}</span>
                      <span className="font-mono tabular-nums text-white/75">{catCount}</span>
                    </button>
                  );
                })}
              </div>

              {/* Single Dominant Primary CTA + Secondary Actions */}
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() =>
                    document
                      .getElementById('brand-catalog-deck')
                      ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                  }
                  style={{ backgroundColor: brand.accentHex }}
                  className="inline-flex items-center gap-2 rounded-xl px-6 py-3.5 text-sm font-bold text-white shadow-lg transition-transform hover:scale-[1.02] cursor-pointer whitespace-nowrap shrink-0"
                >
                  Explore All {brandMachines.length} {brand.shortName} Machines
                  <ArrowRight className="size-4" />
                </button>

                {brandCatalogs[0] && (
                  <a
                    href={brandCatalogs[0].pdfUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/8 px-5 py-3.5 text-sm font-semibold text-white hover:bg-white/15 transition-colors whitespace-nowrap shrink-0"
                  >
                    <FileText className="size-4" />
                    Official PDF Brochure
                  </a>
                )}

                <Link
                  to="/contact"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-white/15 px-5 py-3.5 text-sm font-semibold text-white/85 hover:bg-white/10 transition-colors whitespace-nowrap shrink-0"
                >
                  Request Factory Quote
                </Link>

                {brand.officialWebsiteUrl && (
                  <a
                    href={brand.officialWebsiteUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-emerald-400/35 bg-emerald-500/10 px-4 py-3.5 text-sm font-semibold text-emerald-200 hover:bg-emerald-500/20 transition-colors whitespace-nowrap shrink-0"
                  >
                    <span>Official Italy Website</span>
                    <ExternalLink className="size-3.5" />
                  </a>
                )}
              </div>
            </div>

            {/* Right Column: Interactive 3D Studio Machinery Stage */}
            <div className="lg:col-span-6">
              <div className="relative overflow-hidden rounded-3xl border border-white/15 bg-[#070e1d] p-5 sm:p-7 shadow-2xl">
                <div className="flex items-center justify-between gap-3 pb-4 border-b border-white/10">
                  <div className="min-w-0">
                    <p className="text-xs text-white/55">
                      Flagship Showcase <span aria-hidden="true">·</span> {activeHeroShowcase.category}
                    </p>
                    <p className="truncate font-display text-lg sm:text-xl font-semibold text-white">
                      {activeHeroShowcase.name}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        setHeroSlideIdx(
                          (prev) =>
                            (prev - 1 + brand.showcaseMachines.length) %
                            brand.showcaseMachines.length,
                        )
                      }
                      className="inline-flex size-9 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-white hover:bg-white/15 cursor-pointer"
                      aria-label="Previous flagship machine"
                    >
                      <ChevronLeft className="size-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setHeroSlideIdx((prev) => (prev + 1) % brand.showcaseMachines.length)
                      }
                      className="inline-flex size-9 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-white hover:bg-white/15 cursor-pointer"
                      aria-label="Next flagship machine"
                    >
                      <ChevronRight className="size-4" />
                    </button>
                  </div>
                </div>

                {/* Main 3D Transparent Render Pedestal */}
                <div className="relative my-5 flex aspect-[16/10] items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-b from-white/[0.05] to-black/45 p-4">
                  <div
                    className="pointer-events-none absolute size-72 rounded-full blur-3xl opacity-35"
                    style={{
                      background: `radial-gradient(circle, ${brand.accentHex} 0%, transparent 72%)`,
                    }}
                  />
                  <img
                    key={activeHeroShowcase.slug}
                    src={activeHeroShowcase.image}
                    alt={activeHeroShowcase.name}
                    referrerPolicy="no-referrer"
                    className="relative z-10 max-h-full max-w-full object-contain machine-shadow animate-fade-in"
                  />
                </div>

                {/* 4-Model Interactive Switcher Rail */}
                <div className="grid grid-cols-4 gap-2">
                  {brand.showcaseMachines.map((sm, i) => {
                    const active = i === heroSlideIdx;
                    return (
                      <button
                        key={sm.slug + i}
                        type="button"
                        onClick={() => setHeroSlideIdx(i)}
                        style={{
                          borderColor: active ? brand.accentHex : 'rgba(255,255,255,0.12)',
                          backgroundColor: active
                            ? `${brand.accentHex}24`
                            : 'rgba(255,255,255,0.03)',
                        }}
                        className="flex flex-col items-center gap-1 rounded-xl border p-2 transition-all hover:bg-white/10 cursor-pointer"
                      >
                        <img
                          src={sm.image}
                          alt={sm.name}
                          referrerPolicy="no-referrer"
                          className="h-11 w-full object-contain"
                        />
                        <span className="w-full truncate text-[10px] font-medium text-white/80">
                          {sm.name}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3.5 text-xs">
                  <span className="text-white/60">
                    Click to open full specifications &amp; gallery
                  </span>
                  <Link
                    to="/machines/$slug"
                    params={{ slug: activeHeroShowcase.slug }}
                    style={{ color: brand.accentHex }}
                    className="inline-flex items-center gap-1 font-semibold hover:underline whitespace-nowrap shrink-0"
                  >
                    Inspect {activeHeroShowcase.name}
                    <ArrowRight className="size-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* Quantified Brand Proof Strip (4-Column Full Width Below Hero Split) */}
          <div className="mt-12 grid grid-cols-2 gap-4 border-t border-white/10 pt-8 lg:grid-cols-4">
            {brand.metrics.map((metric) => (
              <div
                key={metric.label}
                className="rounded-2xl border border-white/10 bg-white/[0.03] p-5"
              >
                <p
                  className="font-display text-2xl sm:text-3xl font-bold font-mono tabular-nums"
                  style={{ color: brand.accentHex }}
                >
                  {metric.value}
                </p>
                <p className="mt-1 text-sm font-semibold text-white">{metric.label}</p>
                <p className="mt-0.5 text-xs text-white/60">{metric.context}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =====================================================================
          3. BRAND ENGINEERING CAPABILITIES (Editorial 01–04 Breakdown)
         ===================================================================== */}
      <section className="border-b border-white/10 bg-[#070d1b] py-16 lg:py-20">
        <div className="site-container">
          <div className="grid gap-8 lg:grid-cols-12 items-end mb-10">
            <div className="lg:col-span-7">
              <p className="text-xs font-semibold uppercase tracking-[0.18em]" style={{ color: brand.accentHex }}>
                Engineering Capabilities · {brand.shortName}
              </p>
              <h2
                className="display-md mt-2 text-white"
                style={{ textWrap: 'balance' }}
              >
                Why leading Bangladesh factories standardize on {brand.shortName}.
              </h2>
            </div>
            <p className="lg:col-span-5 text-sm leading-relaxed text-white/70">
              {brand.engineeringOverview}
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
            {brand.capabilities.map((cap) => (
              <div
                key={cap.number}
                className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#0b1326] p-6"
              >
                <div>
                  <span
                    className="font-mono text-xs font-bold tabular-nums"
                    style={{ color: brand.accentHex }}
                  >
                    {cap.number}.
                  </span>
                  <h3 className="mt-2 font-display text-lg font-semibold text-white">
                    {cap.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-white/70">{cap.detail}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =====================================================================
          3.5 SYNCRO ARCHITECTURE & OFFICIAL ITALY HQ GALLERY (IMA SpA)
         ===================================================================== */}
      {brand.syncroShowcaseGallery && brand.syncroShowcaseGallery.length > 0 && (
        <section className="border-b border-white/10 bg-[#050a16] py-16">
          <div className="site-container">
            <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
              <div>
                <p
                  className="text-xs font-semibold uppercase tracking-[0.18em]"
                  style={{ color: brand.accentHex }}
                >
                  IMA SpA Brescia · Syncro Cutting Room Architecture
                </p>
                <h2 className="display-md mt-2 text-white">
                  Italian Cutting Room Ecosystem &amp; Smart Peripherals
                </h2>
              </div>
              {brand.officialWebsiteUrl && (
                <a
                  href={brand.officialWebsiteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] px-4 py-2.5 text-xs font-semibold text-white/85 hover:bg-white/10 transition-colors whitespace-nowrap"
                >
                  <span>Explore IMA SpA Global Portal (imaitaly.biz)</span>
                  <ExternalLink className="size-3.5 text-emerald-400" />
                </a>
              )}
            </div>

            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {brand.syncroShowcaseGallery.map((item) => {
                const targetMachine = item.machineSlug
                  ? brandMachines.find((m) => m.slug === item.machineSlug)
                  : undefined;
                return (
                  <div
                    key={item.title}
                    onClick={() => {
                      if (targetMachine) {
                        setInspectedMachine(targetMachine);
                        setInspectImgIdx(0);
                        document
                          .getElementById('brand-catalog-deck')
                          ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                      }
                    }}
                    className="group flex flex-col overflow-hidden rounded-2xl border border-white/12 bg-[#0a1224] transition-all hover:border-emerald-400/50 cursor-pointer"
                  >
                    <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#060b16]">
                      <img
                        src={item.image}
                        alt={item.title}
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#0a1224] via-transparent to-transparent" />
                      <span
                        className="absolute left-3.5 top-3 rounded-md border border-white/15 bg-[#050914]/85 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white backdrop-blur-sm"
                        style={{ color: brand.accentHex }}
                      >
                        {item.badge}
                      </span>
                    </div>
                    <div className="flex flex-1 flex-col justify-between p-5">
                      <div>
                        <h3 className="font-display text-lg font-semibold text-white">
                          {item.title}
                        </h3>
                        <p className="mt-1.5 text-xs leading-relaxed text-white/70">
                          {item.subtitle}
                        </p>
                      </div>
                      {targetMachine && (
                        <p
                          className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold"
                          style={{ color: brand.accentHex }}
                        >
                          Inspect {targetMachine.name} <ArrowRight className="size-3.5" />
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* =====================================================================
          4. INTERACTIVE EXPRESS MACHINE INSPECTOR + COMPLETE BRAND SHOWROOM
         ===================================================================== */}
      <section id="brand-catalog-deck" className="py-16 lg:py-20">
        <div className="site-container">
          {/* Top Controls: Brand Categories + Live Model Search */}
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-white/10">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em]" style={{ color: brand.accentHex }}>
                Complete {brand.shortName} Fleet · {brandMachines.length} Industrial Models
              </p>
              <h2 className="display-md mt-2 text-white">
                Express Machine Inspector &amp; Full Catalog
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {/* Category Segmented Filter Buttons */}
              {brand.categories.length > 1 && (
                <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.04] p-1">
                  <button
                    type="button"
                    onClick={() => setSelectedCategory('All')}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      selectedCategory === 'All'
                        ? 'bg-white text-slate-950'
                        : 'text-white/75 hover:text-white'
                    }`}
                  >
                    All ({brandMachines.length})
                  </button>
                  {brand.categories.map((cat) => {
                    const active = selectedCategory === cat;
                    const theme = CATEGORY_COLOR_MAP[cat];
                    const count = brandMachines.filter((m) => m.category === cat).length;
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setSelectedCategory(cat)}
                        style={
                          active
                            ? { backgroundColor: theme.hex, color: '#ffffff' }
                            : undefined
                        }
                        className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                          active ? '' : 'text-white/75 hover:text-white'
                        }`}
                      >
                        {cat} ({count})
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Live Model Search */}
              <div className="relative min-w-[230px] flex-1 sm:flex-none">
                <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 size-4 text-white/45" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={`Search ${brand.shortName} models...`}
                  className="w-full rounded-xl border border-white/15 bg-white/[0.05] py-2 pl-9 pr-3 text-xs sm:text-sm text-white placeholder:text-white/45 focus:border-white/40 focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Live Split-Screen Express Machine Inspector Console */}
          {inspectedMachine && (
            <div className="mt-8 grid gap-6 rounded-3xl border border-white/15 bg-[#091124] p-5 sm:p-8 lg:grid-cols-12">
              {/* Left 6 cols: Interactive 3D Render + Multi-Angle Switcher */}
              <div className="lg:col-span-6 flex flex-col justify-between">
                <div className="relative flex aspect-[16/11] items-center justify-center overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-b from-white/[0.06] to-black/50 p-6">
                  <div
                    className="pointer-events-none absolute size-64 rounded-full blur-3xl opacity-30"
                    style={{
                      background: `radial-gradient(circle, ${brand.accentHex} 0%, transparent 72%)`,
                    }}
                  />
                  <img
                    src={activeInspectImg}
                    alt={inspectedMachine.name}
                    referrerPolicy="no-referrer"
                    className="relative z-10 max-h-full max-w-full object-contain machine-shadow"
                  />
                  <button
                    type="button"
                    onClick={() => setLightboxMachine(inspectedMachine)}
                    className="absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-lg border border-white/20 bg-black/60 px-3 py-1.5 text-xs font-semibold text-white hover:bg-black/80 cursor-pointer backdrop-blur-md"
                  >
                    <Eye className="size-3.5" />
                    HD Zoom
                  </button>
                </div>

                {inspectImages.length > 1 && (
                  <div className="mt-3 flex items-center gap-2 overflow-x-auto pb-1">
                    {inspectImages.slice(0, 6).map((imgUrl, idx) => (
                      <button
                        key={imgUrl + idx}
                        type="button"
                        onClick={() => setInspectImgIdx(idx)}
                        style={{
                          borderColor:
                            idx === inspectImgIdx ? brand.accentHex : 'rgba(255,255,255,0.14)',
                        }}
                        className="flex h-14 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl border bg-[#060c1a] p-1.5 cursor-pointer"
                      >
                        <img
                          src={imgUrl}
                          alt={`${inspectedMachine.name} view ${idx + 1}`}
                          referrerPolicy="no-referrer"
                          className="max-h-full max-w-full object-contain"
                        />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Right 6 cols: Technical Specification Readout */}
              <div className="lg:col-span-6 flex flex-col justify-between space-y-5">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-white/65">
                    <span className="font-semibold" style={{ color: brand.accentHex }}>
                      {brand.shortName}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{inspectedMachine.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{inspectedMachine.family}</span>
                  </div>

                  <h3 className="mt-2 font-display text-2xl sm:text-3xl font-bold text-white">
                    {inspectedMachine.name}
                  </h3>
                  <p className="mt-1 text-sm font-medium" style={{ color: brand.accentHex }}>
                    {inspectedMachine.tagline}
                  </p>
                  <p className="mt-3 text-sm leading-relaxed text-white/75">
                    {inspectedMachine.description}
                  </p>

                  {/* Tabular Specification Matrix */}
                  <dl className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3 border-y border-white/10 py-4">
                    {inspectedMachine.specs.map((spec) => (
                      <div
                        key={spec.label}
                        className="rounded-xl border border-white/10 bg-white/[0.03] p-3"
                      >
                        <dt className="text-[11px] text-white/55">{spec.label}</dt>
                        <dd className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-white">
                          {spec.value}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <Link
                    to="/machines/$slug"
                    params={{ slug: inspectedMachine.slug }}
                    style={{ backgroundColor: brand.accentHex }}
                    className="inline-flex min-h-[44px] flex-1 sm:flex-none items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-bold text-white hover:opacity-90 transition-opacity whitespace-nowrap"
                  >
                    Open Machine Page
                    <ArrowRight className="size-4" />
                  </Link>

                  <button
                    type="button"
                    onClick={() => addToRfq(inspectedMachine.slug, 1, true)}
                    className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border px-4 py-3 text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      isInRfq(inspectedMachine.slug)
                        ? 'border-emerald-400/50 bg-emerald-500/20 text-emerald-200'
                        : 'border-white/20 bg-white/8 text-white hover:bg-white/15'
                    }`}
                  >
                    {isInRfq(inspectedMachine.slug) ? (
                      <>
                        <Check className="size-4" /> In Line Quote
                      </>
                    ) : (
                      <>
                        <Plus className="size-4" /> Add to Quote
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => toggleCompare(inspectedMachine.slug)}
                    className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border px-4 py-3 text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      isInCompare(inspectedMachine.slug)
                        ? 'border-signal/60 bg-signal/20 text-white'
                        : 'border-white/15 bg-white/5 text-white/85 hover:bg-white/15'
                    }`}
                  >
                    <GitCompareArrows className="size-4" />
                    {isInCompare(inspectedMachine.slug) ? 'Comparing' : 'Compare'}
                  </button>

                  {inspectedMachine.pdfUrl && (
                    <a
                      href={inspectedMachine.pdfUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-white/20 bg-white/8 px-4 py-3 text-xs sm:text-sm font-semibold text-white hover:bg-white/15 transition-colors whitespace-nowrap"
                    >
                      <Download className="size-4" />
                      PDF
                    </a>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Complete Grid of All Machines in This Brand */}
          <div className="mt-10">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-2 text-xs text-white/60">
              <span className="inline-flex items-center gap-2">
                <SlidersHorizontal className="size-3.5" />
                Showing <strong className="text-white tabular-nums">{filteredMachines.length}</strong> of{' '}
                <strong className="text-white tabular-nums">{brandMachines.length}</strong>{' '}
                {brand.shortName} machines — click any machine to load into the Express Inspector
              </span>
              {(selectedCategory !== 'All' || searchQuery) && (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCategory('All');
                    setSearchQuery('');
                  }}
                  className="text-white underline hover:opacity-80 cursor-pointer"
                >
                  Reset filters
                </button>
              )}
            </div>

            {filteredMachines.length === 0 ? (
              <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-12 text-center">
                <p className="font-display text-xl text-white">No matching models found</p>
                <p className="mt-2 text-sm text-white/65">
                  Try clearing your search filter to view all {brandMachines.length} {brand.shortName}{' '}
                  machines.
                </p>
              </div>
            ) : (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {filteredMachines.map((m) => {
                  const isInspected = inspectedMachine?.slug === m.slug;
                  const catTheme = CATEGORY_COLOR_MAP[m.category];
                  return (
                    <div
                      key={m.slug}
                      onClick={() => {
                        setInspectedMachine(m);
                        setInspectImgIdx(0);
                      }}
                      style={{
                        borderColor: isInspected ? brand.accentHex : 'rgba(255,255,255,0.12)',
                        backgroundColor: isInspected
                          ? `${brand.accentHex}14`
                          : 'rgba(11,19,38,0.85)',
                      }}
                      className="group flex flex-col justify-between rounded-2xl border p-4 transition-all hover:border-white/35 cursor-pointer"
                    >
                      <div>
                        <div className="relative flex aspect-[16/10] items-center justify-center overflow-hidden rounded-xl bg-gradient-to-b from-white/[0.05] to-black/45 p-4">
                          <img
                            src={m.image}
                            alt={m.name}
                            loading="lazy"
                            referrerPolicy="no-referrer"
                            className="max-h-full max-w-full object-contain machine-shadow transition-transform duration-500 group-hover:scale-105"
                          />
                        </div>

                        <div className="mt-4 flex items-center gap-2 text-xs text-white/60">
                          <span style={{ color: catTheme?.hex ?? brand.accentHex }} className="font-semibold">
                            {m.category}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="truncate">{m.badge}</span>
                        </div>

                        <h3 className="mt-1 font-display text-lg font-semibold text-white leading-snug">
                          {m.name}
                        </h3>
                        <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-white/70">
                          {m.tagline}
                        </p>

                        {m.specs[0] && (
                          <p className="mt-3 text-xs text-white/60">
                            {m.specs[0].label}:{' '}
                            <span className="font-mono font-semibold tabular-nums text-white">
                              {m.specs[0].value}
                            </span>
                          </p>
                        )}
                      </div>

                      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3">
                        <Link
                          to="/machines/$slug"
                          params={{ slug: m.slug }}
                          onClick={(e) => e.stopPropagation()}
                          style={{ color: brand.accentHex }}
                          className="inline-flex items-center gap-1 text-xs font-semibold hover:underline"
                        >
                          Specs
                          <ArrowRight className="size-3.5" />
                        </Link>

                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleCompare(m.slug);
                            }}
                            aria-label={`Compare ${m.name}`}
                            className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-semibold cursor-pointer transition-colors ${
                              isInCompare(m.slug)
                                ? 'border-signal bg-signal/20 text-white'
                                : 'border-white/15 bg-white/5 text-white/80 hover:bg-white/15'
                            }`}
                          >
                            {isInCompare(m.slug) ? (
                              <Check className="size-3" />
                            ) : (
                              <GitCompareArrows className="size-3" />
                            )}
                            Compare
                          </button>

                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              addToRfq(m.slug, 1, false);
                            }}
                            aria-label={`Add ${m.name} to quote`}
                            className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-semibold cursor-pointer transition-colors ${
                              isInRfq(m.slug)
                                ? 'border-emerald-400/60 bg-emerald-500/20 text-emerald-200'
                                : 'border-white/15 bg-white/5 text-white/80 hover:bg-white/15'
                            }`}
                          >
                            {isInRfq(m.slug) ? (
                              <Check className="size-3" />
                            ) : (
                              <Plus className="size-3" />
                            )}
                            Quote
                          </button>

                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setLightboxMachine(m);
                            }}
                            className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-white/5 px-2 py-1 text-[11px] font-medium text-white hover:bg-white/15 cursor-pointer"
                          >
                            <Eye className="size-3" />
                            Zoom
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* =====================================================================
          5. OFFICIAL BRAND PDF BROCHURES & BANGLADESH ENGINEERING SUPPORT
         ===================================================================== */}
      {brandCatalogs.length > 0 && (
        <section className="border-t border-white/10 bg-[#070d1b] py-16">
          <div className="site-container">
            <div className="mb-8">
              <p className="text-xs font-semibold uppercase tracking-[0.18em]" style={{ color: brand.accentHex }}>
                Official Manufacturer Documentation
              </p>
              <h2 className="display-md mt-2 text-white">
                {brand.shortName} Technical PDF Brochures
              </h2>
            </div>

            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {brandCatalogs.map((cat) => (
                <a
                  key={cat.id}
                  href={cat.pdfUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center gap-4 rounded-2xl border border-white/12 bg-[#0b1326] p-4 transition-colors hover:border-white/30"
                >
                  <img
                    src={cat.coverImage}
                    alt={cat.title}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="h-24 w-20 shrink-0 rounded-lg object-cover border border-white/10"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs text-white/55">
                      {cat.brand} <span aria-hidden="true">·</span> {cat.pages} Pages PDF
                    </p>
                    <h3 className="mt-1 font-display text-base font-semibold text-white group-hover:underline line-clamp-2">
                      {cat.title}
                    </h3>
                    <span
                      className="mt-2 inline-flex items-center gap-1 text-xs font-semibold"
                      style={{ color: brand.accentHex }}
                    >
                      <Download className="size-3.5" />
                      Download Official PDF
                    </span>
                  </div>
                </a>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Brand Conversion Footer Strip */}
      <section className="border-t border-white/10 py-14">
        <div className="site-container">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 rounded-3xl border border-white/15 bg-[#0a1328] p-7 sm:p-10">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.18em]" style={{ color: brand.accentHex }}>
                Official Bangladesh Sales, Installation &amp; 24/7 Service
              </p>
              <h2 className="display-md mt-2 text-white">
                Plan your {brand.shortName} installation with our 26-engineer Dhaka team.
              </h2>
              <p className="mt-2 text-sm text-white/70">
                Direct factory pricing, cutting/finishing floor layout engineering, operator
                training, and genuine {brand.shortName} OEM spare parts from IMA Far East Ltd.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Link
                to="/contact"
                style={{ backgroundColor: brand.accentHex }}
                className="inline-flex items-center gap-2 rounded-xl px-6 py-3.5 text-sm font-bold text-white hover:opacity-90 transition-opacity whitespace-nowrap"
              >
                Request {brand.shortName} Proposal
                <ArrowRight className="size-4" />
              </Link>
              <a
                href={SITE_INFO.phoneHref}
                className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/5 px-5 py-3.5 text-sm font-semibold text-white hover:bg-white/15 transition-colors whitespace-nowrap"
              >
                <Phone className="size-4" />
                {SITE_INFO.phone}
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Full-Screen HD Split Inspector */}
      <FullScreenMachineModal
        machine={lightboxMachine}
        initialImageIdx={
          lightboxMachine && lightboxMachine.slug === inspectedMachine?.slug ? inspectImgIdx : 0
        }
        onClose={() => setLightboxMachine(null)}
        onPrevMachine={
          filteredMachines.length > 1 && lightboxMachine
            ? () => {
                const idx = filteredMachines.findIndex((m) => m.slug === lightboxMachine.slug);
                const prev =
                  filteredMachines[(idx - 1 + filteredMachines.length) % filteredMachines.length];
                if (prev) setLightboxMachine(prev);
              }
            : undefined
        }
        onNextMachine={
          filteredMachines.length > 1 && lightboxMachine
            ? () => {
                const idx = filteredMachines.findIndex((m) => m.slug === lightboxMachine.slug);
                const next = filteredMachines[(idx + 1) % filteredMachines.length];
                if (next) setLightboxMachine(next);
              }
            : undefined
        }
      />
    </div>
  );
}
