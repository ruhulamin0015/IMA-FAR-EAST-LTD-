import { useMemo, useState } from 'react';
import {
  ArrowRight,
  ExternalLink,
  FileText,
  Layers,
  Maximize2,
} from 'lucide-react';
import {
  ABOUT_US_TEXT,
  GALLERY_ITEMS,
  IMAGES,
  MACHINES,
  Machine,
  getMachineBySlug,
} from '../data/machines';
import {
  BRAND_CONSTELLATION_NODES,
  BrandId,
  getMachinesForBrand,
} from '../data/brands';
import { Link } from '../router';
import { CinematicIntro } from '../components/site/CinematicIntro';
import { HeroSlider } from '../components/site/HeroSlider';
import { DiscoverCard, MachineSpotlightCard } from '../components/site/MachineCards';
import { FactoryLineConfigurator } from '../components/site/FactoryLineConfigurator';
import { FullScreenMachineModal } from '../components/site/FullScreenMachineModal';
import { Button } from '../components/ui/button';

const TEN_BEST_MACHINE_SLUGS = [
  'typhoon-70',
  '890b-phoenix',
  'ima-839-multilevel-conveyor',
  'rotondi-fp-touch-series',
  'framis-mc201z-mphk40-mphk18-presses',
  'newtech-2025-2250-jacket-pocket-welting',
  'newtech-3000-11-back-pocket-setter',
  'newtech-3500-20-kangaroo-3000-13-knit-pocket',
  'nexia-ns420-520-alltogether-washer',
  'nexia-nray4-dual-laser-mannequin',
];

const TEN_BEST_MACHINES = TEN_BEST_MACHINE_SLUGS.map((slug) => getMachineBySlug(slug)).filter(
  (m): m is NonNullable<typeof m> => Boolean(m),
);

type ModelSectorTab =
  | 'all'
  | 'cutting'
  | 'fusing-bonding'
  | 'sewing'
  | 'laundry-laser';

const MODEL_SECTOR_TABS: Array<{ id: ModelSectorTab; label: string }> = [
  { id: 'all', label: 'All 10 Flagships' },
  { id: 'cutting', label: 'Cutters, Spreaders & Tables' },
  { id: 'fusing-bonding', label: 'Fusing & Bonding' },
  { id: 'sewing', label: 'Sewing Automats' },
  { id: 'laundry-laser', label: 'Smart Laundry & Laser' },
];

const STATS = [
  { value: '1977', label: 'IMA SpA founded in Brescia, Italy' },
  { value: '100+', label: 'Client factories across Bangladesh' },
  { value: `${MACHINES.length}`, label: 'Industrial machines in portfolio' },
  { value: '26', label: 'Full-time in-house service engineers' },
];

