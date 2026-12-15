# wt-food-gsap: Food, Menu & Ordering, "GSAP Scroll-Animated"

A Web Tattva **foundation template**, created from [wt-base](https://github.com/Web-Tattva/wt-base). It covers the **Food, Menu & Ordering** family in the **GSAP Scroll-Animated** style: warm off-white surfaces, bold accent colour, dark "ink" bands for pinned scroll scenes, GSAP + ScrollTrigger + SplitText, and Lenis smooth scroll.

Signature moment: **dishes fly into the cart on scroll** (`flyToCart`), **split-text headings** (`splitHeadings`), and **pinned menu categories** (`pinnedCategories`).

The demo is a fictional cloud kitchen business (**Handi Theory**, Bengaluru, INR prices). Client sites and other niches are made by editing only `content/*.json`, `data/*.json`, `public/images/` and the theme tokens.

Frontend only. Carts, bookings and contact forms are UI-only with mock responses (see `src/lib/forms.ts` and `src/lib/cart.ts`).

Also read `AGENTS.md`: this project uses Next.js 16, which differs from older Next.js. Check `node_modules/next/dist/docs/` before using an API you are unsure of.

## Niches this template suits

Any business with a **catalogue/menu of items**, categories, dietary/attribute filters, offers, and WhatsApp ordering or table/counter booking (21 categories):

- **Food & Beverage:** Restaurants, Cafes and coffee shops, Bakeries, Cloud kitchens, Caterers, Food trucks, Juice and beverage shops, Pet cafes.
- **Retail & Catalogue-to-WhatsApp:** Mobile shops, Computer stores, Hardware stores, Paint shops, Tyre dealers, Automobile spare-parts dealers, Water purifier services, Printing presses, Wholesale distributors, Fertiliser shops, Seed suppliers, Food and farm produce suppliers, Event rental companies.

For non-food catalogue niches, set `ordering.showDietMarkers: false` in `content/site.json` (or adapt diet/badge labels in `ui.diet` and `ui.badges`) and hide `/reserve` if bookings are not needed.

## Stack

Next.js 16 (App Router, static export) · React 19 · TypeScript strict · Tailwind CSS 4 · shadcn/ui (Radix) · next/font · zod 4 · react-hook-form · GSAP (ScrollTrigger, SplitText) · Lenis · qrcode · pnpm.

## Rules (do not break these)

1. **No business text inside components.** Every word a visitor can read comes from JSON (`content/site.json`, `content/legal.json`, `data/*.json`). If you need a new string, add it to the JSON **and** to the zod schema in `src/lib/schema.ts`, then pass it in as a prop.
2. **All data access goes through `src/lib/data.ts`.** Pages and components never import JSON files and never `fetch` content. `data.ts` is server-only. Form submission is `submitForm({ kind, input }, endpoint)` in `src/lib/forms.ts`.
3. **Every content file has a strict zod schema** in `src/lib/schema.ts`. Unknown keys are errors. `pnpm validate` must pass.
4. **Keep the template generic within its family.** Nothing cloud-kitchen-specific in components: Handi Theory exists only in JSON and images.
5. **Visual values live in `src/theme/tokens.ts`** and `src/theme/fonts.ts`. Do not hard-code colours in components; use Tailwind utilities from `src/app/globals.css` (`bg-primary`, `text-muted-foreground`, `bg-surface`, `bg-ink`, `text-ink-foreground`, `py-section`, `font-heading`...).
6. **Static-export safe.** No cookies/headers/request-time APIs, no server actions, no API routes. Every dynamic route has `generateStaticParams` and `dynamicParams = false`. Metadata routes use `export const dynamic = "force-static"`.
7. **Performance budget.**
   - Heavy GSAP effects (`flyToCart`, `pinnedCategories`, `splitHeadings`, `video`) go through `<HeavyEffect>` (`src/components/motion/heavy-effect.tsx`): server-rendered poster first, code lazy-loaded when `features.lite` is false, `prefers-reduced-motion` is off, and data saver is off.
   - No `backdrop-blur` on fixed/sticky elements.
   - Images are WebP (`pnpm images`, ≤ 200 KB each). Third-party embeds (maps) load on click (`MapEmbed`).
   - Only the active font pairing is imported in `src/theme/fonts.ts`.
8. **Accessibility.** One `<h1>` per page. Interactive elements ≥ 40px tall. External links open in a new tab with `ui.externalLinkSuffix`.
9. **Honest content.** Placeholder testimonials, team, stats and offers carry `"sample": true` and show a visible "Sample" badge. `pnpm validate` blocks a live site (`demoBadge.enabled: false`) that still has sample items or placeholder contacts.

## Switching the colour preset and font pairing

- **Colour:** `content/site.json` → `theme.colorPreset`:
  - `"saffron"` (default): warm saffron-orange. Restaurants, cloud kitchens, biryani, food trucks.
  - `"leaf"`: fresh green. Juice bars, healthy kitchens, farm produce, seed/fertiliser shops.
  - `"berry"`: deep berry red. Bakeries, cafes, dessert shops, pet cafes, event rentals.
  Presets live in `COLOR_PRESETS` in `src/theme/tokens.ts` and `COLOR_PRESET_NAMES` in `src/theme/presets.ts`.
- **Fonts:** change the single import in `src/theme/fonts.ts`:
  - `./font-pairings/bold` (default): Bricolage Grotesque headings + DM Sans body.
  - `./font-pairings/editorial`: Fraunces headings + Inter body.

## Sections

Every section is a component in `src/components/sections/` taking data and copy as props; none reads data itself. Each page lists its sections, in order, in `content/site.json` → `pages.<page>.sections`. `SectionList` (`src/components/sections/registry.tsx`) renders them and alternates `default` / `surface` tones.

All sections accept `SectionBaseProps`: `tone?: "default" | "surface"` and `id: string`.

### Shared sections (`SHARED_SECTION_KEYS`)

| Key | Component | Props (besides `tone`, `id`) | Data |
| --- | --- | --- | --- |
| `trustBadges` | `TrustBadges` | `copy`, `badges` | `data/trust-badges.json` |
| `featuredDishes` | `FeaturedDishes` | `copy`, `items`, `ordering`, `ui`, `viewAll?` | `data/menu.json` (featured) |
| `flyToCart` | `FlyToCartSection` | `copy`, `items`, `ordering`, `ui` | `site.json` → `blocks.flyToCart.items` |
| `menuCategories` | `MenuCategoriesSection` | `copy`, `categories`, `hrefFor` | `data/menu.json` categories |
| `offers` | `OffersSection` | `copy`, `offers`, `ordering`, `labels`, `sampleLabel`, `orderHref` | `data/offers.json` |
| `orderOnline` | `OrderOnlineSection` | `copy`, `platforms`, `externalLabel` | `site.json` → `ordering.platforms` |
| `process` | `ProcessSteps` | `copy`, `steps` | `data/process.json` |
| `stats` | `StatsSection` | `copy`, `stats` | `data/stats.json` |
| `reviews` | `ReviewsSection` | `copy`, `reviews`, `dishNames`, `sampleLabel`, `labels`, `limit?` | `data/testimonials.json` |
| `gallery` | `GallerySection` | `copy`, `items`, `viewAll?` | `data/gallery.json` |
| `locations` | `LocationsSection` | `copy`, `locations`, `labels`, `hoursLabels`, `viewAll?` | `data/locations.json` |
| `faq` | `FaqSection` | `copy`, `faqs`, `limit?` | `data/faqs.json` |
| `team` | `TeamSection` | `copy`, `team`, `sampleLabel` | `data/team.json` |
| `cta` | `CtaSection` | `copy`, `externalLabel` | `site.json` → `blocks.cta` |

### Page-only sections (`PAGE_SECTION_KEYS`)

| Page (`pages.…`) | Keys | Component |
| --- | --- | --- |
| `home` | `hero` | `HeroSection`: `hero`, `platforms`, `externalLabel`, `status` (open/closed banner) |
| `menu` | `menuBrowser` | `MenuBrowser`: `categories`, `items`, `tags`, `ordering`, `ui`, `isOpen` |
| `reserve` | `reserveForm` | `ReserveSection`: `form`, `aside`, `ui`, `endpoint` |
| `offers` | `offerList` | `OffersSection` (all offers) |
| `about` | `story`, `values` | `StorySection`, `ValuesSection` |
| `gallery` | `galleryGrid` | `GallerySection` (all items) |
| `locations` | `locationList` | `LocationsSection` (all locations) |
| `contact` | `contactMain`, `map` | `ContactMain`, `MapSection` |

### Family UI blocks (`src/components/features/`)

- `DietMarker`: FSSAI veg / non-veg / egg indicator.
- `DishBadges`: bestseller, spicy, new, chef-special, jain badges.
- `DishCard` & `DishQuickView`: menu card with add-to-cart micro-animation and quick-view modal.
- `CartDrawer` & `CartProvider`: persistent cart drawer with delivery/pickup toggle, minimum order & free delivery hints, and WhatsApp order message builder.
- `ClosedBanner`: live open/closed status derived from `contact.hours` and `contact.timezone`.
- `FulfilmentToggle`: delivery / pickup toggle.
- `AggregatorLinks`: Swiggy / Zomato link buttons.
- `OfferCode`: copyable promo code chip.
- `QrCode` & `PrintButton`: printable QR menu page (`/qr-menu`).

## Pages and routes

`/` · `/menu/` · `/offers/` · `/reserve/` · `/about/` · `/gallery/` · `/locations/` · `/contact/` · `/qr-menu/` · `/legal/<slug>/` · 404.

## JSON files to edit when adapting to a new niche

| File | What to change |
| --- | --- |
| `content/site.json` | `business`, `contact` (incl. `hours` & `timezone`), `nav`, `footer`, `seo`, `ordering` (currency, delivery/packaging fees, Swiggy/Zomato links), `theme.colorPreset`, `features`, `blocks` (section headings + `flyToCart.items`), `pages` (copy + section order), `ui` (menu, cart, diet, badges, reserve labels) |
| `content/legal.json` | Legal page templates with `{{placeholders}}` |
| `data/menu.json` | Categories, tags, and menu items (`slug`, `name`, `category`, `diet`, `price`, `badges`, `spice`, `image`, `featured`) |
| `data/offers.json` | Promo codes, minimum order, validity, terms |
| `data/locations.json` | Kitchens / outlets, delivery areas, hours, modes |
| `data/testimonials.json` | Customer reviews with optional `dish` slug (`sample: true` until real) |
| `data/faqs.json` | Frequently asked questions |
| `data/gallery.json` | Kitchen / dish / outlet photos |
| `data/trust-badges.json` | Trust badges row |
| `data/process.json` | "How ordering works" steps |
| `data/stats.json`, `data/team.json` | Stats band and team members |
| `public/images/`, `src/app/icon.svg` | Dish, category, offer, location, gallery WebP images (≤ 200 KB) and favicon |
| `src/theme/tokens.ts`, `src/theme/fonts.ts` | Only if the three presets and two pairings are not enough |
