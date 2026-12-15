/**
 * Cart maths and the WhatsApp order message. Client-safe (no data.ts, no zod).
 * There is no payment: checkout opens WhatsApp with the order typed out, and the
 * kitchen confirms and collects payment (UPI / cash) itself.
 */
import { fill, formatPrice } from "./money";
import type { FulfilmentMode, Ordering, UiStrings } from "./schema";

export type CartLine = {
  slug: string;
  name: string;
  price: number;
  diet: "veg" | "non-veg" | "egg";
  qty: number;
};

export type CartTotals = {
  count: number;
  subtotal: number;
  deliveryFee: number;
  packaging: number;
  total: number;
  /** Amount still needed to reach the minimum order (delivery only), 0 when met. */
  shortOfMinimum: number;
  /** Amount still needed for free delivery, null when not applicable. */
  shortOfFreeDelivery: number | null;
};

export function cartTotals(lines: CartLine[], mode: FulfilmentMode, ordering: Ordering): CartTotals {
  const count = lines.reduce((n, l) => n + l.qty, 0);
  const subtotal = lines.reduce((n, l) => n + l.qty * l.price, 0);
  const delivery = mode === "delivery";
  const free = ordering.freeDeliveryAbove !== undefined && subtotal >= ordering.freeDeliveryAbove;
  const deliveryFee = delivery && count > 0 && !free ? ordering.deliveryFee : 0;
  const packaging = count > 0 ? ordering.packagingFee : 0;
  return {
    count,
    subtotal,
    deliveryFee,
    packaging,
    total: subtotal + deliveryFee + packaging,
    shortOfMinimum: delivery ? Math.max(0, ordering.minOrder - subtotal) : 0,
    shortOfFreeDelivery:
      delivery && ordering.freeDeliveryAbove !== undefined && !free ? ordering.freeDeliveryAbove - subtotal : null,
  };
}

export type OrderDetails = { name: string; phone: string; address: string; notes: string };

/** Plain-text order for WhatsApp, built from the ui.cart.message lines in site.json. */
export function orderMessage(args: {
  businessName: string;
  lines: CartLine[];
  mode: FulfilmentMode;
  details: OrderDetails;
  ordering: Ordering;
  ui: UiStrings["cart"];
}): string {
  const { businessName, lines, mode, details, ordering, ui } = args;
  const m = ui.message;
  const price = (n: number) => formatPrice(n, ordering.currency, ordering.locale);
  const t = cartTotals(lines, mode, ordering);
  const out = [
    fill(m.greeting, { name: businessName }),
    "",
    ...lines.map((l) => fill(m.line, { qty: l.qty, item: l.name, amount: price(l.qty * l.price) })),
    "",
    fill(m.mode, { mode: ui.modes[mode] }),
    fill(m.subtotal, { amount: price(t.subtotal) }),
  ];
  if (mode === "delivery") out.push(fill(m.deliveryFee, { amount: t.deliveryFee ? price(t.deliveryFee) : ui.free }));
  if (t.packaging) out.push(fill(m.packaging, { amount: price(t.packaging) }));
  out.push(fill(m.total, { amount: price(t.total) }), "");
  out.push(fill(m.customer, { value: details.name }), fill(m.phone, { value: details.phone }));
  if (mode === "delivery") out.push(fill(m.address, { value: details.address }));
  if (details.notes.trim()) out.push(fill(m.notes, { value: details.notes.trim() }));
  out.push("", m.closing);
  return out.join("\n");
}

export function whatsappOrderHref(number: string, message: string): string {
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}
