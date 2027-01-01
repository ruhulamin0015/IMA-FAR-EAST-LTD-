import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Cpu,
  FileText,
  Globe,
  Layers,
  Maximize2,
  Minimize2,
  Phone,
  RotateCcw,
  Send,
  Sparkles,
  UserCheck,
  X,
} from 'lucide-react';
import { useRouter } from '../../router';

const BOT_AVATAR_URL = '/assets/aistudio/bot-3d-transparent.png';

type ObjectLinkType = 'machine' | 'brand' | 'person' | 'page' | 'pdf' | 'contact';

export interface BotObjectLink {
  label: string;
  subtitle: string;
  path: string;
  type: ObjectLinkType;
  image?: string;
}

interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  links?: BotObjectLink[];
  suggestedQuestions?: string[];
  error?: boolean;
  retryPrompt?: string;
}

const STARTER_QUESTIONS = [
  'Who is the MD & key person to contact?',
  'Recommend machines for an automated cutting room',
  'Tell me about ROTONDI, Framis & NEXIA brands',
  'Drop links to top flagship machines & PDFs',
];

const INITIAL_WELCOME: ChatMessage = {
  id: 'welcome',
  role: 'model',
  text:
    'Welcome to **IMA Far East Ltd. (IFEL)**. Ask me anything about our 75 Italian & European machines, 5 principal brands, Managing Director & 26-member specialist team, PDF catalogs, or 24/7 Dhaka support—and I will drop direct links right here.',
  links: [
    {
      label: 'Explore All 75 Machines',
      subtitle: 'Complete machinery catalog & side-by-side matrix',
      path: '/machines',
      type: 'page',
    },
    {
      label: 'Leadership & 26-Member Team',
      subtitle: 'MD M. Borhan Uddin Ahmed & direct engineering desk',
      path: '/company',
      type: 'person',
    },
  ],
  suggestedQuestions: STARTER_QUESTIONS,
};

function renderFormattedText(text: string): React.ReactNode {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={idx} className="font-semibold text-white">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <span key={idx}>{part}</span>;
  });
}

function getLinkBadgeMeta(type: ObjectLinkType): {
  label: string;
  Icon: React.ComponentType<{ className?: string }>;
  accentClass: string;
} {
  switch (type) {
    case 'machine':
      return { label: 'Machine', Icon: Cpu, accentClass: 'text-cyan-300' };
    case 'brand':
      return { label: 'Brand House', Icon: Layers, accentClass: 'text-emerald-300' };
    case 'person':
      return { label: 'Key Contact', Icon: UserCheck, accentClass: 'text-amber-300' };
    case 'pdf':
      return { label: 'PDF Brochure', Icon: FileText, accentClass: 'text-rose-300' };
    case 'contact':
      return { label: 'Direct Desk', Icon: Phone, accentClass: 'text-cyan-300' };
    default:
      return { label: 'Website Page', Icon: Globe, accentClass: 'text-white/75' };
  }
}

