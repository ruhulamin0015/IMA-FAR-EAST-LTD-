import {
  IMAGES,
  MACHINES,
  PDF_CATALOGS,
  type Machine,
  type MachineCategory,
  type PdfCatalog,
} from './machines.ts';

export type BrandId = 'ima' | 'rotondi' | 'framis' | 'newtech' | 'nexia';

export interface CategoryColorTheme {
  category: MachineCategory;
  brandId: BrandId;
  brandKey: string;
  hex: string;
  bgClass: string;
  borderClass: string;
  textClass: string;
  badgeBgClass: string;
}

export const CATEGORY_COLOR_MAP: Record<MachineCategory, CategoryColorTheme> = {
  Cutters: {
    category: 'Cutters',
    brandId: 'ima',
    brandKey: 'IMA SpA',
    hex: '#10b981',
    bgClass: 'bg-emerald-500/15',
    borderClass: 'border-emerald-500/45',
    textClass: 'text-emerald-300',
    badgeBgClass: 'bg-emerald-600',
  },
  Spreaders: {
    category: 'Spreaders',
    brandId: 'ima',
    brandKey: 'IMA SpA',
    hex: '#14b8a6',
    bgClass: 'bg-teal-500/15',
    borderClass: 'border-teal-500/45',
    textClass: 'text-teal-300',
    badgeBgClass: 'bg-teal-600',
  },
  Tables: {
    category: 'Tables',
    brandId: 'ima',
    brandKey: 'IMA SpA',
    hex: '#22c55e',
    bgClass: 'bg-green-500/15',
    borderClass: 'border-green-500/45',
    textClass: 'text-green-300',
    badgeBgClass: 'bg-green-600',
  },
  'Fusing & Pressing': {
    category: 'Fusing & Pressing',
    brandId: 'rotondi',
    brandKey: 'ROTONDI Group',
    hex: '#3b82f6',
    bgClass: 'bg-blue-500/15',
    borderClass: 'border-blue-500/45',
    textClass: 'text-blue-300',
    badgeBgClass: 'bg-blue-600',
  },
  'Bonding & Heat Press': {
    category: 'Bonding & Heat Press',
    brandId: 'framis',
    brandKey: 'Framis Italia SpA',
    hex: '#f43f5e',
    bgClass: 'bg-rose-500/15',
    borderClass: 'border-rose-500/45',
    textClass: 'text-rose-300',
    badgeBgClass: 'bg-rose-600',
  },
  'Jacket Automation': {
    category: 'Jacket Automation',
    brandId: 'newtech',
    brandKey: 'New-tecH',
    hex: '#f59e0b',
    bgClass: 'bg-amber-500/15',
    borderClass: 'border-amber-500/45',
    textClass: 'text-amber-300',
    badgeBgClass: 'bg-amber-600',
  },
  'Jeans & Casual': {
    category: 'Jeans & Casual',
    brandId: 'newtech',
    brandKey: 'New-tecH',
    hex: '#a855f7',
    bgClass: 'bg-purple-500/15',
    borderClass: 'border-purple-500/45',
    textClass: 'text-purple-300',
    badgeBgClass: 'bg-purple-600',
  },
  'Knitwear Automation': {
    category: 'Knitwear Automation',
    brandId: 'newtech',
    brandKey: 'New-tecH',
    hex: '#f97316',
    bgClass: 'bg-orange-500/15',
    borderClass: 'border-orange-500/45',
    textClass: 'text-orange-300',
    badgeBgClass: 'bg-orange-600',
  },
  'Smart Laundry & Laser': {
    category: 'Smart Laundry & Laser',
    brandId: 'nexia',
    brandKey: 'NEXIA',
    hex: '#06b6d4',
    bgClass: 'bg-cyan-500/15',
    borderClass: 'border-cyan-500/45',
    textClass: 'text-cyan-300',
    badgeBgClass: 'bg-cyan-600',
  },
};

