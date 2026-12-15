"use client";

import { Search, X } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";

import { Image } from "@/components/primitives/image";
import { fill, formatPrice } from "@/lib/money";
import { DISH_PARAM } from "@/lib/paths";
import type { Menu, MenuItem, Ordering, UiStrings } from "@/lib/schema";
import { cn } from "@/lib/utils";

import { AddToCartButton } from "./cart/add-to-cart-button";
import { DietMarker } from "./diet-marker";
import { DishBadges, SpiceMeter } from "./dish-badges";
import { DishCard } from "./dish-card";
import { NativeDialog } from "./native-dialog";

type MenuBrowserProps = {
  menu: Menu;
  ordering: Pick<Ordering, "currency" | "locale">;
  ui: Pick<UiStrings, "menu" | "diet" | "badges" | "cart" | "close">;
};

type DietFilter = "all" | "veg" | "non-veg";

/**
 * The menu page: sticky category tabs (scroll-spy), search, veg / non-veg filter,
 * tag chips, dish cards and the quick-view modal. /menu?dish=<slug> opens a dish directly.
 */
export function MenuBrowser({ menu, ordering, ui }: MenuBrowserProps) {
  const [query, setQuery] = useState("");
  const [diet, setDiet] = useState<DietFilter>("all");
  const [tags, setTags] = useState<string[]>([]);
  const [active, setActive] = useState(menu.categories[0]?.slug ?? "");
  const [openSlug, setOpenSlug] = useState<string | null>(null);
  const price = (n: number) => formatPrice(n, ordering.currency, ordering.locale);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return menu.items.filter(
      (item) =>
        (diet === "all" || (diet === "veg" ? item.diet === "veg" : item.diet !== "veg")) &&
        tags.every((t) => item.tags.includes(t)) &&
        (!q || `${item.name} ${item.description}`.toLowerCase().includes(q)),
    );
  }, [menu.items, query, diet, tags]);

  const groups = menu.categories
    .map((category) => ({ category, items: filtered.filter((i) => i.category === category.slug) }))
    .filter((g) => g.items.length > 0);
  const filtering = query !== "" || diet !== "all" || tags.length > 0;

  // Open a dish from the URL (?dish=slug), and keep the URL in sync for sharing.
  useEffect(() => {
    const slug = new URLSearchParams(window.location.search).get(DISH_PARAM);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- read the URL once after hydration
    if (slug && menu.items.some((i) => i.slug === slug)) setOpenSlug(slug);
  }, [menu.items]);

  const openDish = useCallback((slug: string | null) => {
    setOpenSlug(slug);
    const url = new URL(window.location.href);
    if (slug) url.searchParams.set(DISH_PARAM, slug);
    else url.searchParams.delete(DISH_PARAM);
    window.history.replaceState(window.history.state, "", url);
  }, []);

  // Scroll-spy: highlight the category tab of the section in view.
  useEffect(() => {
    const sections = [...document.querySelectorAll<HTMLElement>("[data-menu-category]")];
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.getAttribute("data-menu-category") ?? "");
      },
      { rootMargin: "-35% 0px -60% 0px" },
    );
    sections.forEach((s) => observer.observe(s));
    return () => observer.disconnect();
  }, [filtered]);

  const current = openSlug ? menu.items.find((i) => i.slug === openSlug) : undefined;
  const cartLabels = ui.cart;
  const action = (item: MenuItem, size: "sm" | "lg" = "sm") => (
    <AddToCartButton
      item={{ slug: item.slug, name: item.name, price: item.price, diet: item.diet }}
      labels={cartLabels}
      addAria={fill(ui.menu.addAria, { item: item.name })}
      disabled={!item.available}
      disabledLabel={ui.menu.soldOut}
      size={size}
    />
  );
  const chip = (on: boolean) =>
    cn(
      "inline-flex h-10 shrink-0 items-center gap-2 rounded-full border px-4 text-sm font-medium whitespace-nowrap transition-colors",
      on ? "border-foreground bg-foreground text-background" : "bg-background hover:bg-accent",
    );

  return (
    <div>
      {/* Sticky filter bar: search, diet, tags, category tabs. */}
      <div className="sticky top-header z-30 -mx-gutter border-b bg-background/95 px-gutter pt-3 pb-2 shadow-sm">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <label className="relative flex-1 lg:max-w-sm">
            <span className="sr-only">{ui.menu.searchLabel}</span>
            <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={ui.menu.searchPlaceholder}
              className="h-11 w-full rounded-full border border-input bg-background pr-4 pl-10 text-base outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/40"
            />
          </label>
          <div className="wt-scroll-x -mx-gutter flex gap-2 overflow-x-auto px-gutter lg:mx-0 lg:px-0" role="group" aria-label={ui.menu.tagsLabel}>
            <div role="radiogroup" aria-label={ui.menu.dietLabel} className="flex gap-2">
              {(
                [
                  ["all", ui.menu.dietAll],
                  ["veg", ui.menu.vegOnly],
                  ["non-veg", ui.menu.nonVegOnly],
                ] as const
              ).map(([value, label]) => (
                <button key={value} type="button" role="radio" aria-checked={diet === value} onClick={() => setDiet(value)} className={chip(diet === value)}>
                  {value === "all" ? null : <DietMarker diet={value} label="" className="pointer-events-none" />}
                  {label}
                </button>
              ))}
            </div>
            <span aria-hidden="true" className="mx-1 w-px shrink-0 bg-border" />
            {menu.tags.map((tag) => {
              const on = tags.includes(tag.id);
              return (
                <button
                  key={tag.id}
                  type="button"
                  aria-pressed={on}
                  onClick={() => setTags((prev) => (on ? prev.filter((t) => t !== tag.id) : [...prev, tag.id]))}
                  className={chip(on)}
                >
                  {tag.label}
                </button>
              );
            })}
          </div>
        </div>
        <nav aria-label={ui.menu.categoriesLabel} className="wt-scroll-x -mx-gutter mt-2 overflow-x-auto px-gutter">
          <ul className="flex gap-1">
            {groups.map(({ category }) => (
              <li key={category.slug}>
                <a
                  href={`#cat-${category.slug}`}
                  aria-current={active === category.slug ? "true" : undefined}
                  className={cn(
                    "relative inline-flex h-10 items-center px-3 text-sm font-semibold whitespace-nowrap text-muted-foreground transition-colors hover:text-foreground",
                    active === category.slug &&
                      "text-foreground after:absolute after:inset-x-3 after:bottom-0 after:h-0.5 after:rounded-full after:bg-primary",
                  )}
                >
                  {category.name}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <div className="flex items-center justify-between gap-4 py-4 text-sm text-muted-foreground" aria-live="polite">
        <p>{fill(ui.menu.resultCount, { count: filtered.length })}</p>
        {filtering ? (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setDiet("all");
              setTags([]);
            }}
            className="inline-flex h-10 items-center gap-1 font-medium text-foreground underline underline-offset-4"
          >
            <X className="size-4" aria-hidden="true" />
            {ui.menu.clearFilters}
          </button>
        ) : null}
      </div>

      {groups.length === 0 ? (
        <p className="rounded-3xl border border-dashed p-10 text-center text-muted-foreground">{ui.menu.noResults}</p>
      ) : (
        <div className="grid gap-14">
          {groups.map(({ category, items }) => (
            <section
              key={category.slug}
              id={`cat-${category.slug}`}
              data-menu-category={category.slug}
              aria-labelledby={`cat-${category.slug}-title`}
              className="scroll-mt-[calc(var(--wt-header)+9.5rem)]"
            >
              <div className="mb-5">
                <h2 id={`cat-${category.slug}-title`} className="font-heading text-2xl font-extrabold sm:text-3xl">
                  {category.name}
                </h2>
                <p className="mt-1 max-w-2xl text-muted-foreground">{category.description}</p>
              </div>
              <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {items.map((item) => (
                  <li key={item.slug}>
                    <DishCard
                      item={item}
                      price={price(item.price)}
                      compareAtPrice={item.compareAtPrice && item.compareAtPrice > item.price ? price(item.compareAtPrice) : undefined}
                      labels={{ diet: ui.diet, badges: ui.badges, quickView: ui.menu.quickView, soldOut: ui.menu.soldOut }}
                      action={action(item)}
                      open={{ onClick: () => openDish(item.slug) }}
                      sizes="(min-width: 1024px) 380px, (min-width: 640px) 50vw, 100vw"
                      className="h-full"
                    />
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}

      <NativeDialog
        open={current !== undefined}
        onClose={() => openDish(null)}
        title={current?.name ?? ""}
        hideTitle
        closeLabel={ui.close}
        variant="modal"
      >
        {current ? (
          <div data-dish="" className="grid overflow-y-auto sm:grid-cols-2" data-lenis-prevent="">
            <Image
              image={current.image}
              sizes="(min-width: 640px) 352px, 100vw"
              data-dish-img=""
              className="aspect-[4/3] h-auto w-full object-cover sm:aspect-auto sm:h-full"
            />
            <div className="flex flex-col gap-3 p-5 sm:p-6">
              <div className="flex items-center gap-2">
                <DietMarker diet={current.diet} label={ui.diet[current.diet]} />
                <span className="text-sm text-muted-foreground">{ui.diet[current.diet]}</span>
              </div>
              <p className="font-heading text-2xl leading-tight font-extrabold" aria-hidden="true">
                {current.name}
              </p>
              <DishBadges badges={current.badges} labels={ui.badges} />
              <p className="text-muted-foreground">{current.details ?? current.description}</p>
              <ul className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
                {current.serves ? <li>{fill(ui.menu.serves, { count: current.serves })}</li> : null}
                {current.kcal ? <li>{fill(ui.menu.kcal, { count: current.kcal })}</li> : null}
                {current.spice > 0 ? (
                  <li className="flex items-center gap-1.5">
                    {ui.menu.spiceLevel} <SpiceMeter level={current.spice} label={ui.menu.spiceLevel} />
                  </li>
                ) : null}
              </ul>
              <div className="mt-auto flex items-center justify-between gap-3 border-t pt-4">
                <p className="flex items-baseline gap-2">
                  <span className="text-2xl font-extrabold tabular-nums">{price(current.price)}</span>
                  {current.compareAtPrice && current.compareAtPrice > current.price ? (
                    <s className="text-muted-foreground tabular-nums">{price(current.compareAtPrice)}</s>
                  ) : null}
                </p>
                {action(current, "lg")}
              </div>
            </div>
          </div>
        ) : null}
      </NativeDialog>
    </div>
  );
}
