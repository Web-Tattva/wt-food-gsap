"use client";

import { Minus, Plus } from "lucide-react";
import { useRef, useState } from "react";

import { fill } from "@/lib/money";
import type { Diet, UiStrings } from "@/lib/schema";
import { cn } from "@/lib/utils";

import { useCart } from "./cart-provider";
import { flyToCart } from "./fly-to-cart";

type AddToCartButtonProps = {
  item: { slug: string; name: string; price: number; diet: Diet };
  labels: Pick<UiStrings["cart"], "add" | "added" | "increase" | "decrease">;
  /** aria-label for the add button, e.g. "Add Butter chicken to cart". */
  addAria: string;
  disabled?: boolean;
  disabledLabel?: string;
  size?: "sm" | "lg";
  className?: string;
};

/**
 * "Add" button that turns into a − qty + stepper once the dish is in the cart.
 * Micro-animation: the button pops, the dish photo ([data-dish-img] inside the closest
 * [data-dish]) flies into the header cart, and the cart count bumps.
 */
export function AddToCartButton({ item, labels, addAria, disabled, disabledLabel, size = "sm", className }: AddToCartButtonProps) {
  const cart = useCart();
  const ref = useRef<HTMLDivElement>(null);
  const [popKey, setPopKey] = useState(0);
  const qty = cart.lines.find((l) => l.slug === item.slug)?.qty ?? 0;
  const h = size === "lg" ? "h-12" : "h-10";

  if (!cart.enabled) return null;

  if (disabled) {
    return (
      <span className={cn("inline-flex items-center rounded-full border px-4 text-sm text-muted-foreground", h, className)}>
        {disabledLabel}
      </span>
    );
  }

  const add = () => {
    cart.add(item);
    setPopKey((k) => k + 1);
    flyToCart(ref.current?.closest("[data-dish]")?.querySelector("[data-dish-img]") ?? null);
  };

  return (
    <div ref={ref} className={cn("inline-flex", className)}>
      {qty === 0 ? (
        <button
          type="button"
          onClick={add}
          aria-label={addAria}
          className={cn(
            "inline-flex min-w-24 items-center justify-center gap-1.5 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-primary/90",
            h,
          )}
        >
          <Plus className="size-4" aria-hidden="true" />
          {labels.add}
        </button>
      ) : (
        <div
          key={popKey}
          className={cn(
            "inline-flex items-center rounded-full bg-primary text-primary-foreground shadow-sm",
            popKey > 0 && "wt-pop",
            h,
          )}
        >
          <button
            type="button"
            onClick={() => cart.setQty(item.slug, qty - 1)}
            aria-label={fill(labels.decrease, { item: item.name })}
            className={cn("inline-flex items-center justify-center rounded-full hover:bg-black/10", size === "lg" ? "size-12" : "size-10")}
          >
            <Minus className="size-4" aria-hidden="true" />
          </button>
          <span className="min-w-6 text-center text-sm font-semibold tabular-nums" aria-live="polite">
            <span className="sr-only">{labels.added}: </span>
            {qty}
          </span>
          <button
            type="button"
            onClick={add}
            aria-label={fill(labels.increase, { item: item.name })}
            className={cn("inline-flex items-center justify-center rounded-full hover:bg-black/10", size === "lg" ? "size-12" : "size-10")}
          >
            <Plus className="size-4" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}
