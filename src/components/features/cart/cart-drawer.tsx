"use client";

import { Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";

import { BrandIcon } from "@/components/primitives/icon";
import { cartTotals, orderMessage, whatsappOrderHref } from "@/lib/cart";
import { openStatus } from "@/lib/hours";
import { fill, formatPrice } from "@/lib/money";
import { cn } from "@/lib/utils";

import { DietMarker } from "../diet-marker";
import { FulfilmentToggle } from "../fulfilment-toggle";
import { NativeDialog } from "../native-dialog";
import { useCart } from "./cart-provider";

const inputClass =
  "w-full rounded-xl border border-input bg-background px-3 py-2.5 text-base outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/40";

/**
 * Cart drawer: lines with qty steppers, delivery/pickup toggle, totals, customer details,
 * and "Send order on WhatsApp", which opens wa.me with the order typed out.
 * No payment: the kitchen confirms and collects payment itself.
 */
export function CartDrawer() {
  const cart = useCart();
  const { config, lines, mode, details } = cart;
  const { ordering, ui } = config;
  const t = ui.cart;
  const price = (n: number) => formatPrice(n, ordering.currency, ordering.locale);
  const totals = cartTotals(lines, mode, ordering);
  const [showErrors, setShowErrors] = useState(false);
  const closed = useMemo(() => (cart.isOpen ? !openStatus(config.hours, config.timezone).open : false), [cart.isOpen, config]);

  const missing = !details.name.trim() || !/^\+?[\d\s\-()]{7,20}$/.test(details.phone.trim()) || (mode === "delivery" && details.address.trim().length < 6);
  const blocked = totals.shortOfMinimum > 0;
  const message = orderMessage({ businessName: config.businessName, lines, mode, details, ordering, ui: t });

  const field = (key: keyof typeof details, opts: { type?: string; autoComplete?: string; multiline?: boolean } = {}) => {
    const id = `cart-${key}`;
    const invalid = showErrors && key !== "notes" && (key !== "address" || mode === "delivery") && !details[key].trim();
    const common = {
      id,
      value: details[key],
      placeholder: t.placeholders[key],
      "aria-invalid": invalid || undefined,
      className: cn(inputClass, invalid && "border-destructive"),
      onChange: (e: { target: { value: string } }) => cart.setDetails({ ...details, [key]: e.target.value }),
    };
    return (
      <div className="grid gap-1.5">
        <label htmlFor={id} className="text-sm font-medium">
          {t.labels[key]}
        </label>
        {opts.multiline ? <textarea rows={2} {...common} /> : <input type={opts.type ?? "text"} autoComplete={opts.autoComplete} {...common} />}
      </div>
    );
  };

  return (
    <NativeDialog open={cart.isOpen} onClose={cart.close} title={t.title} closeLabel={ui.close} variant="drawer">
      {lines.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 text-center">
          <ShoppingBag className="size-12 text-muted-foreground" aria-hidden="true" />
          <p className="font-heading text-lg font-semibold">{t.emptyTitle}</p>
          <p className="text-muted-foreground">{t.emptyText}</p>
          <Link
            href={config.menuHref}
            onClick={cart.close}
            className="mt-2 inline-flex h-11 items-center rounded-full bg-primary px-6 font-semibold text-primary-foreground"
          >
            {t.browseMenu}
          </Link>
        </div>
      ) : (
        <>
          <div className="flex-1 overflow-y-auto px-5 pb-6" data-lenis-prevent="">
            <ul className="divide-y">
              {lines.map((line) => (
                <li key={line.slug} className="flex items-center gap-3 py-3">
                  <DietMarker diet={line.diet} label={ui.diet[line.diet]} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">{line.name}</p>
                    <p className="text-sm text-muted-foreground tabular-nums">{price(line.price * line.qty)}</p>
                  </div>
                  <div className="inline-flex items-center rounded-full border">
                    <button
                      type="button"
                      onClick={() => cart.setQty(line.slug, line.qty - 1)}
                      aria-label={line.qty === 1 ? `${t.remove}: ${line.name}` : fill(t.decrease, { item: line.name })}
                      className="inline-flex size-10 items-center justify-center rounded-full hover:bg-accent"
                    >
                      {line.qty === 1 ? <Trash2 className="size-4" aria-hidden="true" /> : <Minus className="size-4" aria-hidden="true" />}
                    </button>
                    <span className="min-w-5 text-center text-sm font-semibold tabular-nums">{line.qty}</span>
                    <button
                      type="button"
                      onClick={() => cart.setQty(line.slug, line.qty + 1)}
                      aria-label={fill(t.increase, { item: line.name })}
                      className="inline-flex size-10 items-center justify-center rounded-full hover:bg-accent"
                    >
                      <Plus className="size-4" aria-hidden="true" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
            <button type="button" onClick={cart.clear} className="mt-1 h-10 text-sm text-muted-foreground underline underline-offset-4 hover:text-foreground">
              {t.clear}
            </button>

            <div className="mt-4 grid gap-5">
              <FulfilmentToggle
                modes={ordering.modes}
                value={mode}
                onChange={cart.setMode}
                legend={t.modeLabel}
                labels={t.modes}
                hints={{ delivery: ordering.deliveryTime, pickup: fill(t.readyIn, { time: ordering.pickupTime }) }}
              />

              <dl className="grid gap-1.5 rounded-2xl bg-surface p-4 text-sm">
                <div className="flex justify-between">
                  <dt>{t.subtotal}</dt>
                  <dd className="tabular-nums">{price(totals.subtotal)}</dd>
                </div>
                {mode === "delivery" ? (
                  <div className="flex justify-between">
                    <dt>{t.deliveryFee}</dt>
                    <dd className="tabular-nums">{totals.deliveryFee ? price(totals.deliveryFee) : t.free}</dd>
                  </div>
                ) : null}
                {totals.packaging ? (
                  <div className="flex justify-between">
                    <dt>{t.packaging}</dt>
                    <dd className="tabular-nums">{price(totals.packaging)}</dd>
                  </div>
                ) : null}
                <div className="mt-1 flex justify-between border-t pt-2 text-base font-bold">
                  <dt>{t.total}</dt>
                  <dd className="tabular-nums">{price(totals.total)}</dd>
                </div>
              </dl>
              {blocked ? (
                <p role="status" className="rounded-xl bg-destructive/10 p-3 text-sm font-medium text-destructive">
                  {fill(t.minOrder, { amount: price(totals.shortOfMinimum), min: price(ordering.minOrder) })}
                </p>
              ) : totals.shortOfFreeDelivery !== null && totals.shortOfFreeDelivery > 0 ? (
                <p className="rounded-xl bg-accent p-3 text-sm text-accent-foreground">
                  {fill(t.freeDeliveryHint, { amount: price(totals.shortOfFreeDelivery) })}
                </p>
              ) : null}

              <fieldset className="grid gap-3">
                <legend className="mb-1 font-heading text-lg font-semibold">{t.details}</legend>
                {field("name", { autoComplete: "name" })}
                {field("phone", { type: "tel", autoComplete: "tel" })}
                {mode === "delivery" ? field("address", { autoComplete: "street-address", multiline: true }) : null}
                {field("notes", { multiline: true })}
              </fieldset>
            </div>
          </div>

          <div className="border-t bg-background p-4">
            {closed ? <p className="mb-2 text-sm text-muted-foreground">{t.preorderNote}</p> : null}
            {showErrors && missing ? (
              <p role="alert" className="mb-2 text-sm font-medium text-destructive">
                {t.missing}
              </p>
            ) : null}
            <a
              href={whatsappOrderHref(config.whatsapp, message)}
              target="_blank"
              rel="noopener noreferrer"
              aria-disabled={blocked || undefined}
              onClick={(e) => {
                if (blocked || missing) {
                  e.preventDefault();
                  setShowErrors(true);
                }
              }}
              className={cn(
                "flex h-13 w-full items-center justify-center gap-2 rounded-full bg-whatsapp px-6 font-semibold text-whatsapp-foreground transition-opacity hover:opacity-90",
                blocked && "cursor-not-allowed opacity-50",
              )}
            >
              <BrandIcon name="whatsapp" className="size-5" />
              {t.checkout} · {price(totals.total)}
              <span className="sr-only"> {ui.external}</span>
            </a>
            <p className="mt-2 text-center text-xs text-muted-foreground">{t.checkoutNote}</p>
          </div>
        </>
      )}
    </NativeDialog>
  );
}
