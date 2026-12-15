# wt-food-gsap

Web Tattva foundation template for the **Food, Menu & Ordering** family in the **GSAP Scroll-Animated** style: warm surfaces, bold accents, dark ink bands for pinned GSAP scroll scenes, split-text headings, and Lenis smooth scroll.

Created from [wt-base](https://github.com/Web-Tattva/wt-base). The demo is a fictional cloud kitchen in Bengaluru (**Handi Theory**) with INR prices. To adapt it for another niche or client, edit only `content/*.json`, `data/*.json`, `public/images/`, and the theme preset.

| Desktop (1440×900) | Mobile (360×800) |
| --- | --- |
| ![Home page on desktop: Handi Theory hero with menu and offers CTAs, Swiggy/Zomato links, and biryani photo](docs/screenshots/desktop.png) | ![Home page on mobile at 360px wide](docs/screenshots/mobile.png) |

**Key interaction: Menu filtering & WhatsApp cart drawer**

![Menu page with veg/non-veg and tag filters, category tabs, and the slide-over cart drawer calculating subtotal, delivery, packaging, and WhatsApp order message](docs/screenshots/interaction.png)

## What's inside

- **Pages:** Home, Menu (sticky category tabs, veg/non-veg & tag filters, search, quick-view modal), Offers, Reserve a Table, Our Story, Gallery, Locations & Hours, Contact (click-to-load map), Printable QR Menu, legal pages, 404.
- **Signature GSAP moments:** Dishes fly into the cart on scroll (`flyToCart`), split-text headings (`splitHeadings`), and pinned menu categories (`pinnedCategories`), all gated behind `<HeavyEffect>` with static poster fallbacks and disabled when `features.lite` or `prefers-reduced-motion` is on.
- **Family UI blocks:** FSSAI veg/non-veg/egg markers, bestseller/spicy/chef-special/Jain badges, add-to-cart micro-animation, live open/closed banner from `contact.hours`, delivery/pickup toggle, WhatsApp order message builder, Swiggy/Zomato buttons.
- **Reorderable sections:** Each page's sections and order come from `content/site.json` → `pages.<page>.sections`.
- **Looks:** 3 colour presets (`theme.colorPreset`: `saffron`, `leaf`, `berry`) and 2 font pairings (`bold`, `editorial`).

## Quick start

```bash
gh repo create Web-Tattva/<new-repo> --template Web-Tattva/wt-food-gsap --public --clone
cd <new-repo>
pnpm install
pnpm dev
```

Then edit the JSON files listed in [CLAUDE.md](CLAUDE.md#json-files-to-edit-when-adapting-to-a-new-niche) and run `pnpm check && pnpm build`. The static export in `out/` runs on Vercel or any static host.

Requirements: Node.js 22+, pnpm (`corepack enable`).

## Docs

- [CLAUDE.md](CLAUDE.md) — rules, niches suited, colour/font presets, sections & props, JSON files to edit.
- [docs/CREDITS.md](docs/CREDITS.md) — stock photo attributions and licences.
- [images.md](images.md) — image dimensions and regeneration prompts.

## Commands

| Command | What it does |
| --- | --- |
| `pnpm dev` | Dev server |
| `pnpm validate` | Validate all content (also runs before every build) |
| `pnpm check` | validate + lint + typecheck |
| `pnpm build` | Validate, then static export to `out/` |
| `pnpm preview` | Serve `out/` locally after a build |
| `pnpm images` | Convert JPG/PNG in `public/images` to optimised WebP |
