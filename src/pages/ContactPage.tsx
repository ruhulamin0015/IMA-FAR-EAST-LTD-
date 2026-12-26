import React, { useState } from 'react';
import { ClipboardList, Minus, Plus, Search, Trash2 } from 'lucide-react';
import { MACHINES, SITE_INFO, getMachineBySlug } from '../data/machines';
import { useCustomerWorkspace } from '../context/CustomerWorkspaceContext';
import { PageHero } from '../components/site/PageHero';
import { Button } from '../components/ui/button';
import contactAuditHeroImg from '../assets/images/contact_cutting_room_audit_1795631986562.jpg';

const SECTORS = [
  'Knitwear / T-Shirts / Polos',
  'Denim Jeans & Bottoms',
  'Woven Shirts & Blouses',
  'Activewear & Lycra / Lingerie',
  'Home Textiles & Towels',
];

const SELECT_CLASSES =
  'flex h-12 w-full rounded-lg border border-input bg-background px-3 text-base focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring';

const INPUT_CLASSES =
  'flex h-12 w-full rounded-md border border-input bg-transparent px-3 py-1 text-base shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 md:text-sm';

const TEXTAREA_CLASSES =
  'flex min-h-[60px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-base shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 md:text-sm';

export function ContactPage() {
  const [submitted, setSubmitted] = useState(false);
  const [whatsappUrl, setWhatsappUrl] = useState(SITE_INFO.whatsapp);
  const [submittedSummary, setSubmittedSummary] = useState<string>('');
  const { rfqItems, rfqTotalUnits, setRfqQty, removeFromRfq, clearRfq, setFinderOpen } =
    useCustomerWorkspace();

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const shortlistLines = rfqItems
      .map((item, idx) => {
        const machine = getMachineBySlug(item.slug);
        return machine
          ? `${idx + 1}. ${machine.name} (${machine.brand ?? 'IMA SpA'}) — Qty: ${item.qty}`
          : null;
      })
      .filter((line): line is string => Boolean(line));

    const lines = [
      'Factory Audit & Machinery Line Request',
      `Factory: ${formData.get('factory')}`,
      `Contact: ${formData.get('name')}`,
      `Phone: ${formData.get('phone')}`,
      `Sector: ${formData.get('sector')}`,
      `Primary Machine Interest: ${formData.get('machine')}`,
    ];

    if (shortlistLines.length > 0) {
      lines.push('', `Attached Machinery Shortlist (${rfqTotalUnits} total units):`, ...shortlistLines);
    }

    const bottleneck = String(formData.get('message') ?? '').trim();
    if (bottleneck) {
      lines.push('', `Bottleneck / Objective: ${bottleneck}`);
    }

    const text = lines.join('\n');
    setSubmittedSummary(text);
    setWhatsappUrl(`${SITE_INFO.whatsapp}?text=${encodeURIComponent(text)}`);
    setSubmitted(true);
  }

  return (
    <>
      <PageHero
        eyebrow="Zero obligation consultation"
        title="Tell us your bottleneck. We'll bring the machine."
        intro="Schedule a comprehensive on-site cutting room audit by our senior technical engineers."
        backdrop={contactAuditHeroImg}
        backdropAlt="Italian automated CNC cutting and spreading bay engineered for on-site factory audits"
      />

      <section className="site-container grid gap-16 py-24 lg:grid-cols-[1.45fr_1fr]">
        {submitted ? (
          <div className="rounded-2xl bg-muted p-8 sm:p-10">
            <p className="eyebrow text-signal">Request ready</p>
            <h2 className="display-md mt-4">Thank you.</h2>
            <p className="mt-4 text-lg text-muted-foreground">
              Your audit request is ready. Our Dhaka engineering desk will contact you within one
              business day, or you can dispatch the complete brief directly via WhatsApp.
            </p>
            {submittedSummary && (
              <pre className="mt-6 max-h-60 overflow-y-auto whitespace-pre-wrap rounded-xl border border-border bg-background p-4 font-mono text-xs text-foreground">
                {submittedSummary}
              </pre>
            )}
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild variant="signal" size="xl">
                <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">
                  Send via WhatsApp
                </a>
              </Button>
              <Button variant="ink" size="xl" onClick={() => setSubmitted(false)}>
                Edit request
              </Button>
              {rfqItems.length > 0 && (
                <Button
                  type="button"
                  variant="outline"
                  size="xl"
                  onClick={() => clearRfq()}
                >
                  Clear attached shortlist
                </Button>
              )}
            </div>
          </div>
        ) : (
          <div className="space-y-8">
            {/* Attached Machinery Line Schedule */}
            <div className="rounded-2xl border border-border bg-muted/60 p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <ClipboardList className="size-5 text-signal" />
                  <div>
                    <h2 className="font-display text-base sm:text-lg font-semibold text-foreground">
                      Attached Machinery Line Shortlist
                    </h2>
                    <p className="text-xs text-muted-foreground">
                      {rfqItems.length > 0
                        ? `${rfqItems.length} models (${rfqTotalUnits} units) will attach automatically to your inquiry.`
                        : 'Optional: attach machines from the catalog or Factory Configurator for a faster quotation.'}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setFinderOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-semibold text-foreground hover:bg-accent cursor-pointer"
                >
                  <Search className="size-3.5" /> Add machine
                </button>
              </div>

              {rfqItems.length > 0 && (
                <div className="mt-4 space-y-2.5">
                  {rfqItems.map((entry) => {
                    const m = getMachineBySlug(entry.slug);
                    if (!m) return null;
                    return (
                      <div
                        key={entry.slug}
                        className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-background p-3"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <img
                            src={m.image}
                            alt={m.name}
                            referrerPolicy="no-referrer"
                            className="size-11 shrink-0 rounded-lg bg-muted object-contain p-1"
                          />
                          <div className="min-w-0">
                            <p className="text-[11px] font-medium text-muted-foreground">
                              {m.brand ?? 'IMA SpA'} · {m.category}
                            </p>
                            <p className="truncate font-display text-sm font-semibold text-foreground">
                              {m.name}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <div className="inline-flex items-center rounded-lg border border-border">
                            <button
                              type="button"
                              onClick={() => setRfqQty(entry.slug, entry.qty - 1)}
                              className="px-2 py-1 text-foreground hover:bg-muted cursor-pointer"
                              aria-label="Decrease quantity"
                            >
                              <Minus className="size-3" />
                            </button>
                            <span className="min-w-[26px] text-center font-mono text-xs font-bold tabular-nums">
                              {entry.qty}
                            </span>
                            <button
                              type="button"
                              onClick={() => setRfqQty(entry.slug, entry.qty + 1)}
                              className="px-2 py-1 text-foreground hover:bg-muted cursor-pointer"
                              aria-label="Increase quantity"
                            >
                              <Plus className="size-3" />
                            </button>
                          </div>
                          <button
                            type="button"
                            onClick={() => removeFromRfq(entry.slug)}
                            className="inline-flex size-8 items-center justify-center rounded-lg border border-border text-muted-foreground hover:text-destructive cursor-pointer"
                            aria-label={`Remove ${m.name}`}
                          >
                            <Trash2 className="size-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <form onSubmit={handleSubmit} className="grid gap-6 sm:grid-cols-2">
              <div className="space-y-2 sm:col-span-2">
                <label htmlFor="factory" className="text-sm font-medium leading-none">
                  Factory / company name *
                </label>
                <input
                  id="factory"
                  name="factory"
                  required
                  maxLength={120}
                  className={INPUT_CLASSES}
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="name" className="text-sm font-medium leading-none">
                  Contact person & title *
                </label>
                <input id="name" name="name" required maxLength={120} className={INPUT_CLASSES} />
              </div>

              <div className="space-y-2">
                <label htmlFor="phone" className="text-sm font-medium leading-none">
                  Phone / WhatsApp *
                </label>
                <input
                  id="phone"
                  name="phone"
                  type="tel"
                  required
                  maxLength={30}
                  className={INPUT_CLASSES}
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="sector" className="text-sm font-medium leading-none">
                  Product / fabric sector
                </label>
                <select
                  id="sector"
                  name="sector"
                  className={SELECT_CLASSES}
                  defaultValue={SECTORS[0]}
                >
                  {SECTORS.map((sector) => (
                    <option key={sector} value={sector}>
                      {sector}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <label htmlFor="machine" className="text-sm font-medium leading-none">
                  Machine of interest
                </label>
                <select
                  id="machine"
                  name="machine"
                  className={SELECT_CLASSES}
                  defaultValue={
                    rfqItems[0]
                      ? (getMachineBySlug(rfqItems[0].slug)?.name ?? 'Not sure yet')
                      : 'Not sure yet'
                  }
                >
                  <option value="Not sure yet">Not sure yet</option>
                  {MACHINES.map((m) => (
                    <option key={m.slug} value={m.name}>
                      {m.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2 sm:col-span-2">
                <label htmlFor="message" className="text-sm font-medium leading-none">
                  Primary bottleneck / objective
                </label>
                <textarea
                  id="message"
                  name="message"
                  rows={5}
                  maxLength={1000}
                  className={TEXTAREA_CLASSES}
                />
              </div>

              <div className="sm:col-span-2">
                <Button type="submit" variant="ink" size="xl">
                  Confirm audit request
                </Button>
              </div>
            </form>
          </div>
        )}

        <aside className="space-y-10">
          <div>
            <p className="eyebrow text-muted-foreground">24/7 Hotline</p>
            <a href={SITE_INFO.phoneHref} className="display-md mt-3 block hover:underline">
              {SITE_INFO.phone}
            </a>
          </div>
          <div>
            <p className="eyebrow text-muted-foreground">Email</p>
            <a href={`mailto:${SITE_INFO.email}`} className="mt-3 block text-xl hover:underline">
              {SITE_INFO.email}
            </a>
          </div>
          <div>
            <p className="eyebrow text-muted-foreground">Dhaka headquarters</p>
            <p className="mt-3 text-xl">{SITE_INFO.address}</p>
          </div>
        </aside>
      </section>
    </>
  );
}

