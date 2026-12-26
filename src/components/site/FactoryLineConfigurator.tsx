import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Check,
  ClipboardList,
  GitCompareArrows,
  Layers,
  Sliders,
} from 'lucide-react';
import { Machine, getMachineBySlug } from '../../data/machines';
import { useCustomerWorkspace } from '../../context/CustomerWorkspaceContext';
import { Link } from '../../router';

type GarmentSectorId = 'knitwear' | 'denim' | 'shirts' | 'seamless' | 'jackets';
type VolumeTierId = 'pilot' | 'growth' | 'enterprise' | 'mega';
type FabricProfileId = 'standard' | 'heavy-denim' | 'stretch-tubular' | 'technical-shell';

interface LineStationSpec {
  stage: string;
  role: string;
  slug: string;
  qtyBase: number;
  qtyScale: number;
}

const SECTORS: Array<{
  id: GarmentSectorId;
  label: string;
  summary: string;
  defaultFabric: FabricProfileId;
  accentHex: string;
  fabricSavingPct: string;
  laborReductionPct: string;
  stations: LineStationSpec[];
}> = [
  {
    id: 'knitwear',
    label: 'Knitwear · T-Shirts & Polos',
    summary: 'Tension-free Lycra & tubular spreading paired with automatic hemming & pocket setting.',
    defaultFabric: 'stretch-tubular',
    accentHex: '#10b981',
    fabricSavingPct: '4.5–6.2%',
    laborReductionPct: '55%',
    stations: [
      { stage: '01. Spreading', role: 'Tension-Free Light Knit Spreader', slug: '890l-phoenix-light', qtyBase: 1, qtyScale: 1 },
      { stage: '02. Table Line', role: 'Syncro Air-Flotation Spreading Table', slug: 'syncro-modular-line', qtyBase: 1, qtyScale: 1 },
      { stage: '03. Cutting', role: 'High-Speed CNC Vacuum Cutter', slug: 'zephiro-50', qtyBase: 1, qtyScale: 0 },
      { stage: '04. Sewing Robotics', role: 'Automatic Bottom Hemmer & Placket', slug: 'newtech-3500-10-bottom-hemmer-3500-1-placket', qtyBase: 2, qtyScale: 2 },
    ],
  },
  {
    id: 'denim',
    label: 'Denim · Jeans & Casual',
    summary: '200 kg heavy roll spreading, high-ply cutting, 3-axis pocket setting & ozone eco laser laundry.',
    defaultFabric: 'heavy-denim',
    accentHex: '#06b6d4',
    fabricSavingPct: '3.8–5.1%',
    laborReductionPct: '62%',
    stations: [
      { stage: '01. Spreading', role: '200 kg Heavy Denim Spreader', slug: '890h-heavy-duty', qtyBase: 1, qtyScale: 1 },
      { stage: '02. Cutting', role: '90 mm High-Ply CNC Cutter', slug: 'typhoon-70', qtyBase: 1, qtyScale: 0 },
      { stage: '03. Sewing Automats', role: 'Cold-Fold Back Pocket Setter', slug: 'newtech-3000-11-back-pocket-setter', qtyBase: 2, qtyScale: 2 },
      { stage: '04. Eco Laundry', role: 'AllTogether® Washer & Laser Cabin', slug: 'nexia-nray4-dual-laser-mannequin', qtyBase: 1, qtyScale: 1 },
    ],
  },
  {
    id: 'shirts',
    label: 'Woven Dress Shirts',
    summary: 'High-accuracy woven spreading, 9-zone interlining fusing & 1,400/8h automated shirt pressing.',
    defaultFabric: 'standard',
    accentHex: '#3b82f6',
    fabricSavingPct: '3.2–4.4%',
    laborReductionPct: '58%',
    stations: [
      { stage: '01. Spreading', role: '4WD High-Precision Woven Spreader', slug: '892-mithos', qtyBase: 1, qtyScale: 1 },
      { stage: '02. Cutting', role: 'Medium-Ply CNC Precision Cutter', slug: 'zephiro-50', qtyBase: 1, qtyScale: 0 },
      { stage: '03. Fusing', role: '9-Zone Continuous Fusing Press', slug: 'rotondi-fp-touch-series', qtyBase: 1, qtyScale: 0 },
      { stage: '04. Shirt Finishing', role: 'Blowing Shirt Finisher & Dummy Press', slug: 'rotondi-sr3100-arsh-shirt-finishing', qtyBase: 2, qtyScale: 1 },
    ],
  },
  {
    id: 'seamless',
    label: 'Activewear & Seamless NoSo®',
    summary: 'Zero-tension Lycra spreading, single-ply conveyor cutting, 28 kHz ultrasonic & chiller bonding.',
    defaultFabric: 'technical-shell',
    accentHex: '#f43f5e',
    fabricSavingPct: '5.0–7.0%',
    laborReductionPct: '65%',
    stations: [
      { stage: '01. Spreading', role: 'Delicate Stretch & Lycra Spreader', slug: '890l-phoenix-light', qtyBase: 1, qtyScale: 0 },
      { stage: '02. Single-Ply Cut', role: 'Matched-Plaid / Stretch CNC Cutter', slug: 'single-ply-conveyor', qtyBase: 1, qtyScale: 1 },
      { stage: '03. Seam Bonding', role: 'MXC Continuous Weld & Cut Line', slug: 'framis-mxc-205-d-se-weld-cut', qtyBase: 2, qtyScale: 2 },
      { stage: '04. Vacuum Chiller', role: 'Integrated Vacuum & Chiller Heat Press', slug: 'framis-mc201z-mphk40-mphk18-presses', qtyBase: 2, qtyScale: 2 },
    ],
  },
  {
    id: 'jackets',
    label: 'Outerwear & Tailored Jackets',
    summary: 'Heavy fabric CNC cutting, ultrasonic seam sealing, automated pocket welting & steam pressing.',
    defaultFabric: 'technical-shell',
    accentHex: '#f59e0b',
    fabricSavingPct: '4.1–5.5%',
    laborReductionPct: '60%',
    stations: [
      { stage: '01. Spreading', role: 'Multi-Fabric 890B Phoenix Spreader', slug: '890b-phoenix', qtyBase: 1, qtyScale: 1 },
      { stage: '02. Cutting', role: 'High-Ply Oscillating Knife Cutter', slug: 'typhoon-70', qtyBase: 1, qtyScale: 0 },
      { stage: '03. Pocket Welting', role: 'Laser-Guided Jacket Welt Automat', slug: 'newtech-2025-2250-jacket-pocket-welting', qtyBase: 2, qtyScale: 2 },
      { stage: '04. Ultrasonic Seal', role: '28 kHz Titanium Ultrasonic Welder', slug: 'framis-mu-281-ultrasonic', qtyBase: 1, qtyScale: 1 },
    ],
  },
];