export const BRAND_LOGOS: Record<BrandId, string> = {
  ima: '/assets/aistudio/logo2_bee9ceaf.png',
  rotondi:
    '/assets/aistudio/t9Z_Or8oLRYE8wIXEdGYEyCJ9B1eHmaoLnnob4k9XMxn7QXEvoDg_go2nX3VarGccxcF9t8CLzPtn00dt-U3exTYHn5v6UzfOMqihDDpLz958nwLA9Yo3IBwG5E6sEyuy_7FIr9SeUbj5VOf6EhFw_iVt4V1j-MRPkMNl4xBmLVZ5rgfoCrViNXn3NusRU7x_f6bd111a.jfif',
  framis:
    '/assets/aistudio/vtjwIef_oT6pV-A5DpUewEsdIFPEhbw5bHgJ2RRY-50hagPdKcoJXtnVJbxqUop7428fY1ETrxAS6s8uqmgu-E72ZvM9E4UREvkRTsVRRIMMTvo28B-0omDWHVML5OViPNT20mba84DrE1fnx6Y0DGdtjg1QU6lXznRNbHv0PZJFruKniD2ceUlIyaUtBi9S_80176cb5.jfif',
  newtech:
    '/assets/aistudio/_C2dt4n_bLHTg6kHwLExJOfJPaKnC45XKA83gc6UCCodBSqc9Gsi7DSqEmGSmXB0bH6PrWbRgBzQG4kq8R7rEv83FOe51uQt_9JGCPLS0wFbfVOcXefNv4yc7q73cXPwb0cl8AxJgo9RLLH0aPkkXZd_Kv6ozl0tb1cb_XxYet2t3k82_vaeJ9jrgs5oqvl7_3306fcbe.jfif',
  nexia: '/assets/aistudio/logo-nexia-new-color-2024-Verticale-X-SITO_480d51bc.png',
};

export interface BrandNodeConfig {
  id: BrandId;
  brandKey: string;
  sectionAnchor: string;
  shortName: string;
  fullName: string;
  divisionTitle: string;
  origin: string;
  founded: string;
  logoUrl: string;
  tagline: string;
  heroHeadline: string;
  heroSummary: string;
  engineeringOverview: string;
  // Exact non-overlapping pentagonal offsets from center (in px) for Spread & Gathered states
  spreadX: number;
  spreadY: number;
  gatherX: number;
  gatherY: number;
  spokeAngleDeg: number;
  accentHex: string;
  secondaryHex: string;
  cardBgGradient: string;
  heroBgGradient: string;
  categories: MachineCategory[];
  showcaseMachines: {
    name: string;
    image: string;
    category: MachineCategory;
    slug: string;
  }[];
  flagshipSpecs: { label: string; value: string }[];
  metrics: { value: string; label: string; context: string }[];
  capabilities: { number: string; title: string; detail: string }[];
  logoMonogram: string;
  logoSubtext: string;
  officialWebsiteUrl?: string;
  heroBackdrop?: string;
  syncroShowcaseGallery?: {
    title: string;
    subtitle: string;
    badge: string;
    image: string;
    machineSlug?: string;
  }[];
}

