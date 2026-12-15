import { AddToCartButton } from "@/components/features/cart/add-to-cart-button";
import { DishCard } from "@/components/features/dish-card";
import { Reveal } from "@/components/motion/reveal";
import { Section, SectionHeading } from "@/components/primitives";
import { formatPrice, fill } from "@/lib/money";
import { dishPath } from "@/lib/routes";
import type { MenuItem, Ordering, SectionCopy, UiStrings } from "@/lib/schema";

import type { SectionBaseProps, ViewAllLink } from "./types";
import { ViewAll } from "./view-all";

type FeaturedDishesProps = SectionBaseProps & {
  copy: SectionCopy;
  items: MenuItem[];
  ordering: Pick<Ordering, "currency" | "locale">;
  ui: Pick<UiStrings, "diet" | "badges" | "menu" | "cart">;
  viewAll?: ViewAllLink;
};

/** Grid of featured dishes with add-to-cart. Tapping a dish opens its quick view on /menu. */
export function FeaturedDishes({ copy, items, ordering, ui, viewAll, tone, id }: FeaturedDishesProps) {
  if (items.length === 0) return null;
  const price = (n: number) => formatPrice(n, ordering.currency, ordering.locale);
  return (
    <Section tone={tone} aria-labelledby={id}>
      <SectionHeading id={id} {...copy} />
      <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => (
          <li key={item.slug}>
            <Reveal className="h-full">
              <DishCard
                item={item}
                price={price(item.price)}
                compareAtPrice={item.compareAtPrice && item.compareAtPrice > item.price ? price(item.compareAtPrice) : undefined}
                labels={{ diet: ui.diet, badges: ui.badges, quickView: ui.menu.quickView, soldOut: ui.menu.soldOut }}
                open={{ href: dishPath(item.slug) }}
                sizes="(min-width: 1024px) 380px, (min-width: 640px) 50vw, 100vw"
                className="h-full"
                action={
                  <AddToCartButton
                    item={{ slug: item.slug, name: item.name, price: item.price, diet: item.diet }}
                    labels={ui.cart}
                    addAria={fill(ui.menu.addAria, { item: item.name })}
                  />
                }
              />
            </Reveal>
          </li>
        ))}
      </ul>
      <ViewAll link={viewAll} />
    </Section>
  );
}