const VOLUMES: Array<{
  id: VolumeTierId;
  label: string;
  dailyPcs: number;
  multiplier: number;
  shiftNote: string;
}> = [
  { id: 'pilot', label: '2,500 pcs / day', dailyPcs: 2500, multiplier: 0, shiftNote: 'Single-line export setup' },
  { id: 'growth', label: '6,000 pcs / day', dailyPcs: 6000, multiplier: 1, shiftNote: 'Mid-scale RMG floor' },
  { id: 'enterprise', label: '12,000 pcs / day', dailyPcs: 12000, multiplier: 2, shiftNote: 'Multi-buyer export hub' },
  { id: 'mega', label: '24,000+ pcs / day', dailyPcs: 24000, multiplier: 3, shiftNote: 'Vertical industrial complex' },
];

const FABRICS: Array<{ id: FabricProfileId; label: string; overrideSpreader?: string }> = [
  { id: 'standard', label: 'Standard Woven / Fleece', overrideSpreader: '890b-phoenix' },
  { id: 'heavy-denim', label: 'Heavy Denim (Up to 200 kg)', overrideSpreader: '890h-heavy-duty' },
  { id: 'stretch-tubular', label: 'Stretch Lycra / Tubular Knit', overrideSpreader: '890t-phoenix-tubular' },
  { id: 'technical-shell', label: 'Technical Shell / Interlining', overrideSpreader: '892-mithos' },
];

