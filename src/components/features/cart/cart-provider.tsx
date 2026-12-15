"use client";

import dynamic from "next/dynamic";
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

import type { CartLine, OrderDetails } from "@/lib/cart";
import { CART_STORAGE_KEY } from "@/lib/paths";
import type { Diet, FulfilmentMode, Hours, Ordering, UiStrings } from "@/lib/schema";

/** Everything the cart drawer needs, passed once from the root layout (server). */
export type CartConfig = {
  businessName: string;
  whatsapp: string;
  ordering: Ordering;
  hours: Hours[];
  timezone: string;
  menuHref: string;
  ui: { cart: UiStrings["cart"]; diet: UiStrings["diet"]; hours: UiStrings["hours"]; close: string; external: string };
};

type CartContextValue = {
  enabled: boolean;
  lines: CartLine[];
  count: number;
  mode: FulfilmentMode;
  details: OrderDetails;
  /** Increments on every add: the cart button uses it to bump. */
  bumps: number;
  add: (item: { slug: string; name: string; price: number; diet: Diet }, qty?: number) => void;
  setQty: (slug: string, qty: number) => void;
  clear: () => void;
  setMode: (mode: FulfilmentMode) => void;
  setDetails: (details: OrderDetails) => void;
  isOpen: boolean;
  open: () => void;
  close: () => void;
  config: CartConfig;
};

const CartContext = createContext<CartContextValue | null>(null);

const EMPTY_DETAILS: OrderDetails = { name: "", phone: "", address: "", notes: "" };

type Stored = { lines: CartLine[]; mode: FulfilmentMode; details: OrderDetails };

// The drawer (form, totals, message builder) loads on first open, not with every page.
const CartDrawer = dynamic(() => import("./cart-drawer").then((m) => m.CartDrawer), { ssr: false });

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside <CartProvider>");
  return ctx;
}

/**
 * Client-side cart, persisted in localStorage. Wraps the app once in the root layout.
 * UI only: checkout turns the cart into a WhatsApp message (see src/lib/cart.ts).
 * A backend can later replace localStorage with a real order API behind the same hooks.
 */
export function CartProvider({ enabled, config, children }: { enabled: boolean; config: CartConfig; children: ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [mode, setMode] = useState<FulfilmentMode>(config.ordering.modes[0] ?? "delivery");
  const [details, setDetails] = useState<OrderDetails>(EMPTY_DETAILS);
  const [bumps, setBumps] = useState(0);
  const [isOpen, setOpen] = useState(false);
  const [everOpened, setEverOpened] = useState(false);
  const [loaded, setLoaded] = useState(false);

  // Restore after hydration (the server never knows the cart).
  useEffect(() => {
    try {
      const raw = localStorage.getItem(CART_STORAGE_KEY);
      if (raw) {
        const stored = JSON.parse(raw) as Partial<Stored>;
        // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time restore from storage
        if (Array.isArray(stored.lines)) setLines(stored.lines.filter((l) => l && l.qty > 0));
        if (stored.mode && config.ordering.modes.includes(stored.mode)) setMode(stored.mode);
        if (stored.details) setDetails({ ...EMPTY_DETAILS, ...stored.details });
      }
    } catch {
      // Corrupt or blocked storage: start empty.
    }
    setLoaded(true);
  }, [config.ordering.modes]);

  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify({ lines, mode, details } satisfies Stored));
    } catch {
      // Storage full or blocked: the cart still works for this visit.
    }
  }, [lines, mode, details, loaded]);

  const add = useCallback<CartContextValue["add"]>((item, qty = 1) => {
    setLines((prev) => {
      const existing = prev.find((l) => l.slug === item.slug);
      if (existing) return prev.map((l) => (l.slug === item.slug ? { ...l, qty: Math.min(99, l.qty + qty) } : l));
      return [...prev, { ...item, qty }];
    });
    setBumps((n) => n + 1);
  }, []);

  const setQty = useCallback((slug: string, qty: number) => {
    setLines((prev) =>
      qty <= 0 ? prev.filter((l) => l.slug !== slug) : prev.map((l) => (l.slug === slug ? { ...l, qty: Math.min(99, qty) } : l)),
    );
  }, []);

  const value = useMemo<CartContextValue>(
    () => ({
      enabled,
      lines,
      count: lines.reduce((n, l) => n + l.qty, 0),
      mode,
      details,
      bumps,
      add,
      setQty,
      clear: () => setLines([]),
      setMode,
      setDetails,
      isOpen,
      open: () => {
        setEverOpened(true);
        setOpen(true);
      },
      close: () => setOpen(false),
      config,
    }),
    [enabled, lines, mode, details, bumps, add, setQty, isOpen, config],
  );

  return (
    <CartContext.Provider value={value}>
      {children}
      {enabled && everOpened ? <CartDrawer /> : null}
    </CartContext.Provider>
  );
}
