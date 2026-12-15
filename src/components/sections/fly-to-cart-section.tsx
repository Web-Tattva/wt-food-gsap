import { AddComboButton } from "@/components/features/cart/add-combo-button";
import { DietMarker } from "@/components/features/diet-marker";
import { HeavyEffect } from "@/components/motion/heavy-effect";
import { Container, Icon, Image, SectionHeading } from "@/components/primitives";
import { formatPrice } from "@/lib/money";
import type { Blocks, MenuItem, Ordering, UiStrings } from "@/lib/schema";
import { cn } from "@/lib/utils";

import type { SectionBaseProps } from "./types";

type FlyToCartSectionProps = SectionBaseProps & {
  copy: Blocks["flyToCart"];
  items: MenuItem[];
  ordering: Pick<Ordering, "currency" | "locale">;
  ui: Pick<UiStrings, "diet" | "cart">;
};

/**
 * SIGNATURE MOMENT. A combo of 2–6 dishes on the left, a cart on the right. With motion
 * allowed, the section pins and each dish flies into the cart as you scroll (GSAP effect
 * "flyToCart", loaded through HeavyEffect). The static poster is the finished state: every
 * dish already in the cart, with the total and an "Add combo to cart" button.
 */
export function FlyToCartSection({ copy, items, ordering, ui, tone, id }: FlyToCartSectionProps) {
  if (items.length < 2) return null;
  const price = (n: number) => formatPrice(n, ordering.currency, ordering.locale);
  const lines = items.map((item, idx) => {
    const subtotal = items.slice(0, idx + 1).reduce((sum, entry) => sum + entry.price, 0);
    return { item, running: price(subtotal) };
  });
  const total = items.reduce((sum, item) => sum + item.price, 0);

  const poster = (
    <div data-ftc-stage="" className="flex min-h-dvh items-center py-section-sm">
      <Container className="w-full">
        <SectionHeading id={id} {...copy} align="left" className="lg:mb-10" />
        <div className="grid gap-6 lg:grid-cols-[1fr_22rem] lg:gap-10">
          <ul className="grid grid-cols-2 content-start gap-3 sm:gap-4 lg:grid-cols-3 xl:grid-cols-4">
            {items.map((item) => (
              <li
                key={item.slug}
                data-ftc-dish=""
                className="relative flex flex-col gap-2 rounded-3xl bg-card p-2 shadow-sm [--ftc-added:1] sm:p-3"
              >
                <div data-ftc-img="" className="overflow-hidden rounded-2xl">
                  <Image image={item.image} sizes="(min-width: 1280px) 220px, (min-width: 1024px) 260px, 45vw" className="aspect-[4/3] h-auto w-full object-cover" />
                </div>
                <div className="flex items-start gap-2 px-1 pb-1">
                  <DietMarker diet={item.diet} label={ui.diet[item.diet]} className="mt-0.5" />
                  <p className="flex-1 text-sm leading-tight font-semibold sm:text-base">{item.name}</p>
                  <p className="text-sm font-bold tabular-nums">{price(item.price)}</p>
                </div>
                <span
                  aria-hidden="true"
                  style={{ opacity: "var(--ftc-added)" }}
                  className="absolute top-4 right-4 flex size-8 items-center justify-center rounded-full bg-success text-white shadow-md"
                >
                  <Icon name="check" className="size-4" />
                </span>
              </li>
            ))}
          </ul>

          <aside aria-label={copy.cartTitle} className="flex flex-col gap-4 rounded-3xl bg-ink p-5 text-ink-foreground shadow-lg sm:p-6">
            <div className="flex items-center justify-between">
              <p className="font-heading text-xl font-bold">{copy.cartTitle}</p>
              <span data-ftc-target="" className="relative inline-flex size-12 items-center justify-center rounded-full bg-primary text-primary-foreground">
                <Icon name="shopping-bag" className="size-6" />
                <span
                  data-ftc-count=""
                  className="absolute -top-1 -right-1 flex min-w-6 items-center justify-center rounded-full bg-background px-1 text-xs leading-6 font-bold text-foreground tabular-nums"
                >
                  {items.length}
                </span>
              </span>
            </div>
            <ul className="grid gap-2 text-sm">
              {lines.map(({ item, running: r }) => (
                <li key={item.slug} data-ftc-line="" data-running={r} className="flex items-center justify-between gap-3 rounded-xl bg-ink-foreground/8 px-3 py-2">
                  <span className="flex items-center gap-2">
                    <DietMarker diet={item.diet} label={ui.diet[item.diet]} />
                    {item.name}
                  </span>
                  <span className="tabular-nums opacity-80">{price(item.price)}</span>
                </li>
              ))}
            </ul>
            <p className="mt-auto flex items-baseline justify-between border-t border-ink-foreground/15 pt-4">
              <span>{ui.cart.subtotal}</span>
              <span data-ftc-total="" data-zero={price(0)} className="font-heading text-3xl font-extrabold tabular-nums">
                {price(total)}
              </span>
            </p>
            <AddComboButton
              items={items.map((i) => ({ slug: i.slug, name: i.name, price: i.price, diet: i.diet }))}
              label={copy.addAll}
            />
          </aside>
        </div>
      </Container>
    </div>
  );

  return (
    <section aria-labelledby={id} className={cn("overflow-x-clip", tone === "surface" && "bg-surface")}>
      <HeavyEffect effect="flyToCart" props={{}} poster={poster} />
    </section>
  );
}
