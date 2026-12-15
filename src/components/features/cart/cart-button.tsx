"use client";

import { ShoppingBag } from "lucide-react";

import { fill } from "@/lib/money";
import { CART_TARGET_ATTR } from "@/lib/paths";
import { cn } from "@/lib/utils";

import { useCart } from "./cart-provider";

/** Header cart button with a count badge that bumps on every add. Fly-to-cart animations land here. */
export function CartButton({ label, className }: { label: string; className?: string }) {
  const cart = useCart();
  if (!cart.enabled) return null;
  return (
    <button
      type="button"
      onClick={cart.open}
      aria-label={fill(label, { count: cart.count })}
      className={cn("relative inline-flex size-10 items-center justify-center rounded-full hover:bg-accent", className)}
      {...{ [CART_TARGET_ATTR]: "" }}
    >
      <ShoppingBag className="size-6" aria-hidden="true" />
      {cart.count > 0 ? (
        <span
          key={cart.bumps}
          className="wt-pop absolute -top-0.5 -right-0.5 flex min-w-5 items-center justify-center rounded-full bg-primary px-1 text-xs leading-5 font-bold text-primary-foreground tabular-nums"
        >
          {cart.count}
        </span>
      ) : null}
    </button>
  );
}
