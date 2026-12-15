/**
 * Section registry: lets site.json reorder sections per page.
 *
 * Every page lists its sections, in order, in site.json `pages.<page>.sections`
 * (allowed keys are validated in src/lib/schema.ts: SHARED_SECTION_KEYS + PAGE_SECTION_KEYS).
 * A page builds a map of key -> render function and hands it to <SectionList>:
 *
 *   const shared = await sharedSections();
 *   <SectionList order={page.sections} sections={{ ...shared, menuBrowser: (ctx) => <MenuSection {...ctx} ... /> }} />
 *
 * SectionList alternates the background tone (default / surface) by position, so any order
 * looks right. Sections with no data render nothing.
 */
import { Fragment, type ReactNode } from "react";

import {
  getFaqs,
  getFeaturedItems,
  getGallery,
  getLocations,
  getMenu,
  getMenuItems,
  getOffers,
  getProcessSteps,
  getSite,
  getStats,
  getTeam,
  getTestimonials,
  getTrustBadges,
} from "@/lib/data";
import type { Menu, SharedSectionKey } from "@/lib/schema";

import { CtaSection } from "./cta-section";
import { FaqSection } from "./faq-section";
import { FeaturedDishes } from "./featured-dishes";
import { FlyToCartSection } from "./fly-to-cart-section";
import { GallerySection } from "./gallery-section";
import { LocationsSection } from "./locations-section";
import { MenuCategoriesSection } from "./menu-categories-section";
import { OffersSection } from "./offers-section";
import { OrderOnlineSection } from "./order-online-section";
import { ProcessSteps } from "./process-steps";
import { ReviewsSection } from "./reviews-section";
import { StatsSection } from "./stats-section";
import { TeamSection } from "./team-section";
import { TrustBadges } from "./trust-badges";
import type { SectionTone } from "./types";

export type SectionContext = { tone: SectionTone; id: string };
export type SectionRender = (ctx: SectionContext) => ReactNode;

/** Renders sections in the order given by site.json. */
export function SectionList<K extends string>({ order, sections }: { order: readonly K[]; sections: Record<K, SectionRender> }) {
  return (
    <>
      {order.map((key, i) => (
        <Fragment key={key}>{sections[key]({ tone: i % 2 === 1 ? "surface" : "default", id: `section-${key}` })}</Fragment>
      ))}
    </>
  );
}

/** dish slug -> name, for reviews. */
export function dishNames(menu: Menu): Record<string, string> {
  return Object.fromEntries(menu.items.map((i) => [i.slug, i.name]));
}

/** /menu#cat-<slug>: the menu page's category anchor. */
export const categoryHref = (slug: string) => `/menu#cat-${slug}`;

/** Render functions for every shared section, with data loaded from src/lib/data.ts. */
export async function sharedSections(): Promise<Record<SharedSectionKey, SectionRender>> {
  const [site, menu, featured, offers, locations, badges, steps, stats, team, reviews, faqs, gallery] = await Promise.all([
    getSite(),
    getMenu(),
    getFeaturedItems(),
    getOffers(),
    getLocations(),
    getTrustBadges(),
    getProcessSteps(),
    getStats(),
    getTeam(),
    getTestimonials(),
    getFaqs(),
    getGallery(),
  ]);
  const combo = await getMenuItems(site.blocks.flyToCart.items);
  const { ui, blocks, ordering } = site;
  const featuredOffers = offers.filter((o) => o.featured);

  return {
    trustBadges: (ctx) => <TrustBadges {...ctx} copy={blocks.trustBadges} badges={badges} />,
    featuredDishes: (ctx) => (
      <FeaturedDishes
        {...ctx}
        copy={blocks.featuredDishes}
        items={featured.slice(0, 6)}
        ordering={ordering}
        ui={ui}
        viewAll={{ label: ui.viewAll, href: "/menu" }}
      />
    ),
    flyToCart: (ctx) => <FlyToCartSection {...ctx} copy={blocks.flyToCart} items={combo} ordering={ordering} ui={ui} />,
    menuCategories: (ctx) => (
      <MenuCategoriesSection
        {...ctx}
        copy={blocks.menuCategories}
        categories={menu.categories.map((c) => ({ ...c, count: menu.items.filter((i) => i.category === c.slug).length }))}
        hrefFor={categoryHref}
      />
    ),
    offers: (ctx) => (
      <OffersSection
        {...ctx}
        copy={blocks.offers}
        offers={(featuredOffers.length ? featuredOffers : offers).slice(0, 3)}
        ordering={ordering}
        labels={ui.offers}
        sampleLabel={ui.sampleBadge}
        orderHref="/menu"
        viewAll={{ label: ui.viewAll, href: "/offers" }}
      />
    ),
    orderOnline: (ctx) => (
      <OrderOnlineSection {...ctx} copy={blocks.orderOnline} platforms={ordering.platforms} externalLabel={ui.externalLinkSuffix} />
    ),
    process: (ctx) => <ProcessSteps {...ctx} copy={blocks.process} steps={steps} />,
    stats: (ctx) => <StatsSection {...ctx} copy={blocks.stats} stats={stats} />,
    reviews: (ctx) => (
      <ReviewsSection {...ctx} copy={blocks.reviews} reviews={reviews} limit={3} sampleLabel={ui.sampleBadge} dishNames={dishNames(menu)} />
    ),
    gallery: (ctx) => (
      <GallerySection {...ctx} copy={blocks.gallery} items={gallery} closeLabel={ui.close} teaser viewAll={{ label: ui.viewAll, href: "/gallery" }} />
    ),
    locations: (ctx) => <LocationsSection {...ctx} copy={blocks.locations} locations={locations} ui={ui} />,
    faq: (ctx) => <FaqSection {...ctx} copy={blocks.faq} faqs={faqs} />,
    team: (ctx) => <TeamSection {...ctx} copy={blocks.team} team={team} sampleLabel={ui.sampleBadge} />,
    cta: (ctx) => <CtaSection {...ctx} copy={blocks.cta} externalLabel={ui.externalLinkSuffix} />,
  };
}