export function HomePage() {
  const [sectorTab, setSectorTab] = useState<ModelSectorTab>('all');
  const [selectedBrandId, setSelectedBrandId] = useState<BrandId>('ima');
  const [brandMachineIdx, setBrandMachineIdx] = useState(0);
  const [quickModalMachine, setQuickModalMachine] = useState<Machine | null>(null);

  const visibleModels = useMemo(() => {
    if (sectorTab === 'all') return TEN_BEST_MACHINES;
    if (sectorTab === 'cutting') {
      return TEN_BEST_MACHINES.filter((m) =>
        ['Cutters', 'Spreaders', 'Tables'].includes(m.category),
      );
    }
    if (sectorTab === 'fusing-bonding') {
      return TEN_BEST_MACHINES.filter((m) =>
        ['Fusing & Pressing', 'Bonding & Heat Press'].includes(m.category),
      );
    }
    if (sectorTab === 'sewing') {
      return TEN_BEST_MACHINES.filter((m) =>
        ['Jacket Automation', 'Jeans & Casual', 'Knitwear Automation'].includes(m.category),
      );
    }
    return TEN_BEST_MACHINES.filter((m) => m.category === 'Smart Laundry & Laser');
  }, [sectorTab]);

  const selectedBrand =
    BRAND_CONSTELLATION_NODES.find((b) => b.id === selectedBrandId) ??
    BRAND_CONSTELLATION_NODES[0];

  const brandMachines = useMemo(
    () => getMachinesForBrand(selectedBrand.id),
    [selectedBrand.id],
  );

  const brandPreviewMachines = useMemo(() => {
    const featured = selectedBrand.showcaseMachines
      .map((s) => getMachineBySlug(s.slug))
      .filter((m): m is Machine => Boolean(m));
    return featured.length > 0 ? featured : brandMachines.slice(0, 4);
  }, [selectedBrand, brandMachines]);

  const activeBrandMachine =
    brandPreviewMachines[brandMachineIdx % Math.max(brandPreviewMachines.length, 1)] ??
    brandMachines[0] ??
    MACHINES[0];

  const handleSelectBrand = (brandId: BrandId) => {
    setSelectedBrandId(brandId);
    setBrandMachineIdx(0);
  };

  return (
    <>
      <CinematicIntro />
      <HeroSlider />

      {/* =====================================================================
          SECTION 2 (PURE WHITE): PORSCHE-INSPIRED "MODELS." 10-MACHINE SHOWCASE
         ===================================================================== */}
      <section className="bg-white py-20 sm:py-24 text-[#0e0e12]">
        <div className="site-container">
          <div className="flex flex-col justify-between gap-6 border-b border-black/10 pb-8 lg:flex-row lg:items-end">
            <div>
              <p className="eyebrow text-[#64748b]">
                Models · All 5 Brands · All 9 Machine Categories
              </p>
              <h2 className="display-lg mt-2 text-[#0e0e12]">
                Your factory line starts here.
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
              {MODEL_SECTOR_TABS.map((tab) => {
                const isActive = sectorTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setSectorTab(tab.id)}
                    className={`border-b-2 pb-2 text-xs sm:text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      isActive
                        ? 'border-[#0e0e12] text-[#0e0e12]'
                        : 'border-transparent text-[#64748b] hover:text-[#0e0e12]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Extended Halves + 4-Column Symmetrical 10-Machine Grid */}
          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 sm:gap-6">
            {visibleModels.map((machine, idx) => {
              const isExtendedHalf = sectorTab === 'all' && idx < 2;
              return (
                <div
                  key={machine.slug}
                  className={isExtendedHalf ? 'lg:col-span-2' : undefined}
                >
                  <MachineSpotlightCard
                    machine={machine}
                    indexNumber={TEN_BEST_MACHINES.findIndex((m) => m.slug === machine.slug) + 1}
                    featured={isExtendedHalf}
                    onInspectModal={(m) => setQuickModalMachine(m)}
                  />
                </div>
              );
            })}
          </div>

          <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-black/10 pt-8">
            <p className="text-xs sm:text-sm text-[#525660]">
              Showing {visibleModels.length} flagship configurations representing IMA SpA, ROTONDI
              Group, Framis Italia SpA, New-tecH, and NEXIA.
            </p>
            <Button
              asChild
              variant="default"
              size="xl"
              className="rounded-sm bg-[#0e0e12] text-white hover:bg-[#0e0e12]/90 whitespace-nowrap"
            >
              <Link to="/machines">
                <Layers className="size-4" />
                Explore Full {MACHINES.length}-Machine Matrix
                <ArrowRight className="size-4" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 3 (STUDIO GRAY #F4F5F7): FIVE PRINCIPAL ENGINEERING HOUSES
         ===================================================================== */}
      <section className="border-y border-black/[0.06] bg-[#f4f5f7] py-20 sm:py-24 text-[#0e0e12]">
        <div className="site-container">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div>
              <p className="eyebrow text-[#64748b]">Principal Partners</p>
              <h2 className="display-lg mt-2 text-[#0e0e12]">
                Five engineering worlds. One Dhaka hub.
              </h2>
            </div>
            <p className="max-w-md text-xs sm:text-sm leading-relaxed text-[#525660]">
              Select any manufacturer below to inspect its flagship platform or open its complete
              brand experience.
            </p>
          </div>

          {/* Minimalist 5-Brand Selector Bar with Official Logos */}
          <div className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {BRAND_CONSTELLATION_NODES.map((brand) => {
              const count = getMachinesForBrand(brand.id).length;
              const isSelected = brand.id === selectedBrand.id;
              return (
                <button
                  key={brand.id}
                  type="button"
                  onClick={() => handleSelectBrand(brand.id)}
                  className={`group flex flex-col justify-between rounded-lg border p-4 text-left transition-all cursor-pointer ${
                    isSelected
                      ? 'border-[#0e0e12] bg-white shadow-[0_12px_32px_-12px_rgba(14,14,18,0.18)]'
                      : 'border-black/10 bg-white/60 hover:border-black/25 hover:bg-white'
                  }`}
                >
                  <div className="mb-3 flex h-12 w-full items-center justify-center rounded-sm border border-black/[0.05] bg-white p-2">
                    <img
                      src={brand.logoUrl}
                      alt={`${brand.shortName} Official Logo`}
                      referrerPolicy="no-referrer"
                      className="max-h-8 max-w-full object-contain"
                    />
                  </div>
                  <div>
                    <div className="flex items-center justify-between gap-2 text-[11px] uppercase tracking-[0.12em] text-[#64748b]">
                      <span className="font-semibold text-[#0e0e12]">{brand.shortName}</span>
                      <span className="font-mono tabular-nums">{count} Models</span>
                    </div>
                    <p className="mt-1 truncate text-xs text-[#525660]">{brand.origin}</p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Interactive Selected Brand Feature Card */}
          <div className="mt-6 grid overflow-hidden rounded-lg border border-black/[0.08] bg-white lg:grid-cols-[1.15fr_1fr]">
            {/* Left Clean Studio Machine Viewer */}
            <div className="flex flex-col justify-between bg-[radial-gradient(ellipse_at_center,#ffffff_0%,#f7f8fa_75%,#eceef2_100%)] p-6 sm:p-10">
              <div className="flex items-center justify-between gap-3 text-[11px] uppercase tracking-[0.14em] text-[#64748b]">
                <span>
                  {selectedBrand.brandKey} · {selectedBrand.founded}
                </span>
                <button
                  type="button"
                  onClick={() => setQuickModalMachine(activeBrandMachine)}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-sm border border-black/15 bg-white px-3 py-1.5 text-[11px] font-semibold text-[#0e0e12] transition-colors hover:bg-[#0e0e12] hover:text-white cursor-pointer"
                >
                  <Maximize2 className="size-3.5" />
                  <span>Full Screen</span>
                </button>
              </div>

              <div
                onClick={() => setQuickModalMachine(activeBrandMachine)}
                className="my-6 flex aspect-[16/10] w-full items-center justify-center cursor-zoom-in"
              >
                <img
                  key={activeBrandMachine.slug}
                  src={activeBrandMachine.image}
                  alt={activeBrandMachine.name}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-contain drop-shadow-[0_18px_28px_rgba(14,14,18,0.16)] transition-transform duration-500 hover:scale-[1.03]"
                />
              </div>

              {/* Brand Model Mini Switcher */}
              <div className="grid grid-cols-2 gap-2 border-t border-black/[0.06] pt-4 sm:grid-cols-4">
                {brandPreviewMachines.slice(0, 4).map((m, idx) => {
                  const active = m.slug === activeBrandMachine.slug;
                  return (
                    <button
                      key={m.slug}
                      type="button"
                      onClick={() => setBrandMachineIdx(idx)}
                      className={`rounded-sm border p-2 text-left transition-colors cursor-pointer ${
                        active
                          ? 'border-[#0e0e12] bg-white'
                          : 'border-black/10 bg-white/50 hover:bg-white'
                      }`}
                    >
                      <span className="block truncate text-[10px] uppercase tracking-wider text-[#64748b]">
                        {m.category}
                      </span>
                      <span className="mt-0.5 block truncate font-display text-xs font-semibold text-[#0e0e12]">
                        {m.headline.replace('.', '')}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Right Editorial Overview & Brand Website CTA */}
            <div className="flex flex-col justify-between border-t border-black/[0.06] p-6 sm:p-10 lg:border-t-0 lg:border-l">
              <div>
                <p className="eyebrow text-[#64748b]">{selectedBrand.divisionTitle}</p>
                <h3 className="display-md mt-2 text-[#0e0e12]">
                  {selectedBrand.heroHeadline}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[#525660]">
                  {selectedBrand.heroSummary}
                </p>

                <div className="mt-6 grid grid-cols-2 gap-4 border-y border-black/10 py-5 sm:grid-cols-3">
                  {activeBrandMachine.specs.slice(0, 3).map((spec) => (
                    <div key={spec.label}>
                      <p className="font-display text-lg font-semibold text-[#0e0e12] tabular-nums">
                        {spec.value}
                      </p>
                      <p className="text-xs text-[#64748b]">{spec.label}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Button
                  asChild
                  variant="signal"
                  size="lg"
                  className="min-h-[44px] rounded-sm whitespace-nowrap"
                >
                  <Link to={`/brands/${selectedBrand.id}`}>
                    <span>Explore {selectedBrand.shortName} Website</span>
                    <ArrowRight className="size-4" />
                  </Link>
                </Button>
                <Button
                  asChild
                  variant="outline"
                  size="lg"
                  className="min-h-[44px] rounded-sm border-black/20 text-[#0e0e12] hover:bg-[#0e0e12] hover:text-white whitespace-nowrap"
                >
                  <Link to="/machines/$slug" params={{ slug: activeBrandMachine.slug }}>
                    Inspect {activeBrandMachine.headline.replace('.', '')}
                  </Link>
                </Button>
                {selectedBrand.officialWebsiteUrl && (
                  <a
                    href={selectedBrand.officialWebsiteUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center gap-1.5 px-2 text-xs font-semibold uppercase tracking-wider text-[#525660] hover:text-[#0e0e12] whitespace-nowrap"
                  >
                    Official Site <ExternalLink className="size-3.5" />
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 4 (DARK OBSIDIAN): TURNKEY PRODUCTION LINE CONFIGURATOR
         ===================================================================== */}
      <FactoryLineConfigurator />

      {/* =====================================================================
          SECTION 5 (PURE WHITE): DISCOVER & ENGINEERING BENCHMARKS
         ===================================================================== */}
      <section className="bg-white pt-20 pb-24 text-[#0e0e12]">
        <div className="site-container">
          <div className="mb-12 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="eyebrow text-[#64748b]">IMA Far East Ltd. · Dhaka, Bangladesh</p>
              <h2 className="display-lg mt-2 text-[#0e0e12]">Discover.</h2>
            </div>
            <p className="max-w-md text-xs sm:text-sm text-[#525660]">
              {ABOUT_US_TEXT.lead}
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            <DiscoverCard
              to="/about"
              image={IMAGES.ifelLogo}
              alt="About IMA Far East Ltd."
              title="About IMA Far East Ltd."
            />
            <DiscoverCard
              to="/gallery"
              image={GALLERY_ITEMS[0].src}
              alt="IMA Far East Ltd. Exhibition Gallery"
              title="Cinematic Exhibition Gallery."
            />
            <DiscoverCard
              to="/solutions"
              image={IMAGES.detailSyncro}
              alt="IMA Syncro cutting tables"
              title="Eight turnkey solutions."
            />
            <DiscoverCard
              to="/service"
              image={IMAGES.detailZephiroHead}
              alt="IMA Zephiro cutting head"
              title="26 engineers. One phone number."
            />
          </div>

          {/* Engineering Benchmarks Strip */}
          <div className="mt-20 grid grid-cols-2 gap-y-10 border-t border-black/10 pt-14 lg:grid-cols-4">
            {STATS.map((stat) => (
              <div key={stat.label} className="border-l border-black/15 pl-6">
                <p className="display-lg text-[#0e0e12] tabular-nums">{stat.value}</p>
                <p className="mt-2 text-xs sm:text-sm text-[#525660]">{stat.label}</p>
              </div>
            ))}
          </div>

          {/* Understated Corporate Literature & Audit Callout */}
          <div className="mt-16 flex flex-col items-start justify-between gap-6 rounded-lg border border-black/[0.08] bg-[#f4f5f7] p-6 sm:flex-row sm:items-center sm:p-8">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#64748b]">
                Technical Documentation &amp; Factory Engineering Audit
              </p>
              <p className="mt-1 font-display text-xl sm:text-2xl font-medium text-[#0e0e12]">
                Access official PDF brochures or schedule a turnkey floor layout assessment.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Button
                asChild
                variant="signal"
                size="lg"
                className="min-h-[44px] rounded-sm whitespace-nowrap"
              >
                <Link to="/contact">
                  Book Factory Audit <ArrowRight className="size-4" />
                </Link>
              </Button>
              <Button
                asChild
                variant="outline"
                size="lg"
                className="min-h-[44px] rounded-sm border-black/20 bg-white text-[#0e0e12] hover:bg-[#0e0e12] hover:text-white whitespace-nowrap"
              >
                <Link to="/company">
                  <FileText className="size-4" /> Heritage &amp; PDFs
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      <FullScreenMachineModal
        machine={quickModalMachine}
        onClose={() => setQuickModalMachine(null)}
      />
    </>
  );
}
