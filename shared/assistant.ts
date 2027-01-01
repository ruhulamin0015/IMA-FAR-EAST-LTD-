import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai/web';
import {
  ABOUT_US_TEXT,
  BANGLADESH_CLIENTS,
  EXECUTIVE_LEADERSHIP,
  IMAGES,
  MACHINES,
  PDF_CATALOGS,
  SITE_INFO,
  TEAM_MEMBERS,
} from '../src/data/machines.ts';
import { BRAND_CONSTELLATION_NODES } from '../src/data/brands.ts';

export interface AssistantEnv {
  GEMINI_API_KEY?: string;
  API_KEY?: string;
}

export type ObjectLinkType = 'machine' | 'brand' | 'person' | 'page' | 'pdf' | 'contact';

export interface BotObjectLink {
  label: string;
  subtitle: string;
  path: string;
  type: ObjectLinkType;
  image?: string;
}

export interface ChatTurnInput {
  role: 'user' | 'model';
  text: string;
}

export interface AssistantResult {
  status: number;
  body: Record<string, unknown>;
}

const PRIMARY_MODEL = 'gemini-3.5-flash-lite';
const FALLBACK_MODEL = 'gemini-4-hydrogen';
const MAX_REQUEST_BYTES = 32 * 1024;
const MAX_TURNS = 12;
const MAX_TURN_CHARS = 2000;

const API_SECURITY_HEADERS: Record<string, string> = {
  'Content-Type': 'application/json; charset=utf-8',
  'Cache-Control': 'no-store, max-age=0',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
};

export function jsonResponse(
  body: Record<string, unknown>,
  status = 200,
  extraHeaders?: Record<string, string>,
): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      ...API_SECURITY_HEADERS,
      ...(extraHeaders ?? {}),
    },
  });
}

export function methodNotAllowed(allowed: string): Response {
  return jsonResponse({ error: `Method not allowed. Use ${allowed}.` }, 405, {
    Allow: allowed,
  });
}

function buildCoreSystemInstruction(): string {
  const brandLines = BRAND_CONSTELLATION_NODES.map(
    (b) =>
      `- ${b.fullName} (${b.shortName}) -> /brands/${b.id} | ${b.origin}, est. ${b.founded} | ${b.tagline}`,
  ).join('\n');

  const extendedPartners = ABOUT_US_TEXT.principals
    .map((p) => `${p.name} (${p.origin})`)
    .join(', ');

  const leadershipLines = EXECUTIVE_LEADERSHIP.map(
    (l) =>
      `- ${l.role}: ${l.name} | Phones: ${l.phones.join(', ')} | Emails: ${l.emails.join(', ')}`,
  ).join('\n');

  const keyIndex = MACHINES.map(
    (m) => `${m.slug} | ${m.brand ?? 'IMA SpA'} | ${m.category} | ${m.name}`,
  ).join('\n');

  const pdfLines = PDF_CATALOGS.map(
    (c) => `- ${c.title} (${c.brand}, ${c.pages}p) -> ${c.pdfUrl}`,
  ).join('\n');

  return `You are the official AI Engineering & Brand Assistant for IMA Far East Ltd. (IFEL) in Bangladesh.
Answer clearly, accurately, and concisely using ONLY real facts from this knowledge base and the per-turn [RELEVANT CATALOG CONTEXT]. Never invent prices, phone numbers, or imaginary machines.

RULES:
1. Always include relevant clickable object links in \`links\` whenever mentioning any machine, brand, leader/specialist, PDF brochure, or page. Use exact paths below (/machines/<slug>, /brands/<id>, /company, /service, /contact, /solutions, /about, /gallery, /machines, /assets/aistudio/...pdf, tel:, mailto:, or ${SITE_INFO.whatsapp}).
2. Direct visitors to the right person:
   - Leadership / strategy / principal partnerships: Managing Director **M. Borhan Uddin Ahmed** (+880 1711205500, borhan@imabangla.com, borhan@imaitaly.it) or Director **M. Salauddin** (+88 01965385352 / +88 01711588843, salauddin@imbangla.com).
   - Sales / quotations / customer service head: **Mr. Mohammad Noor E Alam** (GM Sales & Marketing & Head of Customer Service, 01326788106, alam@imabangla.com) or **Mr. Azad Biswas** (AGM Sales, 01958524127, azad@imabangla.com).
   - Installations / cutting room engineering / 24/7 support: **Engr. Md. Fuad Hassan Rabbany** (Sr. Manager Technical & Service, 01958524112, rabbany@imabangla.com) or **Engr. Abdullah Hil Maruf** (Manager Technical & Service, 01958524113, maruf@imabangla.com).
   - CAD / R&D marker workflow: **Fahmida Ahmed** (${SITE_INFO.phone}, ${SITE_INFO.email}).
3. Return 2–3 short \`suggestedQuestions\`.

=== COMPANY ===
${SITE_INFO.name} (IFEL — Bangladesh Liaison & Engineering Partner, est. 2018; parent IMA SpA est. 1977 in Brescia, Italy)
HQ: ${SITE_INFO.address}
24/7 Hotline: ${SITE_INFO.phone} (${SITE_INFO.phoneHref}) | WhatsApp: ${SITE_INFO.whatsapp} | Email: ${SITE_INFO.email}
Scale: 100+ Bangladesh garment factories, ${MACHINES.length} machines, 26 specialists, Dhaka spare parts depot (2,500+ blades, 1,200+ sharpening belts, 450+ vacuum bristles, 180+ optical sensors).
Dispatch SLA: L1 Hotline <=15m -> L2 Field Engineer <=2h -> L3 Sr. Technical Manager <=4h -> L4 Executive (MD) <=8h -> L5 Brescia R&D <=12h.
Notable Clients: ${BANGLADESH_CLIENTS.slice(0, 14).join(', ')} (100+ total).

=== ROUTES ===
/ | /machines | /brands/ima | /brands/rotondi | /brands/framis | /brands/newtech | /brands/nexia | /solutions | /service | /company | /about | /gallery | /contact

=== 5 PRINCIPAL BRANDS ===
${brandLines}
Extended partners: ${extendedPartners}

=== EXECUTIVE LEADERSHIP ===
${leadershipLines}

=== OFFICIAL PDF CATALOGS ===
${pdfLines}

=== COMPLETE ${MACHINES.length}-MACHINE INDEX (slug | brand | category | name) ===
${keyIndex}`;
}