export const BRAND_CONSTELLATION_NODES: BrandNodeConfig[] = [
  {
    id: 'ima',
    brandKey: 'IMA SpA',
    sectionAnchor: 'brand-ima',
    shortName: 'IMA SpA',
    fullName: 'IMA SpA — Syncro Cutting Room',
    divisionTitle: 'Automated Cutting Room & Spreading Division',
    origin: 'Palazzolo sull’Oglio (Brescia), Italy',
    founded: 'Since 1977',
    logoUrl: BRAND_LOGOS.ima,
    tagline: 'CNC Automated Cutters, Phoenix 890 Spreaders, 892 Mithos 4WD & Syncro Tables',
    heroHeadline: 'Complete Italian Syncro Cutting Rooms engineered for continuous RMG output.',
    heroSummary:
      'From tension-free Phoenix 890 & 892 Mithos automatic spreaders to modular Syncro air-flotation tables and Typhoon 70 / Zephiro 50 CNC vacuum cutters — synchronized into one Industry 4.0 line.',
    engineeringOverview:
      'Manufactured in Brescia, Italy and installed across over 100 Bangladesh apparel factories by IMA Far East Ltd., every IMA cutting room delivers measurable fabric savings, ±0.5 mm ply accuracy, and 24/7 local spare parts availability.',
    spreadX: 0,
    spreadY: -322,
    gatherX: 0,
    gatherY: -125,
    spokeAngleDeg: -90,
    accentHex: '#10b981',
    secondaryHex: '#059669',
    cardBgGradient: 'linear-gradient(145deg, rgba(16,185,129,0.18) 0%, rgba(7,15,29,0.97) 68%)',
    heroBgGradient:
      'radial-gradient(ellipse 70% 55% at 75% 35%, rgba(16,185,129,0.22) 0%, rgba(6,12,24,0.96) 72%)',
    categories: ['Cutters', 'Spreaders', 'Tables'],
    showcaseMachines: [
      {
        name: '890B Phoenix Spreader',
        image: '/images/catalog/ima-890b.webp',
        category: 'Spreaders',
        slug: '890b-phoenix',
      },
      {
        name: '890H Heavy Duty 200 kg',
        image: '/images/catalog/ima-890h.webp',
        category: 'Spreaders',
        slug: '890h-heavy-duty',
      },
      {
        name: 'Typhoon 70 CNC Cutter',
        image: IMAGES.typhoon,
        category: 'Cutters',
        slug: 'typhoon-70',
      },
      {
        name: '892 Mithos 4WD Spreader',
        image: '/images/catalog/ima-892-mithos.webp',
        category: 'Spreaders',
        slug: '892-mithos',
      },
    ],
    flagshipSpecs: [
      { label: 'Max Speed', value: '120 m/min' },
      { label: 'Compressed Lay', value: 'Up to 90 mm' },
    ],
    metrics: [
      { value: '17', label: 'Cutting Room Systems', context: 'Cutters, spreaders & Syncro tables' },
      { value: '120 m/min', label: 'Peak Spreading Speed', context: 'Optical zero-tension edge alignment' },
      { value: '90 mm', label: 'Max Compressed Lay', context: 'High-ply denim, knit & woven cutting' },
      { value: '200 kg', label: 'Heavy Roll Capacity', context: '890H Heavy Duty Ø80 cm cradle' },
    ],
    capabilities: [
      {
        number: '01',
        title: 'High-Ply CNC Vacuum Cutting',
        detail:
          'Typhoon 70, Zephiro 50, Tempest Plus, and Single-Ply conveyor cutters with variable-frequency smart vacuum and automatic blade sharpening.',
      },
      {
        number: '02',
        title: 'Phoenix 890 & 892 Mithos Spreading',
        detail:
          'Eight specialized automatic spreaders covering delicate Lycra (890L), 150 kg versatile woven/knit (890B), 200 kg denim (890H), tubular knit (890T), and 4x4 belt drive (892 Mithos).',
      },
      {
        number: '03',
        title: 'Syncro Modular & Multilevel Tables',
        detail:
          'Air-flotation spreading lines, motorized conveyor transfer modules, and 839 multilevel storage rails that maximize cutting room floor density.',
      },
      {
        number: '04',
        title: 'Industry 4.0 Data Sync & Local Service',
        detail:
          'Real-time lay telemetry, Mitsubishi CC-Link controls, and dedicated 24/7 Dhaka engineering support with genuine OEM blades and bristles in stock.',
      },
    ],
    logoMonogram: 'IMA',
    logoSubtext: 'Brescia · Italy',
    officialWebsiteUrl: 'https://www.imaitaly.biz/en/',
    heroBackdrop: '/images/ima-official/hero-syncro-line-2024.jpg',
    syncroShowcaseGallery: [
      {
        title: 'Syncro Cutting Room Full Architecture',
        subtitle:
          'Chronos 812 Automatic Roll Loader synchronized with Dual Spreader, Polaris & Tempest Plus CNC Cutters.',
        badge: 'Complete Ecosystem',
        image: '/images/ima-official/hero-syncro-line-2024.jpg',
        machineSlug: 'syncro-modular-line',
      },
      {
        title: 'IMA SpA Headquarters — Brescia, Italy',
        subtitle:
          'Factory R&D campus in Palazzolo sull’Oglio manufacturing every Syncro spreader, cutter & modular table.',
        badge: 'Made in Italy',
        image: '/images/ima-official/hero-ima-company.jpg',
        machineSlug: 'typhoon-70',
      },
      {
        title: 'IMA Optical Projection CAD System',
        subtitle:
          'Direct laser & high-lumen optical piece projection onto cutting tables for zero-error sorting & matching.',
        badge: 'Smart Vision',
        image: '/images/ima-official/tech-projection.jpg',
        machineSlug: 'tempest-plus',
      },
      {
        title: 'IMA Identifier Barcode Bundle Labeling',
        subtitle:
          'Automated CAD-linked thermal piece labeling for seamless downstream bundling & sewing tracking.',
        badge: 'Industry 4.0',
        image: '/images/ima-official/tech-identifier.jpg',
        machineSlug: 'zephiro-50',
      },
      {
        title: 'Chronos 812 Automated Roll Buffer',
        subtitle:
          'Vertical multi-roll carousels feeding 890/892 spreaders & 868.15 single-ply units with zero downtime.',
        badge: 'Roll Logistics',
        image: '/images/ima-official/cutter-chronos.jpg',
        machineSlug: '890d-dual-spreader-feeder',
      },
      {
        title: 'IMA Feeder 868.15 Continuous Unwinder',
        subtitle:
          'Tension-free single-ply dancer feeding synchronized with high-speed Polaris & Tempest conveyor cutters.',
        badge: 'Single-Ply Feed',
        image: '/images/ima-official/table-868-15.webp',
        machineSlug: 'single-ply-conveyor',
      },
    ],
  },
  {
    id: 'rotondi',
    brandKey: 'ROTONDI Group',
    sectionAnchor: 'brand-rotondi',
    shortName: 'ROTONDI',
    fullName: 'ROTONDI Group Srl — A Step Ahead',
    divisionTitle: 'Continuous Fusing & Shirt Pressing Division',
    origin: 'Settimo Milanese (Milan), Italy',
    founded: 'Since 1953',
    logoUrl: BRAND_LOGOS.rotondi,
    tagline: 'Hi-Tech 9-Zone Continuous Fusing Presses & Complete Shirt Finishing Lines',
    heroHeadline: 'Milanese precision fusing and automated shirt finishing built for export volume.',
    heroSummary:
      'Seven decades of Italian thermal engineering — combining multi-zone touch-screen fusing presses (FP Touch, G & MG Series) with high-output collar, cuff, yoke, and blowing shirt finishers.',
    engineeringOverview:
      'ROTONDI Group designs every heating tunnel, silicone pressure cylinder, and pneumatic shirt buck in Milan to guarantee zero-bubble interlining adhesion and crisp showroom-ready garment pressing at up to 1,400 shirts per 8-hour shift.',
    spreadX: 418,
    spreadY: -96,
    gatherX: 145,
    gatherY: -45,
    spokeAngleDeg: -13,
    accentHex: '#3b82f6',
    secondaryHex: '#2563eb',
    cardBgGradient: 'linear-gradient(145deg, rgba(59,130,246,0.20) 0%, rgba(7,15,29,0.97) 68%)',
    heroBgGradient:
      'radial-gradient(ellipse 70% 55% at 75% 35%, rgba(59,130,246,0.24) 0%, rgba(6,12,24,0.96) 72%)',
    categories: ['Fusing & Pressing'],
    showcaseMachines: [
      {
        name: 'SR-3100 Shirt Finisher',
        image: '/images/catalog/rotondi-shirt-sr3100.webp',
        category: 'Fusing & Pressing',
        slug: 'rotondi-sr3100-arsh-shirt-finishing',
      },
      {
        name: 'SM-120 Continuous Fusing',
        image: '/images/catalog/rotondi-fusing-sm120.webp',
        category: 'Fusing & Pressing',
        slug: 'rotondi-fp-touch-series',
      },
      {
        name: 'ARSH Double-Dummy Press',
        image: '/images/catalog/rotondi-shirt-arsh.webp',
        category: 'Fusing & Pressing',
        slug: 'rotondi-arsh-double-dummy-press',
      },
      {
        name: 'SH-5 Collar Fusing Press',
        image: '/images/catalog/rotondi-shirt-sh5.webp',
        category: 'Fusing & Pressing',
        slug: 'rotondi-sh5-sh10-collar-fusing',
      },
    ],
    flagshipSpecs: [
      { label: 'Heating Zones', value: 'Up to 9 Zones' },
      { label: 'Shirt Output', value: '1,400 / 8h' },
    ],
    metrics: [
      { value: '11', label: 'Fusing & Pressing Lines', context: 'Continuous fusing & full shirt finishing' },
      { value: '9 Zones', label: 'Independent PID Thermal', context: '±1 °C uniform fusing plate accuracy' },
      { value: '1,400', label: 'Shirts Per 8-Hour Shift', context: 'Automated body, sleeve & collar lines' },
      { value: '1953', label: 'Milan Heritage', context: '70+ years of Italian pressing innovation' },
    ],
    capabilities: [
      {
        number: '01',
        title: 'FP Touch & SM Continuous Fusing',
        detail:
          'Long-tunnel multi-zone heating chambers with pneumatic belt tracking, rotary cleaning strips, cooling conveyors, and automatic return stackers.',
      },
      {
        number: '02',
        title: 'Complete Shirt Finishing Line',
        detail:
          'SR-3100 blowing finishers, ARSH double-dummy body presses, APC-3300 collar/cuff presses, and specialized placket & pocket creasing units.',
      },
      {
        number: '03',
        title: 'Collar & Cuff Precision Fusing',
        detail:
          'SH-5 and SH-10 dedicated shirt collar fusing machines engineered for zero shrinkage and crisp interlining bond across dress shirts.',
      },
      {
        number: '04',
        title: 'Energy-Smart Industrial Steam Tables',
        detail:
          '1980, 2000E, 2004E, and 388 ergonomic vacuum/blowing ironing stations built for continuous multi-shift garment factories.',
      },
    ],
    logoMonogram: 'ROTONDI',
    logoSubtext: 'Milano · Italy',
  },
  {
    id: 'framis',
    brandKey: 'Framis Italia SpA',
    sectionAnchor: 'brand-framis',
    shortName: 'FRAMIS ITALIA',
    fullName: 'FRAMIS ITALIA SpA — NoSo® Bonding',
    divisionTitle: 'NoSo® Seamless Bonding & Heat Press Division',
    origin: 'Gaggiano (Milan), Italy',
    founded: 'Since 1976',
    logoUrl: BRAND_LOGOS.framis,
    tagline: 'NoSo® Thermoadhesive Bonding, 28 kHz Ultrasonic & Vacuum Chiller Presses',
    heroHeadline: 'World-leading NoSo® sewfree bonding systems for technical & luxury apparel.',
    heroSummary:
      'Complete Italian hardware + polyurethane film ecosystem — uniting continuous weld-and-cut bonders, 28 kHz titanium ultrasonic welders, rotary laminators, and vacuum chiller heat presses.',
    engineeringOverview:
      'Framis Italia is the pioneer behind NoSo® bonding technology used by top global sportswear, intimate apparel, outerwear, and athleisure brands. Every press, folder, and tape is engineered as a unified chemical-mechanical system.',
    spreadX: 318,
    spreadY: 268,
    gatherX: 115,
    gatherY: 98,
    spokeAngleDeg: 40,
    accentHex: '#f43f5e',
    secondaryHex: '#e11d48',
    cardBgGradient: 'linear-gradient(145deg, rgba(244,63,94,0.20) 0%, rgba(7,15,29,0.97) 68%)',
    heroBgGradient:
      'radial-gradient(ellipse 70% 55% at 75% 35%, rgba(244,63,94,0.22) 0%, rgba(6,12,24,0.96) 72%)',
    categories: ['Bonding & Heat Press'],
    showcaseMachines: [
      {
        name: 'MPHK40 Vacuum Chiller Press',
        image: '/images/catalog/framis-mphk40-vacuum.webp',
        category: 'Bonding & Heat Press',
        slug: 'framis-mc201z-mphk40-mphk18-presses',
      },
      {
        name: 'MXC-205-D-SE Weld & Cut',
        image: '/images/catalog/framis-mxc205.webp',
        category: 'Bonding & Heat Press',
        slug: 'framis-mxc-205-d-se-weld-cut',
      },
      {
        name: 'MU 281 28 kHz Ultrasonic',
        image: '/images/catalog/framis-mu281.webp',
        category: 'Bonding & Heat Press',
        slug: 'framis-mu-281-ultrasonic',
      },
      {
        name: 'MPHK32X Dual C-Type Press',
        image: '/images/catalog/framis-mphk32x.webp',
        category: 'Bonding & Heat Press',
        slug: 'framis-mphk32x-dual-ctype-press',
      },
    ],
    flagshipSpecs: [
      { label: 'Ultrasonic', value: '28 kHz Titanium' },
      { label: 'Cooling Plate', value: 'Integrated Chiller' },
    ],
    metrics: [
      { value: '13', label: 'NoSo® Bonding Systems', context: 'Signature 2026 APAC & Heat Press catalog' },
      { value: '28 kHz', label: 'Titanium Ultrasonic', context: 'Clean synthetic cut-and-seal welding' },
      { value: '100%', label: 'Sewfree Seam Integrity', context: 'Waterproof, flat & high-recovery stretch' },
      { value: 'Vacuum', label: 'Chiller Heat Pressing', context: 'Instant thermal-set + cold-lock cycle' },
    ],
    capabilities: [
      {
        number: '01',
        title: 'MXC Continuous Bonding & Edge Folding',
        detail:
          'Precision belt-fed thermoadhesive taping, hem folding, elastic application, and simultaneous weld-and-cut machines for activewear and lingerie.',
      },
      {
        number: '02',
        title: '28 kHz Titanium Ultrasonic Welding',
        detail:
          'MU 281 continuous ultrasonic seamers for needle-free joining and clean edge sealing on technical synthetic fabrics.',
      },
      {
        number: '03',
        title: 'MPHK Vacuum + Chiller Heat Presses',
        detail:
          'Dual-shuttle, C-type, and rotary pneumatic presses with integrated cooling chillers that lock adhesive strength immediately under vacuum.',
      },
      {
        number: '04',
        title: 'Zipper Welding & Rotary Laminators',
        detail:
          'MC201Z waterproof zipper welding stations and MR 900 wide-format laminating systems for technical outerwear and seam-sealed garments.',
      },
    ],
    logoMonogram: 'FRAMIS',
    logoSubtext: 'Milano · Italy',
  },
  {
    id: 'nexia',
    brandKey: 'NEXIA',
    sectionAnchor: 'brand-nexia',
    shortName: 'NEXIA Srl',
    fullName: 'NEXIA Srl — Laundry Smart Evolution',
    divisionTitle: 'Eco Denim Washing, Ozone, Laser & Nitrogen Dyeing',
    origin: 'Rosà (Vicenza), Italy',
    founded: 'Since 1871',
    logoUrl: BRAND_LOGOS.nexia,
    tagline: 'AllTogether® Eco Washers, NEO³ Ozone, NDRY Circular Dryers, NRAY Laser & Nitrogen',
    heroHeadline: 'Smart Italian garment laundry cutting water by 85% and chemicals by 87%.',
    heroSummary:
      'Over 150 years of Vicenza industrial laundry heritage — uniting AllTogether® washers, Wave® & NDrop® nebulization, NEO³ ozone cabinets, NDRY energy-recovery dryers, NRAY dual lasers, and airless NITROGEN® dyeing.',
    engineeringOverview:
      'Engineered for LEED-certified Bangladesh denim and knitwear washing plants, NEXIA delivers dramatic utility reductions, stone-free Nexstone® abrasion, and repeatable digital wash recipes.',
    spreadX: -318,
    spreadY: 268,
    gatherX: -115,
    gatherY: 98,
    spokeAngleDeg: 140,
    accentHex: '#06b6d4',
    secondaryHex: '#0891b2',
    cardBgGradient: 'linear-gradient(145deg, rgba(6,182,212,0.20) 0%, rgba(7,15,29,0.97) 68%)',
    heroBgGradient:
      'radial-gradient(ellipse 70% 55% at 75% 35%, rgba(6,182,212,0.22) 0%, rgba(6,12,24,0.96) 72%)',
    categories: ['Smart Laundry & Laser'],
    showcaseMachines: [
      {
        name: 'NS 420 Wave® Eco Washer',
        image: '/images/catalog/nexia-ns420-wave.webp',
        category: 'Smart Laundry & Laser',
        slug: 'nexia-wave-ndrop-nebulizer-system',
      },
      {
        name: 'NRAY 4 Dual Laser Cabin',
        image: '/images/catalog/nexia-nray4-dual-laser.webp',
        category: 'Smart Laundry & Laser',
        slug: 'nexia-nray4-dual-laser-mannequin',
      },
      {
        name: 'NDRY 200 Circular Energy',
        image: '/images/catalog/nexia-ndry200-circular-energy.webp',
        category: 'Smart Laundry & Laser',
        slug: 'nexia-ndry200-circular-energy-dryer',
      },
      {
        name: 'NITROGEN® Airless Dyeing',
        image: '/images/catalog/nexia-nitrogen-dyeing.webp',
        category: 'Smart Laundry & Laser',
        slug: 'nexia-nitrogen-lcft-garment-dyeing',
      },
    ],
    flagshipSpecs: [
      { label: 'Water Saving', value: 'Up to -85%' },
      { label: 'Chemical Saving', value: 'Up to -87%' },
    ],
    metrics: [
      { value: '10', label: 'Smart Laundry Systems', context: 'Washers, dryers, ozone, laser & dyeing' },
      { value: '-85%', label: 'Water Reduction', context: 'AllTogether® Wave & NDrop nebulization' },
      { value: '-87%', label: 'Chemical Reduction', context: 'Precision micro-mist dosing technology' },
      { value: '1871', label: 'Vicenza Engineering', context: '150+ years of Italian laundry leadership' },
    ],
    capabilities: [
      {
        number: '01',
        title: 'AllTogether® Eco Washers & Wave®',
        detail:
          'NS 260, 420, and 520 industrial drum washers integrating water washing, NDrop® mist nebulization, ozone, and Nexstone® stone-free abrasion in one machine.',
      },
      {
        number: '02',
        title: 'NRAY 4, 3 & 2 Denim Laser Systems',
        detail:
          'High-speed dual-mannequin and conveyor laser cabins replacing manual hand-scraping and PP spray with exact digital whisker & fade reproduction.',
      },
      {
        number: '03',
        title: 'NDRY Circular Energy Dryers',
        detail:
          'Closed-loop heat-recovery tumblers cutting thermal energy waste while protecting garment handfeel across denim and knit batches.',
      },
      {
        number: '04',
        title: 'NITROGEN® Airless Garment Dyeing',
        detail:
          'Oxygen-free indigo and sulfur garment dyeing chambers delivering deep, even color penetration with zero oxidation waste and minimal liquor ratios.',
      },
    ],
    logoMonogram: 'NEXIA',
    logoSubtext: 'Vicenza · Italy',
  },
  {
    id: 'newtech',
    brandKey: 'New-tecH',
    sectionAnchor: 'brand-newtech',
    shortName: 'NEW-TECH',
    fullName: 'New-tecH — Industrial Sewing Automats',
    divisionTitle: 'Jacket, Jeans & Knitwear CNC Robotics Division',
    origin: 'Istanbul, Turkey · European CNC Division',
    founded: 'Since 1972',
    logoUrl: BRAND_LOGOS.newtech,
    tagline: 'CNC Pocket Setters, Jacket Welt Automats, Jeans (KOT) & Knitwear Robotics',
    heroHeadline: 'High-speed CNC sewing robotics built for jacket, denim, and knitwear factories.',
    heroSummary:
      '24 specialized programmable sewing automats engineered to deskill bottleneck operations — from 14,000/day jeans pocket hemmers and 3-axis cold-fold pocket setters to 2,000/8h jacket welting machines.',
    engineeringOverview:
      'Serving high-volume export garment floors across Bangladesh, New-tecH combines rugged cast-frame precision with intuitive touchscreen CNC programming across Jacket, Jeans & Casual, and Knitwear lines.',
    spreadX: -418,
    spreadY: -96,
    gatherX: -145,
    gatherY: -45,
    spokeAngleDeg: -167,
    accentHex: '#f59e0b',
    secondaryHex: '#d97706',
    cardBgGradient: 'linear-gradient(145deg, rgba(245,158,11,0.20) 0%, rgba(7,15,29,0.97) 68%)',
    heroBgGradient:
      'radial-gradient(ellipse 70% 55% at 75% 35%, rgba(245,158,11,0.22) 0%, rgba(6,12,24,0.96) 72%)',
    categories: ['Jacket Automation', 'Jeans & Casual', 'Knitwear Automation'],
    showcaseMachines: [
      {
        name: '3000-11 Jeans Pocket Setter',
        image: '/images/catalog/newtech-3000-11.webp',
        category: 'Jeans & Casual',
        slug: 'newtech-3000-11-back-pocket-setter',
      },
      {
        name: '2025-1 Jacket Pocket Welt',
        image: '/images/catalog/newtech-2025-1.webp',
        category: 'Jacket Automation',
        slug: 'newtech-2025-2250-jacket-pocket-welting',
      },
      {
        name: '3500-20 Kangaroo Pocket',
        image: '/images/catalog/newtech-3500-20.webp',
        category: 'Knitwear Automation',
        slug: 'newtech-3500-20-kangaroo-3000-13-knit-pocket',
      },
      {
        name: '2800-8 J-Stitch Fly Automat',
        image: '/images/catalog/newtech-2800-8.webp',
        category: 'Jeans & Casual',
        slug: 'newtech-2800-8-j-stitch-fly-automat',
      },
    ],
    flagshipSpecs: [
      { label: 'Pocket Hemming', value: '14,000 / Day' },
      { label: 'Welt Output', value: '2,000 / 8h' },
    ],
    metrics: [
      { value: '24', label: 'CNC Sewing Automats', context: 'Jacket, Jeans & Knitwear divisions' },
      { value: '14,000', label: 'Pocket Hems / Day', context: 'Automated continuous stacker feeding' },
      { value: '2,000', label: 'Jacket Welts / 8h', context: 'Laser-guided double/single welt precision' },
      { value: '3-Axis', label: 'Cold-Fold Pocket CNC', context: 'Zero pre-ironing on denim & knit pockets' },
    ],
    capabilities: [
      {
        number: '01',
        title: 'Jacket & Outerwear Automation',
        detail:
          'Automated pocket welting (2025/2250), sleeve setting, dart & pleat units, and long-seam programmable CNC sewing stations.',
      },
      {
        number: '02',
        title: 'Jeans & Casual (KOT) Robotics',
        detail:
          '3000-11 cold-fold back pocket setters, 2800-8 J-stitch fly automats, automatic belt-loop attachers, and 14,000/day pocket hemmers.',
      },
      {
        number: '03',
        title: 'Knitwear & Hoodie Automation',
        detail:
          '3500-20 kangaroo pocket setters, knit chest-pocket automats, placket units, and Yamato-head automatic bottom/sleeve hemming lines.',
      },
      {
        number: '04',
        title: 'Fast Template Changeover & Training',
        detail:
          'Quick-swap CNC jigs and local Dhaka technician onboarding so operators hit full line efficiency within days.',
      },
    ],
    logoMonogram: 'New-tecH',
    logoSubtext: 'CNC Automats',
  },
];

export function getBrandById(brandId: string): BrandNodeConfig | undefined {
  return BRAND_CONSTELLATION_NODES.find((b) => b.id === brandId.toLowerCase());
}

export function getMachinesForBrand(brandKey: string): Machine[] {
  return MACHINES.filter((m) => (m.brand ?? 'IMA SpA') === brandKey);
}

export function getPdfCatalogsForBrand(brandKey: string): PdfCatalog[] {
  const token = brandKey.toLowerCase().split(' ')[0];
  return PDF_CATALOGS.filter(
    (c) =>
      c.brand.toLowerCase().includes(token) ||
      token.includes(c.brand.toLowerCase().split(' ')[0]),
  );
}
