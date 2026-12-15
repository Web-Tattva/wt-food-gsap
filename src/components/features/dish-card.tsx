import type { ReactNode } from "react";

import { Image } from "@/components/primitives/image";
import type { MenuItem, UiStrings } from "@/lib/schema";
import { cn } from "@/lib/utils";

import { DietMarker } from "./diet-marker";
import { DishBadges } from "./dish-badges";

type DishCardProps = {
  item: MenuItem;
  /** Formatted price and (optional) struck-through old price. */
  price: string;
  compareAtPrice?: string;
  labels: { diet: UiStrings["diet"]; badges: UiStrings["badges"]; quickView: string; soldOut: string };
  /** Usually <AddToCartButton />. */
  action?: ReactNode;
  /** Quick view: a link (server pages) or a click handler (menu page). */
  open: { href: string } | { onClick: () => void };
  sizes: string;
  headingLevel?: 2 | 3;
  className?: string;
};

/**
 * Menu dish card: photo, diet marker, badges, one-line description, price and add button.
 * No hooks, so it renders on the server (featured dishes) and inside the client menu browser.
 * [data-dish] / [data-dish-img] are the hooks for the add-to-cart fly animation.
 */
export function DishCard({ item, price, compareAtPrice, labels, action, open, sizes, headingLevel = 3, className }: DishCardProps) {
  const H = `h${headingLevel}` as const;
  const trigger = (children: ReactNode, extra: string, hidden = false) =>
    "href" in open ? (
      <a href={open.href} className={extra} tabIndex={hidden ? -1 : undefined} aria-hidden={hidden || undefined}>
        {children}
      </a>
    ) : (
      <button type="button" onClick={open.onClick} className={cn("text-left", extra)} tabIndex={hidden ? -1 : undefined} aria-hidden={hidden || undefined}>
        {children}
      </button>
    );

  return (
    <article data-dish="" className={cn("group flex flex-col overflow-hidden rounded-3xl border bg-card shadow-sm", className)}>
      <div className="relative">
        {trigger(
          <Image
            image={item.image}
            sizes={sizes}
            data-dish-img=""
            className={cn(
              "aspect-[4/3] h-auto w-full object-cover transition-transform duration-500 ease-brand group-hover:scale-[1.04]",
              !item.available && "grayscale",
            )}
          />,
          "block overflow-hidden",
          true,
        )}
        <DishBadges badges={item.badges} labels={labels.badges} className="pointer-events-none absolute top-3 left-3" />
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4 sm:p-5">
        <div className="flex items-start gap-2">
          <DietMarker diet={item.diet} label={labels.diet[item.diet]} className="mt-1" />
          <H className="font-heading text-lg leading-snug font-bold">
            {trigger(
              <>
                {item.name}
                <span className="sr-only"> – {labels.quickView}</span>
              </>,
              "hover:text-primary focus-visible:text-primary",
            )}
          </H>
        </div>
        <p className="line-clamp-2 text-sm text-muted-foreground">{item.description}</p>
        <div className="mt-auto flex items-center justify-between gap-3 pt-2">
          <p className="flex items-baseline gap-2">
            <span className="text-lg font-bold tabular-nums">{price}</span>
            {compareAtPrice ? <s className="text-sm text-muted-foreground tabular-nums">{compareAtPrice}</s> : null}
          </p>
          {item.available ? action : <span className="text-sm font-medium text-muted-foreground">{labels.soldOut}</span>}
        </div>
      </div>
    </article>
  );
}
