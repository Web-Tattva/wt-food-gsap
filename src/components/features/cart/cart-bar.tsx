"use client";

import { ShoppingBag } from "lucide-react";

import { cartTotals } from "@/lib/cart";
import { fill, formatPrice } from "@/lib/money";

import { useCart } from "./cart-provider";

/** Sticky "3 items · ₹847 | View cart" bar on phones while the cart has something in it. */
export function CartBar() {
  const cart = useCart();
  if (!cart.enabled || cart.count === 0) return null;
  const { ordering, ui } = cart.config;
  const totals = cartTotals(cart.lines, cart.mode, ordering);
  return (
    <>
      <div aria-hidden="true" className="h-20 md:hidden" />
      <div className="fixed inset-x-0 bottom-0 z-40 p-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] md:hidden">
        <button
          type="button"
          onClick={cart.open}
          className="flex h-14 w-full items-center justify-between gap-3 rounded-2xl bg-ink px-5 text-ink-foreground shadow-lg"
        >
          <span className="text-left text-sm leading-tight">
            <span className="block font-semibold">{fill(ui.cart.itemCount, { count: totals.count })}</span>
            <span className="opacity-80">{formatPrice(totals.subtotal, ordering.currency, ordering.locale)}</span>
          </span>
          <span className="inline-flex items-center gap-2 font-semibold" data-cart-target="">
            {ui.cart.viewCart}
            <ShoppingBag className="size-5" aria-hidden="true" />
          </span>
        </button>
      </div>
    </>
  );
}