const WEBSITE_SYSTEM_INSTRUCTION = buildCoreSystemInstruction();

const STOP_WORDS = new Set([
  'the', 'and', 'for', 'with', 'about', 'that', 'this', 'from', 'what', 'which',
  'who', 'how', 'can', 'you', 'your', 'our', 'tell', 'show', 'give', 'drop',
  'link', 'links', 'machine', 'machines', 'brand', 'brands', 'please', 'want',
  'need', 'know', 'best', 'all', 'are', 'have', 'does', 'any', 'more', 'info',
  'details', 'contact', 'recommend', 'top',
]);

function buildRelevantContext(queryText: string): string {
  const tokens = Array.from(
    new Set(
      queryText
        .toLowerCase()
        .replace(/[^a-z0-9\s-]/g, ' ')
        .split(/\s+/)
        .filter((t) => t.length >= 2 && !STOP_WORDS.has(t)),
    ),
  );

  const scoredMachines = MACHINES.map((m) => {
    const hay = [
      m.slug,
      m.name,
      m.family,
      m.brand ?? '',
      m.category,
      m.tagline,
      m.tags.join(' '),
      m.specs.map((s) => `${s.label} ${s.value}`).join(' '),
    ]
      .join(' ')
      .toLowerCase();

    let score = m.featured ? 1 : 0;
    for (const tok of tokens) {
      if (m.name.toLowerCase().includes(tok) || m.slug.toLowerCase().includes(tok)) {
        score += 6;
      } else if (
        (m.brand ?? '').toLowerCase().includes(tok) ||
        m.category.toLowerCase().includes(tok)
      ) {
        score += 4;
      } else if (hay.includes(tok)) {
        score += 2;
      }
    }
    return { m, score };
  })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 8);

  const machineBlock = scoredMachines
    .map(({ m }) => {
      const specs = m.specs.map((s) => `${s.label}: ${s.value}`).join('; ');
      return `- ${m.name} -> /machines/${m.slug} [${m.brand ?? 'IMA SpA'} | ${m.category}]: ${m.tagline} | Specs: ${specs}${m.pdfUrl ? ` | PDF: ${m.pdfUrl}` : ''}`;
    })
    .join('\n');

  const scoredTeam = TEAM_MEMBERS.map((t) => {
    const hay = `${t.name} ${t.designation} ${t.department}`.toLowerCase();
    let score = 0;
    for (const tok of tokens) {
      if (t.name.toLowerCase().includes(tok)) score += 6;
      else if (hay.includes(tok)) score += 3;
    }
    return { t, score };
  })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 6);

  const teamFallback =
    scoredTeam.length > 0
      ? scoredTeam.map((x) => x.t)
      : /who|person|team|contact|sales|service|engineer|md|director|phone|call|email|whatsapp/i.test(
            queryText,
          )
        ? TEAM_MEMBERS.slice(0, 6)
        : [];

  const teamBlock = teamFallback
    .map(
      (t) =>
        `- #${t.sNo} ${t.name} — ${t.designation} [${t.department}] | +88${t.phone}${t.email ? ` | ${t.email}` : ''}`,
    )
    .join('\n');

  const parts: string[] = [];
  if (machineBlock) parts.push(`Matching Machines:\n${machineBlock}`);
  if (teamBlock) parts.push(`Matching Team Specialists:\n${teamBlock}`);
  return parts.length > 0 ? `\n\n[RELEVANT CATALOG CONTEXT]\n${parts.join('\n\n')}` : '';
}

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

