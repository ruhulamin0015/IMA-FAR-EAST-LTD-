import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { MACHINES, Machine, SITE_INFO, getMachineBySlug } from '../data/machines';

export interface RfqLineItem {
  slug: string;
  qty: number;
}

interface CustomerWorkspaceContextValue {
  compareSlugs: string[];
  compareMachines: Machine[];
  toggleCompare: (slug: string) => void;
  removeCompare: (slug: string) => void;
  clearCompare: () => void;
  isInCompare: (slug: string) => boolean;

  rfqItems: RfqLineItem[];
  rfqTotalUnits: number;
  addToRfq: (slug: string, qty?: number, openDrawer?: boolean) => void;
  addManyToRfq: (items: RfqLineItem[], openDrawer?: boolean) => void;
  setRfqQty: (slug: string, qty: number) => void;
  removeFromRfq: (slug: string) => void;
  clearRfq: () => void;
  isInRfq: (slug: string) => boolean;

  isFinderOpen: boolean;
  setFinderOpen: (open: boolean) => void;
  isCompareOpen: boolean;
  setCompareOpen: (open: boolean) => void;
  isRfqOpen: boolean;
  setRfqOpen: (open: boolean) => void;

  buildWhatsAppRfqUrl: (customNotes?: string) => string;
}

const STORAGE_COMPARE_KEY = 'ifel_compare_slugs_v1';
const STORAGE_RFQ_KEY = 'ifel_rfq_items_v1';

const CustomerWorkspaceContext = createContext<CustomerWorkspaceContextValue | null>(null);

