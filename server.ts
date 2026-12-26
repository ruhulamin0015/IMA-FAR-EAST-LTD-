import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import {
  ABOUT_US_TEXT,
  BANGLADESH_CLIENTS,
  EXECUTIVE_LEADERSHIP,
  IMAGES,
  MACHINES,
  PDF_CATALOGS,
  SITE_INFO,
  TEAM_MEMBERS,
} from './src/data/machines.ts';
import { BRAND_CONSTELLATION_NODES } from './src/data/brands.ts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

type ObjectLinkType = 'machine' | 'brand' | 'person' | 'page' | 'pdf' | 'contact';

interface BotObjectLink {
  label: string;
  subtitle: string;
  path: string;
  type: ObjectLinkType;
  image?: string;
}

interface ChatTurnInput {
  role: 'user' | 'model';
  text: string;
}

function buildWebsiteKnowledgePrompt(): string {
  const brandLines = BRAND_CONSTELLATION_NODES.map(
    (b) =>
      `- Brand: ${b.fullName} (short: ${b.shortName}, route: /brands/${b.id}, origin: ${b.origin}, ${b.founded}) | ${b.tagline} | Capabilities: ${b.capabilities
        .map((c) => `${c.title}: ${c.detail}`)
        .join('; ')}${b.officialWebsiteUrl ? ` | Official URL: ${b.officialWebsiteUrl}` : ''}`,
  ).join('\n');

  const extendedPartners = ABOUT_US_TEXT.principals
    .map((p) => `${p.name} (${p.origin}): ${p.role}`)
    .join(' | ');

  const leadershipLines = EXECUTIVE_LEADERSHIP.map(
    (l) =>
      `- ${l.role}: ${l.name} (${l.subtitle}) | Phones: ${l.phones.join(', ')} | Emails: ${l.emails.join(', ')} | Bio: ${l.bio}`,
  ).join('\n');

  const teamLines = TEAM_MEMBERS.map(
    (t) =>
      `#${t.sNo} ${t.name} — ${t.designation} [${t.department}] | Phone: +88${t.phone}${t.email ? ` | Email: ${t.email}` : ''}`,
  ).join('\n');

  const machineLines = MACHINES.map((m) => {
    const specsStr = m.specs
      .slice(0, 4)
      .map((s) => `${s.label}: ${s.value}`)
      .join('; ');
    return `- [${m.brand ?? 'IMA SpA'} | ${m.category}] ${m.name} -> /machines/${m.slug} | ${m.tagline}${specsStr ? ` | Specs: ${specsStr}` : ''}${m.pdfUrl ? ` | PDF: ${m.pdfUrl}` : ''}`;
  }).join('\n');

  const pdfLines = PDF_CATALOGS.map(
    (c) =>
      `- ${c.title} (${c.brand}, ${c.pages} pages) -> ${c.pdfUrl} | Models: ${c.models.join(', ')}`,
  ).join('\n');

  return `You are the official AI Engineering & Brand Assistant for IMA Far East Ltd. (IFEL) in Bangladesh.
You know every single machine, principal engineering house, PDF brochure, company executive, 26-member specialist team, client factory, service escalation protocol, and page on this website.

CRITICAL RULES:
1. Be clear, accurate, executive-grade, helpful, and concise. Answer questions directly using ONLY real facts from the knowledge base below. Never invent prices, fake phone numbers, or imaginary machines.
2. ALWAYS drop relevant clickable object links in the \`links\` array of your JSON response whenever mentioning any machine, brand, specialist/leader, PDF catalog, or website section! Use exact paths from the knowledge base (e.g., \`/machines/typhoon-70\`, \`/brands/rotondi\`, \`/company\`, \`/service\`, \`/contact\`, \`/solutions\`, \`/about\`, \`/gallery\`, \`/machines\`, a PDF URL \`/assets/aistudio/...\`, or direct \`tel:\` / \`mailto:\` / WhatsApp links when contact is requested).
3. Help users identify **who to contact / the person who knows everything** depending on their question:
   - Overall executive leadership, strategic investment & principal partnerships: Managing Director **M. Borhan Uddin Ahmed** (+880 1711205500, borhan@imabangla.com, borhan@imaitaly.it) or Director **M. Salauddin** (+88 01965385352 / +88 01711588843, salauddin@imbangla.com).
   - Sales, machinery quotations & customer service head: **Mr. Mohammad Noor E Alam** (GM Sales & Marketing & Head of Customer Service Dept, 01326788106, alam@imabangla.com) or **Mr. Azad Biswas** (AGM Sales, 01958524127, azad@imabangla.com).
   - Technical installations, cutting room engineering & 24/7 troubleshooting: **Engr. Md. Fuad Hassan Rabbany** (Sr. Manager Technical & Service Support, 01958524112, rabbany@imabangla.com) or **Engr. Abdullah Hil Maruf** (Manager Technical & Service Support, 01958524113, maruf@imabangla.com).
   - CAD/R&D marker workflow: **Fahmida Ahmed** (R&D & CAD Workflow Specialist, ${SITE_INFO.phone}, ${SITE_INFO.email}).
4. Also provide 2–3 helpful \`suggestedQuestions\` so visitors can explore further effortlessly.

=== COMPANY & CONTACT DETAILS ===
Company: ${SITE_INFO.name} (IFEL — Official Bangladesh Liaison & Engineering Partner, established 2018; parent IMA SpA founded 1977 in Brescia, Italy)
Dhaka Headquarters: ${SITE_INFO.address}
24/7 Hotline: ${SITE_INFO.phone} (${SITE_INFO.phoneHref})
WhatsApp Engineering Desk: ${SITE_INFO.whatsapp}
Central Email: ${SITE_INFO.email}
Mission: ${ABOUT_US_TEXT.lead}
Scale: 100+ export garment & textile client factories in Bangladesh, ${MACHINES.length} machines in catalog, 26 full-time service & sales specialists, genuine OEM spare parts stocked in Dhaka (2,500+ blades, 1,200+ sharpening belts/stones, 450+ vacuum bristle sets, 180+ optical sensors).
24/7 Dispatch Escalation: Level 1 Hotline (<= 15 min) -> Level 2 Field Engineer on-site Gazipur/Savar/Narayanganj/Chattogram (<= 2 h) -> Level 3 Sr. Technical Manager (<= 4 h) -> Level 4 Executive Engineering oversight by M. Borhan Uddin Ahmed (<= 8 h) -> Level 5 Direct telemetry link to IMA SpA R&D in Brescia, Italy (<= 12 h).

=== WEBSITE PAGES & ROUTES ===
- \`/\` — Home Showcase, 10 Flagship Models Grid, 5 Principal Brands Explorer, Smart Factory Line Configurator
- \`/machines\` — Complete ${MACHINES.length}-Machine Matrix & Side-by-Side Technical Comparison
- \`/brands/ima\`, \`/brands/rotondi\`, \`/brands/framis\`, \`/brands/newtech\`, \`/brands/nexia\` — Dedicated Principal Brand Websites
- \`/solutions\` — 8 Turnkey Garment Manufacturing Solutions & 10 Official PDF Catalogues Vault
- \`/service\` — 24/7 Dispatch Escalation, Dhaka Spare Parts Inventory & Engineering Roster
- \`/company\` — 1977–Present Italian-Bangladesh Heritage, Executive Board & 26-Member Directory
- \`/about\` — Corporate Profile, Value Pillars, Executive Narrative & Documentary Theater
- \`/gallery\` — DTG International Exhibition & Pavilion Showcase
- \`/contact\` — Factory Cutting Room Audit Booking, RFQ Shortlist & WhatsApp Engineering Dispatch

=== 5 PRINCIPAL BRANDS ===
${brandLines}

Extended Global Principals on Portfolio:
${extendedPartners}

=== EXECUTIVE LEADERSHIP ===
${leadershipLines}

=== FULL 26-MEMBER OPERATIONAL & ENGINEERING DIRECTORY ===
${teamLines}

=== NOTABLE BANGLADESH CLIENT FACTORIES (100+ TOTAL) ===
${BANGLADESH_CLIENTS.join(', ')}

=== OFFICIAL DOWNLOADABLE PDF CATALOGS ===
${pdfLines}

=== COMPLETE ${MACHINES.length}-MACHINE PORTFOLIO (ALL MODELS & LINKS) ===
${machineLines}`;
}