const SAFE_TEL_REGEX = /^tel:\+?[0-9-]{6,20}$/;
const SAFE_MAILTO_REGEX = /^mailto:[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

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
      MACHINES.find(
        (m) => m.slug.toLowerCase().includes(slug) || m.name.toLowerCase().includes(slug),
      );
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

  // 4. Direct contact protocols (strict allowlist prevents unsafe URL schemes)
  if (
    SAFE_TEL_REGEX.test(rawPath) ||
    SAFE_MAILTO_REGEX.test(rawPath) ||
    rawPath === SITE_INFO.whatsapp ||
    rawPath.startsWith('https://wa.me/8801711588843') ||
    rawPath === 'https://www.imaitaly.biz/en/'
  ) {
    const linkType: ObjectLinkType = raw.type === 'person' ? 'person' : 'contact';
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
    const linkType: ObjectLinkType = raw.type === 'person' ? 'person' : matchedStatic.type;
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
          label: {
            type: Type.STRING,
            description: 'Short display title of the machine, brand, person, PDF, or page.',
          },
          subtitle: {
            type: Type.STRING,
            description:
              'Short context line (e.g. brand & specs, designation & phone, or page summary).',
          },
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

function resolveGeminiApiKey(env: AssistantEnv): string | undefined {
  const raw = env?.GEMINI_API_KEY || env?.API_KEY;
  if (!raw || typeof raw !== 'string') return undefined;
  const trimmed = raw.trim();
  if (!trimmed || trimmed === 'MY_GEMINI_API_KEY') return undefined;
  return trimmed;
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
    // Keep plain-text error messages as-is
  }

  return { status: fallbackStatus, message: rawMessage };
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function withTimeout<T>(promise: Promise<T>, ms: number, label: string): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => {
      reject(Object.assign(new Error(`${label} timed out after ${ms}ms`), { status: 504 }));
    }, ms);
    promise.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (err) => {
        clearTimeout(timer);
        reject(err);
      },
    );
  });
}

async function generateAssistantTurn(
  ai: GoogleGenAI,
  contents: Array<{ role: 'user' | 'model'; parts: Array<{ text: string }> }>,
) {
  const attempts: Array<{
    model: string;
    thinkingLevel: ThinkingLevel;
    timeoutMs: number;
    delayMs: number;
  }> = [
    { model: PRIMARY_MODEL, thinkingLevel: ThinkingLevel.MINIMAL, timeoutMs: 9000, delayMs: 0 },
    { model: PRIMARY_MODEL, thinkingLevel: ThinkingLevel.MINIMAL, timeoutMs: 9000, delayMs: 250 },
    { model: FALLBACK_MODEL, thinkingLevel: ThinkingLevel.LOW, timeoutMs: 12000, delayMs: 0 },
  ];

  let lastError: unknown;
  for (const attempt of attempts) {
    if (attempt.delayMs > 0) {
      await sleep(attempt.delayMs);
    }
    try {
      const response = await withTimeout(
        ai.models.generateContent({
          model: attempt.model,
          contents,
          config: {
            systemInstruction: WEBSITE_SYSTEM_INSTRUCTION,
            thinkingConfig: { thinkingLevel: attempt.thinkingLevel },
            responseMimeType: 'application/json',
            responseSchema: RESPONSE_SCHEMA,
          },
        }),
        attempt.timeoutMs,
        attempt.model,
      );
      return { response, modelUsed: attempt.model };
    } catch (err) {
      lastError = err;
      const { status, message } = extractReadableError(err);
      const isTransient =
        status === 503 ||
        status === 504 ||
        status === 500 ||
        /UNAVAILABLE|high demand|overloaded|temporarily|timed out/i.test(message);
      if (!isTransient) {
        throw err;
      }
    }
  }

  throw lastError;
}