export function IfelAssistantBot() {
  const { navigate } = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([INITIAL_WELCOME]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [aiConnected, setAiConnected] = useState<boolean | null>(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    let active = true;
    fetch('/api/health', { cache: 'no-store' })
      .then((r) => {
        const isJson = r.headers.get('content-type')?.toLowerCase().includes('application/json');
        return r.ok && isJson ? r.json() : null;
      })
      .then((data: { aiConnected?: boolean } | null) => {
        if (active) {
          setAiConnected(typeof data?.aiConnected === 'boolean' ? data.aiConnected : false);
        }
      })
      .catch(() => {
        if (active) setAiConnected(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (isOpen) {
      window.setTimeout(() => inputRef.current?.focus(), 60);
    }
  }, [isOpen]);

  useEffect(() => {
    const el = scrollRef.current;
    if (el) {
      el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
    }
  }, [messages, isLoading, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsExpanded(false);
        setIsOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen]);

  const sendMessage = async (rawPrompt?: string, options?: { isRetry?: boolean }) => {
    const text = (rawPrompt ?? input).trim();
    if (!text || isLoading) return;

    let nextHistory = messages;
    if (options?.isRetry) {
      nextHistory = messages.filter((m) => !m.error);
      setMessages(nextHistory);
    } else {
      const userMsg: ChatMessage = {
        id: `user-${Date.now()}`,
        role: 'user',
        text,
      };
      nextHistory = [...messages, userMsg];
      setMessages(nextHistory);
      setInput('');
    }
    setIsLoading(true);

    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 28000);

    try {
      const apiMessages = nextHistory
        .filter((m) => m.id !== 'welcome' && !m.error)
        .slice(-12)
        .map((m) => ({ role: m.role, text: m.text }));

      const res = await fetch('/api/assistant/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: apiMessages }),
        signal: controller.signal,
      });

      const rawBody = await res.text();
      const isJson = res.headers.get('content-type')?.toLowerCase().includes('application/json');
      let data: {
        reply?: string;
        links?: BotObjectLink[];
        suggestedQuestions?: string[];
        error?: string;
      } = {};
      if (isJson) {
        try {
          data = JSON.parse(rawBody);
        } catch {
          data = { error: `Unexpected assistant response (${res.status}).` };
        }
      } else {
        data = {
          error:
            'The AI service endpoint is not reachable on this host yet. Ensure GEMINI_API_KEY and the /api/assistant/chat route are deployed.',
        };
      }

      if (!res.ok || !isJson) {
        throw new Error(data.error || `Request failed (${res.status})`);
      }

      setAiConnected(true);
      const botMsg: ChatMessage = {
        id: `bot-${Date.now()}`,
        role: 'model',
        text: data.reply || 'Here are the matching details from our catalog.',
        links: Array.isArray(data.links) ? data.links : [],
        suggestedQuestions: Array.isArray(data.suggestedQuestions) ? data.suggestedQuestions : [],
      };

      setMessages((prev) => [...prev, botMsg]);
    } catch (err: unknown) {
      const isAbort = err instanceof DOMException && err.name === 'AbortError';
      const errText = isAbort
        ? 'The AI response took longer than expected. Please tap Retry to try again.'
        : err instanceof Error
          ? err.message
          : 'Unable to connect to the assistant right now. Please try again.';
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: 'model',
          text: errText,
          error: true,
          retryPrompt: text,
          links: [
            {
              label: 'Contact Dhaka Engineering Desk',
              subtitle: '+88 01711 58 88 43 · Direct Hotline',
              path: '/contact',
              type: 'contact',
            },
          ],
        },
      ]);
    } finally {
      window.clearTimeout(timeoutId);
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setMessages([INITIAL_WELCOME]);
    setInput('');
  };

  const handleInternalNavigate = (targetPath: string) => {
    if (window.innerWidth < 640 || isExpanded) {
      setIsExpanded(false);
      setIsOpen(false);
    }
    navigate(targetPath);
  };

  const handleRobotPointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rx: Math.round(-ny * 18),
      ry: Math.round(nx * 22),
    });
  };

  const handleRobotPointerLeave = () => {
    setTilt({ rx: 0, ry: 0 });
  };

  const renderObjectLinkCard = (link: BotObjectLink) => {
    const isInternal = link.path.startsWith('/') && !link.path.toLowerCase().endsWith('.pdf');
    const isExternalWeb = link.path.startsWith('http') || link.path.toLowerCase().endsWith('.pdf');
    const badge = getLinkBadgeMeta(link.type);
    const Icon = badge.Icon;

    const cardInner = (
      <>
        <div
          className={`flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-lg border ${
            link.image && (link.type === 'machine' || link.type === 'brand')
              ? 'border-black/10 bg-[#f4f5f7] p-1'
              : 'border-white/15 bg-white/[0.06]'
          }`}
        >
          {link.image ? (
            <img
              src={link.image}
              alt={link.label}
              referrerPolicy="no-referrer"
              className={`h-full w-full ${
                link.type === 'person' ? 'object-cover object-top' : 'object-contain'
              }`}
            />
          ) : (
            <Icon className={`size-4 ${badge.accentClass}`} />
          )}
        </div>

        <div className="min-w-0 flex-1 text-left">
          <p className={`text-[10px] font-semibold uppercase tracking-[0.14em] ${badge.accentClass}`}>
            {badge.label}
          </p>
          <p className="truncate font-display text-xs sm:text-[13px] font-semibold text-white group-hover:text-cyan-200 transition-colors">
            {link.label}
          </p>
          <p className="truncate text-[11px] text-white/55">{link.subtitle}</p>
        </div>

        <span className="inline-flex size-7 shrink-0 items-center justify-center rounded-md border border-white/10 bg-white/[0.04] text-white/75 group-hover:border-cyan-400/50 group-hover:bg-cyan-400/15 group-hover:text-white transition-colors">
          {isExternalWeb ? (
            <ArrowUpRight className="size-3.5" />
          ) : (
            <ArrowRight className="size-3.5" />
          )}
        </span>
      </>
    );

    const baseClasses =
      'group flex w-full items-center gap-2.5 rounded-xl border border-white/12 bg-[#0b0d12] p-2 transition-all hover:border-cyan-400/45 hover:bg-[#111520]';

    if (isInternal) {
      return (
        <button
          key={`${link.path}-${link.label}`}
          type="button"
          onClick={() => handleInternalNavigate(link.path)}
          className={`${baseClasses} cursor-pointer`}
        >
          {cardInner}
        </button>
      );
    }

    return (
      <a
        key={`${link.path}-${link.label}`}
        href={link.path}
        target={isExternalWeb ? '_blank' : undefined}
        rel={isExternalWeb ? 'noopener noreferrer' : undefined}
        className={baseClasses}
      >
        {cardInner}
      </a>
    );
  };

  return (
    <>
      {/* =====================================================================
          1. FLOATING 3D BACKGROUND-FREE ASSISTANT BOT (BOTTOM-RIGHT CORNER)
         ===================================================================== */}
      <div className="fixed bottom-3 right-3 sm:bottom-5 sm:right-5 z-[85] flex flex-col items-end">
        <button
          type="button"
          onClick={() => setIsOpen((v) => !v)}
          onPointerMove={handleRobotPointerMove}
          onPointerLeave={handleRobotPointerLeave}
          aria-label={isOpen ? 'Close IFEL AI Assistant' : 'Open IFEL AI Assistant — ask me anything'}
          aria-expanded={isOpen}
          className="group relative flex flex-col items-center focus:outline-none cursor-pointer"
        >
          {/* Ambient 3D Cyan Halo Behind Transparent Robot */}
          <span
            aria-hidden={true}
            className="pointer-events-none absolute top-1.5 left-1/2 -translate-x-1/2 size-12 sm:size-15 lg:size-17 rounded-full bg-cyan-400/25 blur-xl transition-opacity duration-300 group-hover:bg-cyan-400/40"
          />

          {/* 3D Perspective Stage Sized Proportionally for Phone, Tablet & PC */}
          <span
            className="relative flex h-14 w-12 sm:h-[72px] sm:w-[60px] lg:h-20 lg:w-16 items-center justify-center transition-transform duration-200 ease-out"
            style={{
              perspective: '800px',
              transform: `perspective(800px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) translateZ(8px)`,
            }}
          >
            <img
              src={BOT_AVATAR_URL}
              alt="IFEL 3D AI Assistant"
              className="h-full w-full object-contain animate-float-machine drop-shadow-[0_12px_18px_rgba(0,0,0,0.75)] drop-shadow-[0_0_12px_rgba(56,189,248,0.3)] transition-transform duration-300 group-hover:scale-105"
            />
          </span>

          {/* Ground Contact Ellipse Shadow */}
          <span
            aria-hidden={true}
            className="pointer-events-none -mt-1 h-1.5 w-8 sm:w-10 lg:w-12 rounded-full bg-black/55 blur-[2.5px] transition-transform duration-300 group-hover:scale-90"
          />

          {/* Compact Two-Line Obsidian Pill with "ask me anything" */}
          <span className="mt-1 flex flex-col items-center rounded-2xl border border-white/20 bg-[#0b0d13]/95 px-3 py-1.5 text-center shadow-[0_10px_24px_rgba(0,0,0,0.6)] backdrop-blur-xl transition-colors group-hover:border-cyan-400/60">
            <span className="inline-flex items-center gap-1.5 text-[10px] sm:text-[11px] font-bold tracking-wide text-white leading-none">
              <span className="relative flex size-1.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-cyan-400 opacity-75" />
                <span className="relative inline-flex size-1.5 rounded-full bg-cyan-300" />
              </span>
              <span>{isOpen ? 'Close AI' : 'IFEL AI'}</span>
              {!isOpen && <Sparkles className="size-2.5 text-cyan-300" />}
            </span>
            <span className="mt-0.5 text-[9px] sm:text-[10px] font-medium tracking-tight text-cyan-200/85 leading-none lowercase">
              {isOpen ? 'tap to minimize' : 'ask me anything'}
            </span>
          </span>
        </button>
      </div>

      {/* =====================================================================
          2. ASSISTANT CHAT DRAWER / MODAL OVERLAY
         ===================================================================== */}
      {isOpen && (
        <section
          role="dialog"
          aria-modal="false"
          aria-label="IFEL AI Website Assistant"
          className={`fixed z-[95] flex flex-col overflow-hidden border border-white/15 bg-[#0e1017] text-white shadow-[0_32px_90px_rgba(0,0,0,0.88)] backdrop-blur-2xl animate-fade-in transition-all duration-200 ${
            isExpanded
              ? 'inset-2 sm:inset-6 rounded-2xl'
              : 'inset-x-2.5 bottom-28 top-16 sm:inset-auto sm:bottom-34 sm:right-5 sm:h-[580px] sm:max-h-[calc(100dvh-10rem)] sm:w-[430px] rounded-2xl'
          }`}
        >
          {/* Top Italian Flag Signature Hairline */}
          <div className="h-[2px] w-full shrink-0 bg-gradient-to-r from-[#009246] via-white to-[#CE2B37]" />

          {/* Header Bar */}
          <header className="flex shrink-0 items-center justify-between gap-3 border-b border-white/10 bg-[#0a0b10] px-4 py-3">
            <div className="flex min-w-0 items-center gap-3">
              <div className="relative flex size-11 shrink-0 items-center justify-center">
                <span className="absolute inset-1 rounded-full bg-cyan-400/20 blur-md" />
                <img
                  src={BOT_AVATAR_URL}
                  alt="IFEL 3D Assistant"
                  className="relative h-11 w-auto object-contain drop-shadow-[0_6px_12px_rgba(56,189,248,0.35)]"
                />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span
                    className={`size-1.5 rounded-full ${
                      aiConnected === false ? 'bg-amber-400' : 'bg-emerald-400'
                    }`}
                  />
                  <p className="truncate font-display text-sm font-semibold tracking-tight text-white">
                    IFEL 3D Smart Assistant
                  </p>
                </div>
                <p className="truncate text-[11px] text-white/60">
                  {aiConnected === false
                    ? 'Connecting Gemini AI · 75 Machines & Team'
                    : 'Gemini AI Live · 75 Machines · 5 Brands'}
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1">
              <button
                type="button"
                onClick={handleReset}
                title="Start new conversation"
                aria-label="Reset conversation"
                className="inline-flex size-8 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-white/75 hover:bg-white/15 hover:text-white cursor-pointer"
              >
                <RotateCcw className="size-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setIsExpanded((v) => !v)}
                title={isExpanded ? 'Compact view' : 'Expand fullscreen'}
                aria-label={isExpanded ? 'Restore assistant size' : 'Expand assistant fullscreen'}
                className="hidden sm:inline-flex size-8 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-white/75 hover:bg-white/15 hover:text-white cursor-pointer"
              >
                {isExpanded ? <Minimize2 className="size-3.5" /> : <Maximize2 className="size-3.5" />}
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsExpanded(false);
                  setIsOpen(false);
                }}
                aria-label="Close assistant"
                className="inline-flex size-8 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-white/75 hover:bg-white/15 hover:text-white cursor-pointer"
              >
                <X className="size-4" />
              </button>
            </div>
          </header>

          {/* Scrollable Messages Feed */}
          <div
            ref={scrollRef}
            className="flex-1 overflow-y-auto px-3.5 py-4 sm:px-4 space-y-4 bg-[#101219]"
          >
            {messages.map((msg, idx) => {
              const isUser = msg.role === 'user';
              const isLatest = idx === messages.length - 1;
              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-[90%] rounded-2xl px-3.5 py-2.5 text-[13px] leading-relaxed ${
                      isUser
                        ? 'bg-[#CE2B37] text-white rounded-br-sm shadow-md'
                        : msg.error
                          ? 'border border-rose-500/40 bg-rose-950/35 text-rose-100 rounded-bl-sm'
                          : 'border border-white/10 bg-[#171a24] text-white/85 rounded-bl-sm'
                    }`}
                  >
                    <p className="whitespace-pre-line">{renderFormattedText(msg.text)}</p>
                    {msg.error && msg.retryPrompt && !isLoading && (
                      <button
                        type="button"
                        onClick={() => void sendMessage(msg.retryPrompt, { isRetry: true })}
                        className="mt-2 inline-flex items-center gap-1.5 rounded-lg border border-rose-400/50 bg-rose-500/20 px-2.5 py-1 text-[11px] font-semibold text-white transition-colors hover:bg-rose-500/35 cursor-pointer"
                      >
                        <RotateCcw className="size-3" />
                        <span>Retry</span>
                      </button>
                    )}
                  </div>

                  {/* Dropped Clickable Object Links */}
                  {!isUser && msg.links && msg.links.length > 0 && (
                    <div className="mt-2.5 w-full max-w-[94%] space-y-1.5">
                      {msg.links.map((link) => renderObjectLinkCard(link))}
                    </div>
                  )}

                  {/* Quick Suggested Question Chips on Latest Assistant Reply */}
                  {!isUser &&
                    isLatest &&
                    msg.suggestedQuestions &&
                    msg.suggestedQuestions.length > 0 &&
                    !isLoading && (
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {msg.suggestedQuestions.map((q) => (
                          <button
                            key={q}
                            type="button"
                            onClick={() => void sendMessage(q)}
                            className="rounded-lg border border-white/12 bg-white/[0.04] px-2.5 py-1.5 text-left text-[11px] font-medium text-white/80 transition-colors hover:border-cyan-400/50 hover:bg-cyan-400/10 hover:text-white cursor-pointer"
                          >
                            {q}
                          </button>
                        ))}
                      </div>
                    )}
                </div>
              );
            })}

            {isLoading && (
              <div className="flex items-start">
                <div className="inline-flex items-center gap-2 rounded-2xl rounded-bl-sm border border-white/10 bg-[#171a24] px-3.5 py-2.5 text-xs text-white/70">
                  <span className="flex items-center gap-1">
                    <span className="size-1.5 animate-bounce rounded-full bg-cyan-400 [animation-delay:-0.2s]" />
                    <span className="size-1.5 animate-bounce rounded-full bg-cyan-400 [animation-delay:-0.1s]" />
                    <span className="size-1.5 animate-bounce rounded-full bg-cyan-400" />
                  </span>
                  <span>Searching IFEL catalog &amp; specs...</span>
                </div>
              </div>
            )}
          </div>

          {/* Input Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void sendMessage();
            }}
            className="flex shrink-0 items-center gap-2 border-t border-white/10 bg-[#0a0b10] p-3"
          >
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about any machine, brand, MD/engineer, or PDF..."
              maxLength={600}
              disabled={isLoading}
              className="h-10 min-w-0 flex-1 rounded-xl border border-white/15 bg-white/[0.05] px-3.5 text-xs sm:text-sm text-white placeholder:text-white/45 focus:border-cyan-400/60 focus:outline-none disabled:opacity-60"
            />
            <button
              type="submit"
              disabled={!input.trim() || isLoading}
              aria-label="Send message"
              className="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-xl bg-white px-3.5 text-xs font-bold text-black transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
            >
              <Send className="size-3.5" />
              <span className="hidden sm:inline">Ask</span>
            </button>
          </form>
        </section>
      )}
    </>
  );
}