export function FactoryLineConfigurator() {
  const { addManyToRfq, toggleCompare, isInCompare, addToRfq, isInRfq } = useCustomerWorkspace();
  const [sectorId, setSectorId] = useState<GarmentSectorId>('denim');
  const [volumeId, setVolumeId] = useState<VolumeTierId>('growth');
  const [fabricId, setFabricId] = useState<FabricProfileId>('heavy-denim');
  const [justLoadedLine, setJustLoadedLine] = useState(false);

  const sector = useMemo(
    () => SECTORS.find((s) => s.id === sectorId) ?? SECTORS[0],
    [sectorId],
  );
  const volume = useMemo(
    () => VOLUMES.find((v) => v.id === volumeId) ?? VOLUMES[1],
    [volumeId],
  );
  const fabric = useMemo(
    () => FABRICS.find((f) => f.id === fabricId) ?? FABRICS[0],
    [fabricId],
  );

  const handleSectorChange = (nextId: GarmentSectorId) => {
    setSectorId(nextId);
    const nextSector = SECTORS.find((s) => s.id === nextId);
    if (nextSector) {
      setFabricId(nextSector.defaultFabric);
    }
    setJustLoadedLine(false);
  };

  const configuredStations = useMemo(() => {
    return sector.stations
      .map((st, idx) => {
        const effectiveSlug =
          idx === 0 && fabric.overrideSpreader ? fabric.overrideSpreader : st.slug;
        const machine = getMachineBySlug(effectiveSlug) ?? getMachineBySlug(st.slug);
        if (!machine) return null;
        const qty = st.qtyBase + st.qtyScale * volume.multiplier;
        return {
          ...st,
          machine,
          qty,
        };
      })
      .filter((item): item is LineStationSpec & { machine: Machine; qty: number } => Boolean(item));
  }, [sector, volume, fabric]);

  const totalUnits = useMemo(
    () => configuredStations.reduce((sum, s) => sum + s.qty, 0),
    [configuredStations],
  );

  const handleLoadFullLine = () => {
    addManyToRfq(
      configuredStations.map((st) => ({ slug: st.machine.slug, qty: st.qty })),
      true,
    );
    setJustLoadedLine(true);
    window.setTimeout(() => setJustLoadedLine(false), 3000);
  };

  return (
    <section
      id="factory-line-architect"
      className="relative border-y border-white/10 bg-[#0e0e12] py-20 text-white"
    >
      <div className="site-container">
        {/* Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-white/10">
          <div>
            <p
              className="eyebrow"
              style={{ color: sector.accentHex }}
            >
              Interactive Engineering Line Configurator
            </p>
            <h2 className="display-md mt-2 text-white text-balance">
              Architect Your Turnkey Factory Line
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-white/70">
              Select your garment product category, daily target volume, and fabric roll profile.
              Our configurator assembles a balanced European machinery line ready for immediate
              quoting.
            </p>
          </div>

          <button
            type="button"
            onClick={handleLoadFullLine}
            style={{ backgroundColor: sector.accentHex }}
            className="inline-flex items-center justify-center gap-2 rounded-sm px-6 py-3.5 text-xs sm:text-sm font-semibold text-white shadow-lg transition-opacity hover:opacity-90 cursor-pointer whitespace-nowrap shrink-0"
          >
            {justLoadedLine ? (
              <>
                <Check className="size-4" />
                Full {totalUnits}-Unit Line Added to Quote
              </>
            ) : (
              <>
                <ClipboardList className="size-4" />
                Load Entire {totalUnits}-Machine Line into Quote
              </>
            )}
          </button>
        </div>

        {/* Interactive Parameter Console */}
        <div className="mt-8 grid gap-6 lg:grid-cols-12 items-start">
          {/* Left 4 Cols: Sector, Output Tier & Fabric Controls */}
          <div className="lg:col-span-4 space-y-6 rounded-lg border border-white/12 bg-[#16171d] p-5 sm:p-6">
            {/* Step 1: Garment Sector */}
            <div>
              <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-white/60">
                <Layers className="size-3.5 text-emerald-400" />
                01. Garment Product Line
              </p>
              <div className="mt-2.5 grid gap-1.5">
                {SECTORS.map((s) => {
                  const active = s.id === sectorId;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => handleSectorChange(s.id)}
                      style={
                        active
                          ? { borderColor: s.accentHex, backgroundColor: `${s.accentHex}20` }
                          : undefined
                      }
                      className={`w-full rounded-xl border px-3.5 py-2.5 text-left text-xs font-semibold transition-colors cursor-pointer ${
                        active
                          ? 'text-white'
                          : 'border-white/10 bg-white/[0.02] text-white/70 hover:border-white/25 hover:text-white'
                      }`}
                    >
                      {s.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 2: Daily Production Target */}
            <div>
              <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-white/60">
                <Sliders className="size-3.5 text-emerald-400" />
                02. Daily Target Output
              </p>
              <div className="mt-2.5 grid grid-cols-2 gap-2">
                {VOLUMES.map((v) => {
                  const active = v.id === volumeId;
                  return (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => {
                        setVolumeId(v.id);
                        setJustLoadedLine(false);
                      }}
                      style={
                        active
                          ? {
                              borderColor: sector.accentHex,
                              backgroundColor: `${sector.accentHex}22`,
                            }
                          : undefined
                      }
                      className={`rounded-xl border px-3 py-2.5 text-left transition-colors cursor-pointer ${
                        active
                          ? 'text-white'
                          : 'border-white/10 bg-white/[0.02] text-white/70 hover:border-white/25 hover:text-white'
                      }`}
                    >
                      <span className="block font-mono text-xs font-bold tabular-nums">
                        {v.label}
                      </span>
                      <span className="mt-0.5 block text-[10px] text-white/55">{v.shiftNote}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 3: Primary Fabric & Roll Spec */}
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-white/60">
                03. Primary Fabric &amp; Roll Profile
              </p>
              <div className="mt-2.5 grid gap-1.5">
                {FABRICS.map((f) => {
                  const active = f.id === fabricId;
                  return (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => {
                        setFabricId(f.id);
                        setJustLoadedLine(false);
                      }}
                      className={`w-full rounded-xl border px-3.5 py-2 text-left text-xs font-medium transition-colors cursor-pointer ${
                        active
                          ? 'border-white bg-white text-slate-950 font-semibold'
                          : 'border-white/10 bg-white/[0.02] text-white/75 hover:border-white/25 hover:text-white'
                      }`}
                    >
                      {f.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right 8 Cols: Recommended End-to-End Machine Line & Quantified Performance */}
          <div className="lg:col-span-8 space-y-5">
            {/* Summary Bar with Quantified Tabular Readout */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-2xl border border-white/10 bg-[#0a1122] p-4">
                <p className="text-[11px] text-white/55">Recommended Fleet</p>
                <p
                  className="mt-1 font-mono text-2xl font-bold tabular-nums"
                  style={{ color: sector.accentHex }}
                >
                  {totalUnits} Machines
                </p>
                <p className="mt-0.5 text-[11px] text-white/50">
                  {configuredStations.length} synced stages
                </p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-[#0a1122] p-4">
                <p className="text-[11px] text-white/55">Daily Line Capacity</p>
                <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-white">
                  {volume.dailyPcs.toLocaleString()}+
                </p>
                <p className="mt-0.5 text-[11px] text-white/50">Pieces per 8–10 h shift</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-[#0a1122] p-4">
                <p className="text-[11px] text-white/55">Est. Fabric Savings</p>
                <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-emerald-400">
                  {sector.fabricSavingPct}
                </p>
                <p className="mt-0.5 text-[11px] text-white/50">Tension-free + CNC nesting</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-[#0a1122] p-4">
                <p className="text-[11px] text-white/55">Operator Efficiency</p>
                <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-white">
                  +{sector.laborReductionPct}
                </p>
                <p className="mt-0.5 text-[11px] text-white/50">Manual handling reduction</p>
              </div>
            </div>

            {/* Recommended Machine Cards */}
            <div className="grid gap-4 sm:grid-cols-2">
              {configuredStations.map((st) => {
                const compared = isInCompare(st.machine.slug);
                const quoted = isInRfq(st.machine.slug);
                return (
                  <div
                    key={st.stage}
                    className="flex flex-col justify-between rounded-2xl border border-white/12 bg-[#0a1122] p-4 transition-colors hover:border-white/25"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-3">
                        <div>
                          <span
                            className="font-mono text-xs font-bold tabular-nums"
                            style={{ color: sector.accentHex }}
                          >
                            {st.stage}
                          </span>
                          <p className="text-xs text-white/60">{st.role}</p>
                        </div>
                        <span className="rounded-lg border border-white/15 bg-white/5 px-2.5 py-1 font-mono text-xs font-bold text-white tabular-nums">
                          {st.qty} {st.qty === 1 ? 'Unit' : 'Units'}
                        </span>
                      </div>

                      <div className="my-4 flex items-center gap-4">
                        <div className="flex h-24 w-32 shrink-0 items-center justify-center rounded-xl bg-[#050914] p-2 border border-white/10">
                          <img
                            src={st.machine.image}
                            alt={st.machine.name}
                            referrerPolicy="no-referrer"
                            className="max-h-full max-w-full object-contain"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-[11px] font-medium text-white/55">
                            {st.machine.brand ?? 'IMA SpA'} <span aria-hidden="true">·</span>{' '}
                            {st.machine.category}
                          </p>
                          <h3 className="mt-0.5 font-display text-base font-bold text-white leading-snug">
                            {st.machine.name}
                          </h3>
                          {st.machine.specs[0] && (
                            <p className="mt-1.5 font-mono text-xs text-emerald-300 tabular-nums">
                              {st.machine.specs[0].label}: {st.machine.specs[0].value}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2 border-t border-white/10 pt-3">
                      <Link
                        to="/machines/$slug"
                        params={{ slug: st.machine.slug }}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-white hover:underline"
                      >
                        Inspect Specs <ArrowRight className="size-3.5" />
                      </Link>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => toggleCompare(st.machine.slug)}
                          className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
                            compared
                              ? 'border-emerald-500 bg-emerald-500/20 text-emerald-200'
                              : 'border-white/15 bg-white/5 text-white/75 hover:bg-white/15 hover:text-white'
                          }`}
                        >
                          <GitCompareArrows className="size-3" />
                          {compared ? 'Comparing' : 'Compare'}
                        </button>
                        <button
                          type="button"
                          onClick={() => addToRfq(st.machine.slug, st.qty, false)}
                          className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
                            quoted
                              ? 'bg-emerald-600 text-white'
                              : 'bg-white/10 text-white hover:bg-white/20'
                          }`}
                        >
                          {quoted ? 'In Quote' : `+ Add (${st.qty})`}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