export function getHealthPayload(env: AssistantEnv): Record<string, unknown> {
  return {
    ok: true,
    aiConnected: Boolean(resolveGeminiApiKey(env)),
    model: PRIMARY_MODEL,
    fallbackModel: FALLBACK_MODEL,
    machinesCount: MACHINES.length,
  };
}

export function handleHealthRequest(env: AssistantEnv): Response {
  return jsonResponse(getHealthPayload(env), 200);
}

export async function processAssistantChat(
  rawBody: unknown,
  env: AssistantEnv,
): Promise<AssistantResult> {
  const apiKey = resolveGeminiApiKey(env);
  if (!apiKey) {
    return {
      status: 503,
      body: {
        error:
          'Gemini API key is not configured yet. Please add GEMINI_API_KEY in your Cloudflare secrets (or Settings > Secrets) to enable live AI responses.',
      },
    };
  }

  const body = rawBody as { messages?: unknown } | null;
  if (!body || !Array.isArray(body.messages) || body.messages.length === 0) {
    return {
      status: 400,
      body: { error: 'Request must include a non-empty messages array.' },
    };
  }

  const sanitizedTurns: ChatTurnInput[] = body.messages
    .slice(-MAX_TURNS)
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
      text: m.text.trim().slice(0, MAX_TURN_CHARS),
    }));

  if (sanitizedTurns.length === 0) {
    return {
      status: 400,
      body: { error: 'No valid message content provided.' },
    };
  }

  const recentUserText = sanitizedTurns
    .filter((t) => t.role === 'user')
    .slice(-2)
    .map((t) => t.text)
    .join(' ');
  const retrievedContext = buildRelevantContext(recentUserText);

  const contents = sanitizedTurns.map((turn, idx) => ({
    role: turn.role,
    parts: [
      {
        text:
          idx === sanitizedTurns.length - 1 && turn.role === 'user'
            ? `${turn.text}${retrievedContext}`
            : turn.text,
      },
    ],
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

    const suggestedQuestions = (
      Array.isArray(parsed.suggestedQuestions) ? parsed.suggestedQuestions : []
    )
      .filter((q): q is string => typeof q === 'string' && q.trim().length > 0)
      .slice(0, 3);

    return {
      status: 200,
      body: {
        reply:
          typeof parsed.reply === 'string' && parsed.reply.trim()
            ? parsed.reply.trim()
            : 'Here are the relevant details from IMA Far East Ltd.',
        links: verifiedLinks,
        suggestedQuestions,
        modelUsed,
      },
    };
  } catch (err: unknown) {
    const { status, message } = extractReadableError(err);

    if (
      status === 403 ||
      status === 400 ||
      /API_KEY_INVALID|PERMISSION_DENIED/i.test(message)
    ) {
      return {
        status,
        body: {
          error:
            'Gemini API key authentication failed. Please verify GEMINI_API_KEY in your Cloudflare secrets (or Settings > Secrets).',
        },
      };
    }
    if (status === 429 || /RESOURCE_EXHAUSTED/i.test(message)) {
      return {
        status: 429,
        body: {
          error:
            'AI assistant quota limit reached temporarily. Please try again shortly or use a billing-enabled GEMINI_API_KEY.',
        },
      };
    }

    return {
      status: status >= 400 && status < 600 ? status : 500,
      body: { error: message },
    };
  }
}

export async function handleAssistantChatRequest(
  request: Request,
  env: AssistantEnv,
): Promise<Response> {
  if (request.method !== 'POST') {
    return methodNotAllowed('POST');
  }

  const contentLengthHeader = request.headers.get('content-length');
  if (contentLengthHeader) {
    const declaredLength = Number(contentLengthHeader);
    if (Number.isFinite(declaredLength) && declaredLength > MAX_REQUEST_BYTES) {
      return jsonResponse({ error: 'Request payload is too large.' }, 413);
    }
  }

  const contentType = request.headers.get('content-type') ?? '';
  if (!contentType.toLowerCase().includes('application/json')) {
    return jsonResponse({ error: 'Content-Type must be application/json.' }, 400);
  }

  let rawText: string;
  try {
    rawText = await request.text();
  } catch {
    return jsonResponse({ error: 'Unable to read request body.' }, 400);
  }

  if (rawText.length > MAX_REQUEST_BYTES) {
    return jsonResponse({ error: 'Request payload is too large.' }, 413);
  }

  let rawBody: unknown;
  try {
    rawBody = JSON.parse(rawText);
  } catch {
    return jsonResponse({ error: 'Invalid JSON request body.' }, 400);
  }

  const result = await processAssistantChat(rawBody, env);
  return jsonResponse(result.body, result.status);
}