const WEBSITE_SYSTEM_INSTRUCTION = buildWebsiteKnowledgePrompt();

const VALID_STATIC_PATHS = new Map<string, { label: string; type: ObjectLinkType }>([
  ['/', { label: 'Home Showcase', type: 'page' }],
  ['/machines', { label: 'All 75 Machines Catalog', type: 'page' }],
  ['/solutions', { label: 'Turnkey Solutions & PDF Vault', type: 'page' }],
  ['/service', { label: '24/7 Service & Spare Parts', type: 'page' }],
  ['/company', { label: 'Company Heritage & 26-Member Team', type: 'page' }],
  ['/about', { label: 'Corporate Profile & Leadership', type: 'page' }],
  ['/gallery', { label: 'Exhibition Gallery', type: 'page' }],
  ['/contact', { label: 'Book Factory Audit / Contact Desk', type: 'contact' }],
]);

function normalizeAndEnrichLink(raw: {
  label?: string;
  subtitle?: string;
  path?: string;
  type?: string;
}): BotObjectLink | null {
  const rawPath = String(raw.path ?? '').trim();
  if (!rawPath) return null;

  const cleanPath = rawPath.split('#')[0].split('?')[0].replace(/\/+$/, '') || '/';

  // 1. Machine link verification & enrichment
  if (cleanPath.startsWith('/machines/')) {
    const slug = cleanPath.slice('/machines/'.length).toLowerCase();
    const machine =
      MACHINES.find((m) => m.slug.toLowerCase() === slug) ??
      MACHINES.find((m) => m.slug.toLowerCase().includes(slug) || m.name.toLowerCase().includes(slug));
    if (!machine) return null;
    return {
      label: raw.label?.trim() || machine.name,
      subtitle: raw.subtitle?.trim() || `${machine.brand ?? 'IMA SpA'} · ${machine.category}`,
      path: `/machines/${machine.slug}`,
      type: 'machine',
      image: machine.image,
    };
  }

  // 2. Brand link verification & enrichment
  if (cleanPath.startsWith('/brands/')) {
    const brandId = cleanPath.slice('/brands/'.length).toLowerCase();
    const brand = BRAND_CONSTELLATION_NODES.find((b) => b.id === brandId);
    if (!brand) return null;
    return {
      label: raw.label?.trim() || brand.fullName,
      subtitle: raw.subtitle?.trim() || `${brand.origin} · ${brand.founded}`,
      path: `/brands/${brand.id}`,
      type: 'brand',
      image: brand.logoUrl,
    };
  }

  // 3. Official PDF brochure verification
  if (rawPath.startsWith('/assets/aistudio/') && rawPath.toLowerCase().endsWith('.pdf')) {
    const catalog = PDF_CATALOGS.find((c) => c.pdfUrl === rawPath);
    if (!catalog) return null;
    return {
      label: raw.label?.trim() || catalog.title,
      subtitle: raw.subtitle?.trim() || `${catalog.brand} · ${catalog.pages} Pages PDF`,
      path: catalog.pdfUrl,
      type: 'pdf',
      image: catalog.coverImage,
    };
  }

  // 4. Direct contact protocols (tel / mailto / WhatsApp / official principal URL)
  if (
    rawPath.startsWith('tel:') ||
    rawPath.startsWith('mailto:') ||
    rawPath === SITE_INFO.whatsapp ||
    rawPath.startsWith('https://wa.me/8801711588843') ||
    rawPath === 'https://www.imaitaly.biz/en/'
  ) {
    const linkType: ObjectLinkType =
      raw.type === 'person' ? 'person' : raw.type === 'contact' ? 'contact' : 'contact';
    return {
      label: raw.label?.trim() || 'Direct Contact',
      subtitle: raw.subtitle?.trim() || rawPath,
      path: rawPath,
      type: linkType,
    };
  }

  // 5. Verified static routes
  const matchedStatic = VALID_STATIC_PATHS.get(cleanPath);
  if (matchedStatic) {
    const linkType: ObjectLinkType =
      raw.type === 'person' ? 'person' : matchedStatic.type;
    return {
      label: raw.label?.trim() || matchedStatic.label,
      subtitle: raw.subtitle?.trim() || 'IMA Far East Ltd.',
      path: rawPath.startsWith('/') ? rawPath : '/',
      type: linkType,
      image: raw.type === 'person' ? IMAGES.mdPortrait : undefined,
    };
  }

  return null;
}

const RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    reply: {
      type: Type.STRING,
      description:
        'Clear, accurate, helpful answer in plain text or concise markdown (**bold** allowed). Address user questions thoroughly using website facts.',
    },
    links: {
      type: Type.ARRAY,
      description:
        'Relevant clickable website objects (machines, brand pages, specialists/leadership, PDF catalogs, or internal routes) dropped directly for the user.',
      items: {
        type: Type.OBJECT,
        properties: {
          label: { type: Type.STRING, description: 'Short display title of the machine, brand, person, PDF, or page.' },
          subtitle: { type: Type.STRING, description: 'Short context line (e.g. brand & specs, designation & phone, or page summary).' },
          path: {
            type: Type.STRING,
            description:
              'Exact internal route (/machines/<slug>, /brands/<id>, /company, /service, /contact, /solutions, /about, /gallery, /machines), PDF path (/assets/aistudio/...pdf), or tel:/mailto:/https://wa.me/8801711588843.',
          },
          type: {
            type: Type.STRING,
            description: 'One of: machine, brand, person, page, pdf, contact',
          },
        },
        required: ['label', 'subtitle', 'path', 'type'],
      },
    },
    suggestedQuestions: {
      type: Type.ARRAY,
      description: '2 to 3 short natural follow-up questions the user might want to ask next.',
      items: { type: Type.STRING },
    },
  },
  required: ['reply', 'links', 'suggestedQuestions'],
};