export function CustomerWorkspaceProvider({ children }: { children: React.ReactNode }) {
  const [compareSlugs, setCompareSlugs] = useState<string[]>(() => {
    if (typeof window === 'undefined') return [];
    try {
      const raw = window.localStorage.getItem(STORAGE_COMPARE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed
        .filter((s): s is string => typeof s === 'string' && Boolean(getMachineBySlug(s)))
        .slice(0, 3);
    } catch {
      return [];
    }
  });

  const [rfqItems, setRfqItems] = useState<RfqLineItem[]>(() => {
    if (typeof window === 'undefined') return [];
    try {
      const raw = window.localStorage.getItem(STORAGE_RFQ_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed.filter(
        (item): item is RfqLineItem =>
          item &&
          typeof item.slug === 'string' &&
          typeof item.qty === 'number' &&
          item.qty > 0 &&
          Boolean(getMachineBySlug(item.slug)),
      );
    } catch {
      return [];
    }
  });

  const [isFinderOpen, setFinderOpen] = useState(false);
  const [isCompareOpen, setCompareOpen] = useState(false);
  const [isRfqOpen, setRfqOpen] = useState(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_COMPARE_KEY, JSON.stringify(compareSlugs));
    } catch {
      // Ignore storage quota issues cleanly
    }
  }, [compareSlugs]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_RFQ_KEY, JSON.stringify(rfqItems));
    } catch {
      // Ignore storage quota issues cleanly
    }
  }, [rfqItems]);

  // Global keyboard shortcut: Cmd+K or Ctrl+K opens Quick Machine Finder
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setFinderOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setFinderOpen(false);
        setCompareOpen(false);
        setRfqOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const compareMachines = useMemo(
    () =>
      compareSlugs
        .map((slug) => getMachineBySlug(slug))
        .filter((m): m is Machine => Boolean(m)),
    [compareSlugs],
  );

  const toggleCompare = useCallback((slug: string) => {
    if (!getMachineBySlug(slug)) return;
    setCompareSlugs((prev) => {
      if (prev.includes(slug)) {
        return prev.filter((s) => s !== slug);
      }
      if (prev.length >= 3) {
        return [...prev.slice(1), slug];
      }
      return [...prev, slug];
    });
  }, []);

  const removeCompare = useCallback((slug: string) => {
    setCompareSlugs((prev) => prev.filter((s) => s !== slug));
  }, []);

  const clearCompare = useCallback(() => {
    setCompareSlugs([]);
    setCompareOpen(false);
  }, []);

  const isInCompare = useCallback(
    (slug: string) => compareSlugs.includes(slug),
    [compareSlugs],
  );

  const addToRfq = useCallback((slug: string, qty = 1, openDrawer = false) => {
    if (!getMachineBySlug(slug)) return;
    setRfqItems((prev) => {
      const existing = prev.find((item) => item.slug === slug);
      if (existing) {
        return prev.map((item) =>
          item.slug === slug ? { ...item, qty: Math.min(99, item.qty + qty) } : item,
        );
      }
      return [...prev, { slug, qty: Math.max(1, qty) }];
    });
    if (openDrawer) {
      setRfqOpen(true);
    }
  }, []);

  const addManyToRfq = useCallback((items: RfqLineItem[], openDrawer = true) => {
    setRfqItems((prev) => {
      const next = [...prev];
      for (const entry of items) {
        if (!getMachineBySlug(entry.slug)) continue;
        const idx = next.findIndex((i) => i.slug === entry.slug);
        if (idx >= 0) {
          next[idx] = { ...next[idx], qty: Math.min(99, next[idx].qty + entry.qty) };
        } else {
          next.push({ slug: entry.slug, qty: Math.max(1, entry.qty) });
        }
      }
      return next;
    });
    if (openDrawer) {
      setRfqOpen(true);
    }
  }, []);

  const setRfqQty = useCallback((slug: string, qty: number) => {
    if (qty <= 0) {
      setRfqItems((prev) => prev.filter((i) => i.slug !== slug));
      return;
    }
    setRfqItems((prev) =>
      prev.map((i) => (i.slug === slug ? { ...i, qty: Math.min(99, qty) } : i)),
    );
  }, []);

  const removeFromRfq = useCallback((slug: string) => {
    setRfqItems((prev) => prev.filter((i) => i.slug !== slug));
  }, []);

  const clearRfq = useCallback(() => {
    setRfqItems([]);
  }, []);

  const isInRfq = useCallback(
    (slug: string) => rfqItems.some((item) => item.slug === slug),
    [rfqItems],
  );

  const rfqTotalUnits = useMemo(
    () => rfqItems.reduce((sum, item) => sum + item.qty, 0),
    [rfqItems],
  );

  const buildWhatsAppRfqUrl = useCallback(
    (customNotes?: string) => {
      const lines: string[] = [
        'Hello IMA Far East Ltd. Engineering Team,',
        'Please share a technical quotation & floor layout recommendation for:',
        '',
      ];
      if (rfqItems.length > 0) {
        rfqItems.forEach((item, idx) => {
          const m = MACHINES.find((mac) => mac.slug === item.slug);
          if (m) {
            lines.push(
              `${idx + 1}. ${m.name} (${m.brand ?? 'IMA SpA'}) — Qty: ${item.qty} unit${item.qty > 1 ? 's' : ''}`,
            );
          }
        });
      } else {
        lines.push('- Factory Line Consultation & Machine Audit');
      }
      if (customNotes && customNotes.trim()) {
        lines.push('', `Factory Details: ${customNotes.trim()}`);
      }
      return `${SITE_INFO.whatsapp}?text=${encodeURIComponent(lines.join('\n'))}`;
    },
    [rfqItems],
  );

  return (
    <CustomerWorkspaceContext.Provider
      value={{
        compareSlugs,
        compareMachines,
        toggleCompare,
        removeCompare,
        clearCompare,
        isInCompare,
        rfqItems,
        rfqTotalUnits,
        addToRfq,
        addManyToRfq,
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
      }}
    >
      {children}
    </CustomerWorkspaceContext.Provider>
  );
}

export function useCustomerWorkspace() {
  const ctx = useContext(CustomerWorkspaceContext);
  if (!ctx) {
    throw new Error('useCustomerWorkspace must be used inside CustomerWorkspaceProvider');
  }
  return ctx;
}
