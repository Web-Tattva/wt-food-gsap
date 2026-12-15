/**
 * pnpm validate
 *
 * Validates content/*.json and data/*.json against the zod schemas in src/lib/schema.ts,
 * then runs cross-file checks. Exits with code 1 on any error. Runs before every build.
 *
 * "Live mode" = demoBadge.enabled is false (a real client site). Live mode adds checks
 * that block shipping placeholder content (sample reviews, example.com, ...).
 */
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { z } from "zod";

import { STATIC_ROUTES } from "../src/lib/routes";
import {
  faqsSchema,
  gallerySchema,
  legalSchema,
  locationsSchema,
  menuSchema,
  offersSchema,
  processSchema,
  siteSchema,
  statsSchema,
  teamSchema,
  testimonialsSchema,
  trustBadgesSchema,
  type ImageData,
} from "../src/lib/schema";
import { fillTemplate } from "../src/lib/template";

const root = process.cwd();
const errors: string[] = [];
const warnings: string[] = [];

function load<T extends z.ZodType>(file: string, schema: T): z.output<T> | undefined {
  const path = join(root, file);
  if (!existsSync(path)) {
    errors.push(`${file}: file is missing`);
    return undefined;
  }
  let json: unknown;
  try {
    json = JSON.parse(readFileSync(path, "utf8"));
  } catch (error) {
    errors.push(`${file}: invalid JSON: ${(error as Error).message}`);
    return undefined;
  }
  const result = schema.safeParse(json);
  if (!result.success) {
    errors.push(`${file}:\n${z.prettifyError(result.error)}`);
    return undefined;
  }
  return result.data;
}

const site = load("content/site.json", siteSchema);
const legal = load("content/legal.json", legalSchema);
const menu = load("data/menu.json", menuSchema);
const offers = load("data/offers.json", offersSchema);
const locations = load("data/locations.json", locationsSchema);
const team = load("data/team.json", teamSchema);
const testimonials = load("data/testimonials.json", testimonialsSchema);
const faqs = load("data/faqs.json", faqsSchema);
const gallery = load("data/gallery.json", gallerySchema);
const stats = load("data/stats.json", statsSchema);
const badges = load("data/trust-badges.json", trustBadgesSchema);
const process_ = load("data/process.json", processSchema);

function duplicates(values: string[]): string[] {
  return [...new Set(values.filter((v, i) => values.indexOf(v) !== i))];
}

function checkImage(file: string, image: ImageData | undefined) {
  if (!image || !image.src.startsWith("/")) return;
  if (!existsSync(join(root, "public", image.src))) {
    errors.push(`${file}: image not found in /public: ${image.src}`);
  }
}

