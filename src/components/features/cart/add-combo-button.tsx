"use client";

import { ShoppingCart } from "lucide-react";

import type { Diet } from "@/lib/schema";
import { cn } from "@/lib/utils";

import { useCart } from "./cart-provider";

type AddComboButtonProps = {
  items: { slug: string; name: string; price: number; diet: Diet }[];
  label: string;
  className?: string;
};

/** Adds several dishes at once (the fly-to-cart combo) and opens the cart. */
export function AddComboButton({ items, label, className }: AddComboButtonProps) {
  const cart = useCart();
  if (!cart.enabled) return null;
  return (
    <button
      type="button"
      onClick={() => {
        for (const item of items) cart.add(item);
        cart.open();
      }}
      className={cn(
        "inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-primary px-6 font-semibold text-primary-foreground shadow-md transition-colors hover:bg-primary/90",
        className,
      )}
    >
      <ShoppingCart className="size-5" aria-hidden="true" />
      {label}
    </button>
  );
}