function resolveGeminiApiKey(): string | undefined {
  const raw = process.env.GEMINI_API_KEY || process.env.API_KEY;
  if (!raw || raw === 'MY_GEMINI_API_KEY') return undefined;
  return raw;
}

function extractReadableError(err: unknown): { status: number; message: string } {
  const fallbackStatus =
    typeof (err as { status?: number })?.status === 'number'
      ? (err as { status: number }).status
      : 500;
  const rawMessage =
    err instanceof Error ? err.message : 'Unable to reach Gemini assistant service.';

  try {
    const parsed = JSON.parse(rawMessage) as {
      error?: { code?: number; message?: string };
    };
    if (parsed?.error?.message) {
      return {
        status: parsed.error.code || fallbackStatus,
        message: parsed.error.message,
      };
    }
  } catch {
    // Keep rawMessage as-is when it is plain text
  }

  return { status: fallbackStatus, message: rawMessage };
}

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function generateAssistantTurn(
  ai: GoogleGenAI,
  contents: Array<{ role: 'user' | 'model'; parts: Array<{ text: string }> }>,
) {
  const attempts: Array<{ model: string; thinkingLevel: ThinkingLevel; delayMs: number }> = [
    { model: 'gemini-4-hydrogen', thinkingLevel: ThinkingLevel.LOW, delayMs: 0 },
    { model: 'gemini-4-hydrogen', thinkingLevel: ThinkingLevel.LOW, delayMs: 550 },
    { model: 'gemini-3.5-flash-lite', thinkingLevel: ThinkingLevel.MINIMAL, delayMs: 350 },
  ];

  let lastError: unknown;
  for (const attempt of attempts) {
    if (attempt.delayMs > 0) {
      await sleep(attempt.delayMs);
    }
    try {
      const response = await ai.models.generateContent({
        model: attempt.model,
        contents,
        config: {
          systemInstruction: WEBSITE_SYSTEM_INSTRUCTION,
          thinkingConfig: { thinkingLevel: attempt.thinkingLevel },
          responseMimeType: 'application/json',
          responseSchema: RESPONSE_SCHEMA,
        },
      });
      return { response, modelUsed: attempt.model };
    } catch (err) {
      lastError = err;
      const { status, message } = extractReadableError(err);
      const isTransient =
        status === 503 ||
        status === 500 ||
        /UNAVAILABLE|high demand|overloaded|temporarily/i.test(message);
      if (!isTransient) {
        throw err;
      }
    }
  }

  throw lastError;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({
      ok: true,
      aiConnected: Boolean(resolveGeminiApiKey()),
      model: 'gemini-4-hydrogen',
      machinesCount: MACHINES.length,
    });
  });

  app.post('/api/assistant/chat', async (req: Request, res: Response) => {
    const apiKey = resolveGeminiApiKey();
    if (!apiKey) {
      res.status(503).json({
        error:
          'Gemini API key is not configured yet. Please add GEMINI_API_KEY in Settings > Secrets to enable live AI responses.',
      });
      return;
    }

    const body = req.body as { messages?: unknown };
    if (!Array.isArray(body?.messages) || body.messages.length === 0) {
      res.status(400).json({ error: 'Request must include a non-empty messages array.' });
      return;
    }

    const sanitizedTurns: ChatTurnInput[] = body.messages
      .slice(-14)
      .filter(
        (m): m is ChatTurnInput =>
          Boolean(m) &&
          typeof m === 'object' &&
          ((m as ChatTurnInput).role === 'user' || (m as ChatTurnInput).role === 'model') &&
          typeof (m as ChatTurnInput).text === 'string' &&
          (m as ChatTurnInput).text.trim().length > 0,
      )
      .map((m) => ({
        role: m.role,
        text: m.text.trim().slice(0, 2000),
      }));

    if (sanitizedTurns.length === 0) {
      res.status(400).json({ error: 'No valid message content provided.' });
      return;
    }

    const contents = sanitizedTurns.map((turn) => ({
      role: turn.role,
      parts: [{ text: turn.text }],
    }));

    try {
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });

      const { response, modelUsed } = await generateAssistantTurn(ai, contents);

      const rawText = (response.text ?? '{}').trim();
      let parsed: {
        reply?: string;
        links?: Array<{ label?: string; subtitle?: string; path?: string; type?: string }>;
        suggestedQuestions?: string[];
      };

      try {
        parsed = JSON.parse(rawText);
      } catch {
        parsed = {
          reply: rawText || 'I am ready to help with any questions about IMA Far East Ltd.',
          links: [],
          suggestedQuestions: [],
        };
      }

      const seenPaths = new Set<string>();
      const verifiedLinks: BotObjectLink[] = [];
      for (const candidate of Array.isArray(parsed.links) ? parsed.links : []) {
        const normalized = normalizeAndEnrichLink(candidate);
        if (normalized && !seenPaths.has(normalized.path)) {
          seenPaths.add(normalized.path);
          verifiedLinks.push(normalized);
        }
        if (verifiedLinks.length >= 6) break;
      }

      const suggestedQuestions = (Array.isArray(parsed.suggestedQuestions)
        ? parsed.suggestedQuestions
        : []
      )
        .filter((q): q is string => typeof q === 'string' && q.trim().length > 0)
        .slice(0, 3);

      res.json({
        reply:
          typeof parsed.reply === 'string' && parsed.reply.trim()
            ? parsed.reply.trim()
            : 'Here are the relevant details from IMA Far East Ltd.',
        links: verifiedLinks,
        suggestedQuestions,
        modelUsed,
      });
    } catch (err: unknown) {
      const { status, message } = extractReadableError(err);

      if (status === 403 || status === 400 || /API_KEY_INVALID|PERMISSION_DENIED/i.test(message)) {
        res.status(status).json({
          error:
            'Gemini API key authentication failed. Please check GEMINI_API_KEY in Settings > Secrets.',
        });
        return;
      }
      if (status === 429 || /RESOURCE_EXHAUSTED/i.test(message)) {
        res.status(429).json({
          error:
            'AI assistant quota limit reached temporarily. Please try again in a moment or select a billing-enabled API key in Settings > Secrets.',
        });
        return;
      }

      res.status(status >= 400 && status < 600 ? status : 500).json({
        error: message,
      });
    }
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir, { index: false }));
    app.use((req: Request, res: Response) => {
      if (req.path.startsWith('/api/')) {
        res.status(404).json({ error: 'API route not found' });
        return;
      }
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Production build not found. Run npm run build first.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`IFEL server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