if (site && legal && menu && offers && locations && team && testimonials && faqs && gallery && stats && badges && process_) {
  const live = !site.demoBadge.enabled;

  // Slugs and uniqueness
  const dupes: [string, string[]][] = [
    ["data/menu.json categories", menu.categories.map((c) => c.slug)],
    ["data/menu.json items", menu.items.map((i) => i.slug)],
    ["data/menu.json tags", menu.tags.map((t) => t.id)],
    ["data/offers.json", offers.map((o) => o.slug)],
    ["data/locations.json", locations.map((l) => l.slug)],
    ["content/legal.json", legal.pages.map((p) => p.slug)],
    ["data/faqs.json (question)", faqs.map((f) => f.question)],
  ];
  for (const [file, values] of dupes) {
    for (const d of duplicates(values)) errors.push(`${file}: duplicate "${d}"`);
  }

  // Cross-references
  const categorySlugs = new Set(menu.categories.map((c) => c.slug));
  const tagIds = new Set(menu.tags.map((t) => t.id));
  const itemSlugs = new Set(menu.items.map((i) => i.slug));
  for (const item of menu.items) {
    if (!categorySlugs.has(item.category)) errors.push(`data/menu.json (${item.slug}): unknown category "${item.category}"`);
    for (const tag of item.tags) if (!tagIds.has(tag)) errors.push(`data/menu.json (${item.slug}): unknown tag "${tag}"`);
    if (item.compareAtPrice !== undefined && item.compareAtPrice <= item.price) {
      warnings.push(`data/menu.json (${item.slug}): compareAtPrice is not higher than price, so it is not shown`);
    }
    if (item.badges.includes("spicy") && item.spice === 0) warnings.push(`data/menu.json (${item.slug}): badge "spicy" with spice 0`);
  }
  for (const c of menu.categories) {
    if (!menu.items.some((i) => i.category === c.slug)) warnings.push(`data/menu.json: category "${c.slug}" has no dishes`);
  }
  for (const slug of site.blocks.flyToCart.items) {
    if (!itemSlugs.has(slug)) errors.push(`content/site.json blocks.flyToCart.items: unknown dish "${slug}"`);
  }
  for (const t of testimonials) {
    if (t.dish && !itemSlugs.has(t.dish)) errors.push(`data/testimonials.json (${t.name}): unknown dish "${t.dish}"`);
  }
  if (!menu.items.some((i) => i.featured)) warnings.push("data/menu.json: no dish is featured, the home page shows none");

  // Ordering
  const o = site.ordering;
  if (new Set(o.modes).size !== o.modes.length) errors.push("content/site.json ordering.modes: duplicate mode");
  if (o.freeDeliveryAbove !== undefined && o.freeDeliveryAbove < o.minOrder) {
    warnings.push("content/site.json ordering: freeDeliveryAbove is below minOrder");
  }
  if (site.ui.reserve.minGuests > site.ui.reserve.maxGuests) errors.push("content/site.json ui.reserve: minGuests > maxGuests");

  // Internal links must point at real pages
  const enabledLegal = legal.pages.filter((p) => site.compliance.legalPages[p.key]);
  const knownRoutes = new Set<string>([
    ...STATIC_ROUTES,
    ...enabledLegal.map((p) => `/legal/${p.slug}`),
  ]);
  const normalize = (href: string) => {
    const path = href.split(/[?#]/)[0] ?? "/";
    return path === "/" ? "/" : path.replace(/\/+$/, "");
  };
  const links = [
    ...site.nav.main.map((l) => ["nav.main", l.href] as const),
    ["nav.cta", site.nav.cta.href] as const,
    ...site.footer.columns.flatMap((c) => c.links.map((l) => [`footer.columns "${c.title}"`, l.href] as const)),
    ["pages.home.hero.primaryCta", site.pages.home.hero.primaryCta.href] as const,
    ...(site.pages.home.hero.secondaryCta
      ? [["pages.home.hero.secondaryCta", site.pages.home.hero.secondaryCta.href] as const]
      : []),
    ["blocks.cta.primary", site.blocks.cta.primary.href] as const,
    ...(site.blocks.cta.secondary ? [["blocks.cta.secondary", site.blocks.cta.secondary.href] as const] : []),
  ];
  for (const [where, href] of links) {
    if (href.startsWith("/") && !knownRoutes.has(normalize(href))) {
      errors.push(
        `content/site.json ${where}: "${href}" is not a page. Known pages: ${[...knownRoutes].join(", ")} (add new pages to src/lib/routes.ts)`,
      );
    }
  }

  // Legal placeholders must all resolve
  const a = site.contact.address;
  const vars: Record<string, string> = {
    url: site.url,
    year: "2000",
    name: site.business.name,
    "business.name": site.business.name,
    "business.legalName": site.business.legalName,
    "contact.email": site.contact.email,
    "contact.phone": site.contact.phone,
    address: [a.street, a.locality, a.city].join(", "),
    "compliance.jurisdiction": site.compliance.jurisdiction,
    "grievance.name": "x",
    "grievance.email": "x",
  };
  for (const page of legal.pages) {
    const texts = [
      page.title,
      page.description,
      ...page.intro,
      ...page.sections.flatMap((s) => [s.heading, ...s.paragraphs, ...s.list]),
    ];
    for (const text of texts) {
      try {
        fillTemplate(text, vars, `content/legal.json (${page.key})`);
      } catch (error) {
        errors.push((error as Error).message);
      }
    }
  }

  // Images exist in /public
  checkImage("content/site.json business.logo", site.business.logo);
  checkImage("content/site.json pages.home.hero.image", site.pages.home.hero.image);
  checkImage("content/site.json pages.about.story.image", site.pages.about.story.image);
  checkImage("content/site.json pages.reserve.aside.image", site.pages.reserve.aside.image);
  menu.categories.forEach((c) => checkImage(`data/menu.json category (${c.slug})`, c.image));
  menu.items.forEach((i) => checkImage(`data/menu.json (${i.slug})`, i.image));
  offers.forEach((x) => checkImage(`data/offers.json (${x.slug})`, x.image));
  locations.forEach((l) => checkImage(`data/locations.json (${l.slug})`, l.image));
  team.forEach((t) => checkImage(`data/team.json (${t.name})`, t.image));
  gallery.forEach((g, i) => checkImage(`data/gallery.json [${i}]`, g));

  // Opening hours sanity (closing after midnight, e.g. 18:00-02:00, is allowed but flagged)
  const hourSets = [
    ["content/site.json contact.hours", site.contact.hours] as const,
    ...locations.map((l) => [`data/locations.json (${l.slug}).hours`, l.hours] as const),
  ];
  for (const [where, hours] of hourSets) {
    hours.forEach((h, i) => {
      if (h.opens === h.closes) errors.push(`${where}[${i}]: opens and closes are both ${h.opens}`);
    });
  }
  try {
    new Intl.DateTimeFormat("en", { timeZone: site.contact.timezone });
  } catch {
    errors.push(`content/site.json contact.timezone: "${site.contact.timezone}" is not an IANA time zone (e.g. Asia/Kolkata)`);
  }

  // SEO length hints (warnings only)
  const seoPages = [
    ["seo", site.seo.defaultTitle, site.seo.description],
    ...Object.entries(site.pages).map(([key, p]) => [`pages.${key}.seo`, p.seo.title, p.seo.description]),
  ] as const;
  for (const [where, title, description] of seoPages) {
    if (title.length > 60) warnings.push(`content/site.json ${where}: title is ${title.length} chars (aim for <= 60)`);
    if (description.length > 160) {
      warnings.push(`content/site.json ${where}: description is ${description.length} chars (aim for <= 160)`);
    }
  }

  // Live-site guard rails
  const samples = [
    ...testimonials.filter((t) => t.sample).map((t) => `testimonial "${t.name}"`),
    ...team.filter((t) => t.sample).map((t) => `team member "${t.name}"`),
    ...stats.filter((s) => s.sample).map((s) => `stat "${s.label}"`),
    ...offers.filter((p) => p.sample).map((p) => `offer "${p.title}"`),
  ];
  const placeholders = [
    site.url.includes("example.com") && "url uses example.com",
    site.contact.email.endsWith("@example.com") && "contact.email uses example.com",
    site.contact.phone.includes("98765 43210") && "contact.phone is the sample number",
    JSON.stringify(site).includes("919876543210") && "a link still uses the sample number (tel:/WhatsApp)",
  ].filter(Boolean) as string[];

  if (live) {
    for (const s of samples) errors.push(`Live site (demoBadge.enabled=false) still has sample ${s}. Replace it or remove it.`);
    for (const p of placeholders) errors.push(`Live site (demoBadge.enabled=false): ${p}.`);
    if (site.seo.noindex) warnings.push("Live site has seo.noindex=true: search engines will not index it.");
  } else if (samples.length || placeholders.length) {
    warnings.push(
      `Demo mode: ${samples.length} sample item(s) and ${placeholders.length} placeholder value(s) present. They become errors when demoBadge.enabled is false.`,
    );
  }
}

for (const w of warnings) console.warn(`⚠ ${w}`);
if (errors.length) {
  for (const e of errors) console.error(`✖ ${e}`);
  console.error(`\nContent validation failed with ${errors.length} error(s).`);
  process.exit(1);
}
console.log(`✔ Content is valid${warnings.length ? ` (${warnings.length} warning(s))` : ""}.`);
