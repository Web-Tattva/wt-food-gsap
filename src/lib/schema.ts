/**
 * zod schemas for every content file (content/*.json, data/*.json) and for form input.
 *
 * - Objects are strict: an unknown or misspelled key is an error, not silently ignored.
 * - `pnpm validate` (scripts/validate-content.ts) runs these plus cross-file checks.
 * - src/lib/data.ts parses with these too, so `pnpm build` fails on invalid content.
 *
 * This file is imported by client components (contact and reservation forms), so keep it
 * free of heavy imports: only zod and plain string lists.
 */
import { z } from "zod";

import { ICON_NAMES } from "@/components/primitives/icon-names";
import { BUSINESS_CATEGORIES } from "@/lib/seo/categories";
import { COLOR_PRESET_NAMES } from "@/theme/presets";

/* -------------------------------------------------------------------------- */
/* Building blocks                                                            */
/* -------------------------------------------------------------------------- */

export const text = z.string().trim().min(1, "Must not be empty");

/** Internal path ("/about"), in-page anchor ("#contact"), or absolute http(s)/mailto/tel URL. */
export const href = text.refine(
  (v) => /^(\/(?!\/)|#|https?:\/\/|mailto:|tel:)/.test(v),
  "Must start with '/', '#', 'https://', 'http://', 'mailto:' or 'tel:'",
);

/** Image path in /public (starts with "/") or an absolute https URL. */
export const imageSrc = text.refine(
  (v) => /^(\/(?!\/)|https:\/\/)/.test(v),
  "Must be a /public path (starting with '/') or an https:// URL",
);

export const slug = z
  .string()
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers and single hyphens");

const time24 = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Use 24h HH:MM, e.g. 09:30");

export const DAYS = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"] as const;
export const daySchema = z.enum(DAYS);

export const iconName = z.enum(ICON_NAMES);

export const SOCIAL_PLATFORMS = [
  "facebook",
  "instagram",
  "youtube",
  "whatsapp",
  "x",
  "linkedin",
  "pinterest",
  "google",
  "threads",
  "telegram",
] as const;

/** Diet marker shown next to every dish (the Indian FSSAI green/brown/yellow symbol). */
export const DIETS = ["veg", "non-veg", "egg"] as const;
export type Diet = (typeof DIETS)[number];

/** Badges a dish may carry. Labels live in site.json ui.badges. */
export const BADGES = ["bestseller", "spicy", "new", "chef-special", "jain"] as const;
export type BadgeId = (typeof BADGES)[number];

export const FULFILMENT_MODES = ["delivery", "pickup"] as const;
export type FulfilmentMode = (typeof FULFILMENT_MODES)[number];

export const linkSchema = z.strictObject({
  label: text,
  href,
});

export const imageSchema = z.strictObject({
  src: imageSrc,
  alt: z.string().trim(), // "" is allowed for purely decorative images
  width: z.number().int().positive(),
  height: z.number().int().positive(),
  /** Optional tiny base64 placeholder. If omitted, a neutral shimmer is used. */
  blurDataURL: z.string().startsWith("data:image/").optional(),
});

export const sectionCopySchema = z.strictObject({
  eyebrow: text.optional(),
  title: text,
  subtitle: text.optional(),
});

export const pageSeoSchema = z.strictObject({
  title: text,
  description: text.max(300),
});

const pageHeaderSchema = z.strictObject({
  title: text,
  subtitle: text.optional(),
});

export const hoursSchema = z.strictObject({
  days: z.array(daySchema).min(1),
  opens: time24,
  /** May be earlier than `opens` for kitchens that close after midnight (e.g. 11:00-01:00). */
  closes: time24,
});

const addressSchema = z.strictObject({
  street: text,
  locality: z.string().trim(), // area / neighbourhood, may be ""
  city: text,
  region: text, // state / province
  postalCode: text,
  country: text,
  countryCode: z.string().regex(/^[A-Z]{2}$/, "ISO 3166-1 alpha-2, e.g. IN"),
});

const geoSchema = z.strictObject({
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
});

/* -------------------------------------------------------------------------- */
/* content/site.json: UI strings                                              */
/* -------------------------------------------------------------------------- */

const uiSchema = z.strictObject({
  skipToContent: text,
  home: text,
  openMenu: text,
  closeMenu: text,
  close: text,
  breadcrumb: text,
  menuTitle: text,
  toggleTheme: text,
  callNow: text,
  whatsapp: text,
  whatsappAria: text,
  email: text,
  getDirections: text,
  learnMore: text,
  viewAll: text,
  sampleBadge: text,
  externalLinkSuffix: text,
  contactInfo: z.strictObject({
    phone: text,
    email: text,
    address: text,
    hours: text,
    closed: text,
  }),
  days: z.strictObject({
    Mo: text,
    Tu: text,
    We: text,
    Th: text,
    Fr: text,
    Sa: text,
    Su: text,
  }),
  map: z.strictObject({
    load: text,
    note: text,
    iframeTitle: text,
  }),
  cookie: z.strictObject({
    message: text,
    accept: text,
    decline: text,
    policyLink: text,
  }),
  form: z.strictObject({
    labels: z.strictObject({
      name: text,
      phone: text,
      email: text,
      service: text,
      message: text,
      consent: text,
    }),
    placeholders: z.strictObject({
      name: z.string(),
      phone: z.string(),
      email: z.string(),
      message: z.string(),
    }),
    optional: text,
    selectService: text,
    submit: text,
    submitting: text,
    successTitle: text,
    successMessage: text,
    errorMessage: text,
    errors: z.strictObject({
      required: text,
      invalidEmail: text,
      invalidPhone: text,
      tooShort: text,
      tooLong: text,
      consent: text,
      pastDate: text,
    }),
  }),
  footer: z.strictObject({
    contact: text,
    legal: text,
    followUs: text,
    gstin: text,
    fssai: text,
  }),
  legal: z.strictObject({
    lastUpdated: text,
  }),
  notFound: z.strictObject({
    code: text,
    title: text,
    message: text,
    cta: text,
  }),
  /** Labels of the diet markers (screen readers + filters). */
  diet: z.strictObject({
    veg: text,
    "non-veg": text,
    egg: text,
  }),
  /** Labels of the dish badges. */
  badges: z.strictObject({
    bestseller: text,
    spicy: text,
    new: text,
    "chef-special": text,
    jain: text,
  }),
  menu: z.strictObject({
    categoriesLabel: text,
    allCategories: text,
    searchLabel: text,
    searchPlaceholder: z.string(),
    dietLabel: text,
    dietAll: text,
    vegOnly: text,
    nonVegOnly: text,
    tagsLabel: text,
    clearFilters: text,
    /** {count} */
    resultCount: text,
    noResults: text,
    quickView: text,
    /** {count} */
    serves: text,
    /** {count} */
    kcal: text,
    spiceLevel: text,
    soldOut: text,
    /** {item} */
    addAria: text,
  }),
  cart: z.strictObject({
    title: text,
    /** {count} */
    openAria: text,
    emptyTitle: text,
    emptyText: text,
    browseMenu: text,
    add: text,
    added: text,
    /** {item} */
    increase: text,
    /** {item} */
    decrease: text,
    remove: text,
    clear: text,
    /** {count} */
    itemCount: text,
    viewCart: text,
    subtotal: text,
    deliveryFee: text,
    packaging: text,
    free: text,
    total: text,
    /** {amount} {min} */
    minOrder: text,
    /** {amount} */
    freeDeliveryHint: text,
    modeLabel: text,
    modes: z.strictObject({ delivery: text, pickup: text }),
    /** {time} */
    readyIn: text,
    details: text,
    labels: z.strictObject({ name: text, phone: text, address: text, notes: text }),
    placeholders: z.strictObject({ name: z.string(), phone: z.string(), address: z.string(), notes: z.string() }),
    checkout: text,
    checkoutNote: text,
    /** Shown when the kitchen is closed: orders become pre-orders. */
    preorderNote: text,
    missing: text,
    /** Lines of the WhatsApp order message. Placeholders in braces. */
    message: z.strictObject({
      /** {name} = business name */
      greeting: text,
      /** {qty} {item} {amount} */
      line: text,
      /** {mode} */
      mode: text,
      /** {amount} */
      subtotal: text,
      /** {amount} */
      deliveryFee: text,
      /** {amount} */
      packaging: text,
      /** {amount} */
      total: text,
      /** {value} */
      customer: text,
      /** {value} */
      phone: text,
      /** {value} */
      address: text,
      /** {value} */
      notes: text,
      closing: text,
    }),
  }),
  hours: z.strictObject({
    /** {time} */
    openNow: text,
    closedNow: text,
    /** {day} {time} */
    opensAt: text,
    /** {time} */
    opensToday: text,
    today: text,
    preorder: text,
  }),
  offers: z.strictObject({
    code: text,
    copy: text,
    copied: text,
    /** {amount} */
    minOrder: text,
    terms: text,
    apply: text,
  }),
  reserve: z.strictObject({
    labels: z.strictObject({
      date: text,
      time: text,
      guests: text,
      occasion: text,
      requests: text,
    }),
    placeholders: z.strictObject({ requests: z.string() }),
    selectTime: text,
    selectOccasion: text,
    timeSlots: z.array(text).min(1),
    occasions: z.array(text).min(1),
    minGuests: z.number().int().positive(),
    maxGuests: z.number().int().positive(),
    submit: text,
    submitting: text,
    successTitle: text,
    /** {reference} {name} {date} {time} {guests} */
    successMessage: text,
    referenceLabel: text,
    startOver: text,
  }),
  locations: z.strictObject({
    deliveryAreas: text,
    deliveryTime: text,
    modes: z.strictObject({ delivery: text, pickup: text, dineIn: text }),
    hours: text,
  }),
  qr: z.strictObject({
    print: text,
    scanTitle: text,
    scanText: text,
    /** aria-label of the QR image. {url} */
    qrAlt: text,
  }),
  reviews: z.strictObject({
    /** {count} */
    basedOn: text,
    rating: text,
  }),
});

/* -------------------------------------------------------------------------- */
/* content/site.json: sections and pages                                      */
/* -------------------------------------------------------------------------- */

/* Section keys. Each page lists the sections it renders, in order, in site.json
 * (pages.<page>.sections). Shared sections can appear on any page; page sections only
 * on their own page. See src/components/sections/registry.tsx. */
export const SHARED_SECTION_KEYS = [
  "trustBadges",
  "featuredDishes",
  "flyToCart",
  "menuCategories",
  "offers",
  "orderOnline",
  "process",
  "stats",
  "reviews",
  "gallery",
  "locations",
  "faq",
  "team",
  "cta",
] as const;
export type SharedSectionKey = (typeof SHARED_SECTION_KEYS)[number];

export const PAGE_SECTION_KEYS = {
  home: ["hero"],
  menu: ["menuBrowser"],
  reserve: ["reserveForm"],
  offers: ["offerList"],
  about: ["story", "values"],
  gallery: ["galleryGrid"],
  locations: ["locationList"],
  contact: ["contactMain", "map"],
} as const satisfies Record<string, readonly string[]>;
export type PageSectionsKey = keyof typeof PAGE_SECTION_KEYS;
export type SectionKeyFor<P extends PageSectionsKey> =
  | SharedSectionKey
  | (typeof PAGE_SECTION_KEYS)[P][number];

/** Ordered, unique list of section keys allowed on page P. */
function sectionsFor<P extends PageSectionsKey>(page: P) {
  const allowed = [...SHARED_SECTION_KEYS, ...PAGE_SECTION_KEYS[page]] as unknown as [
    SectionKeyFor<P>,
    ...SectionKeyFor<P>[],
  ];
  return z
    .array(z.enum(allowed))
    .min(1)
    .refine((keys) => new Set(keys).size === keys.length, "Each section may appear only once per page");
}

const pagesSchema = z.strictObject({
  home: z.strictObject({
    seo: pageSeoSchema,
    sections: sectionsFor("home"),
    hero: z.strictObject({
      eyebrow: text.optional(),
      title: text,
      subtitle: text,
      primaryCta: linkSchema,
      secondaryCta: linkSchema.optional(),
      highlights: z.array(text).max(4),
      /** Big dish photo beside the headline (the LCP image, keep it ≤ 200 KB). */
      image: imageSchema,
      /** Small floating label on the photo, e.g. "Bestseller · ₹349". */
      imageTag: text.optional(),
      /** Show the Swiggy/Zomato-style platform buttons under the CTAs. */
      showPlatforms: z.boolean(),
    }),
  }),
  menu: z.strictObject({
    seo: pageSeoSchema,
    header: pageHeaderSchema,
    sections: sectionsFor("menu"),
  }),
  reserve: z.strictObject({
    seo: pageSeoSchema,
    header: pageHeaderSchema,
    sections: sectionsFor("reserve"),
    form: sectionCopySchema,
    aside: z.strictObject({
      title: text,
      points: z.array(text).min(1),
      image: imageSchema.optional(),
    }),
  }),
  offers: z.strictObject({
    seo: pageSeoSchema,
    header: pageHeaderSchema,
    sections: sectionsFor("offers"),
  }),
  about: z.strictObject({
    seo: pageSeoSchema,
    header: pageHeaderSchema,
    sections: sectionsFor("about"),
    story: z.strictObject({
      title: text,
      paragraphs: z.array(text).min(1),
      image: imageSchema.optional(),
    }),
    values: sectionCopySchema.extend({
      items: z
        .array(z.strictObject({ icon: iconName, title: text, description: text }))
        .max(6),
    }),
  }),
  gallery: z.strictObject({
    seo: pageSeoSchema,
    header: pageHeaderSchema,
    sections: sectionsFor("gallery"),
  }),
  locations: z.strictObject({
    seo: pageSeoSchema,
    header: pageHeaderSchema,
    sections: sectionsFor("locations"),
  }),
  contact: z.strictObject({
    seo: pageSeoSchema,
    header: pageHeaderSchema,
    sections: sectionsFor("contact"),
    form: sectionCopySchema,
    /** Options of the "Topic" select in the contact form (empty = no select). */
    topics: z.array(text),
    info: sectionCopySchema,
    map: sectionCopySchema,
  }),
  /** Printable one-page menu with a QR code (for tables, flyers, delivery bags). */
  qrMenu: z.strictObject({
    seo: pageSeoSchema,
    header: pageHeaderSchema,
    /** Footer line on the printed page. */
    note: text.optional(),
  }),
});

/** Copy for shared sections, used on every page that lists them. */
const blocksSchema = z.strictObject({
  trustBadges: sectionCopySchema,
  featuredDishes: sectionCopySchema,
  /** Signature section: dishes fly into a cart as you scroll (GSAP), then "add all". */
  flyToCart: sectionCopySchema.extend({
    /** Dish slugs from data/menu.json that make up the combo (2-6). */
    items: z.array(slug).min(2).max(6),
    cartTitle: text,
    addAll: text,
  }),
  menuCategories: sectionCopySchema.extend({
    /** {count} */
    dishCount: text,
    cta: text,
  }),
  offers: sectionCopySchema,
  orderOnline: sectionCopySchema,
  process: sectionCopySchema,
  stats: sectionCopySchema,
  reviews: sectionCopySchema,
  gallery: sectionCopySchema,
  locations: sectionCopySchema,
  faq: sectionCopySchema,
  team: sectionCopySchema,
  cta: z.strictObject({
    title: text,
    subtitle: text.optional(),
    primary: linkSchema,
    secondary: linkSchema.optional(),
  }),
});

/* -------------------------------------------------------------------------- */
/* content/site.json                                                          */
/* -------------------------------------------------------------------------- */

export const siteSchema = z.strictObject({
  /** Canonical production origin, no trailing slash. Used for canonical URLs, sitemap, OG. */
  url: z
    .url({ protocol: /^https?$/ })
    .refine((v) => !v.endsWith("/"), "No trailing slash, e.g. https://example.com"),
  /** BCP 47 locale for <html lang> and Open Graph, e.g. en-IN. */
  locale: z.string().regex(/^[a-z]{2}(-[A-Z]{2})?$/, "e.g. en or en-IN"),
  business: z.strictObject({
    name: text,
    legalName: text,
    tagline: text,
    description: text.max(500),
    category: z.enum(BUSINESS_CATEGORIES),
    /** Optional schema.org type override, e.g. "FastFoodRestaurant". Wins over the category mapping. */
    schemaType: text.optional(),
    /** schema.org servesCuisine, e.g. ["North Indian", "Biryani"]. */
    cuisines: z.array(text),
    foundedYear: z.number().int().min(1800).max(2100).optional(),
    /** schema.org priceRange, e.g. "₹₹" */
    priceRange: text.optional(),
    /** Optional logo. If omitted, the business name is shown as text. */
    logo: imageSchema.optional(),
  }),
  contact: z.strictObject({
    /** Display format, e.g. "+91 98765 43210". tel: link is derived from it. */
    phone: text.regex(/^\+?[\d\s\-()]{7,20}$/, "Digits, spaces, +, -, ( ) only"),
    /** Digits only with country code, no +, e.g. 919876543210. Orders are sent here too. */
    whatsapp: z.string().regex(/^\d{8,15}$/, "Digits only incl. country code, no +"),
    /** Prefilled WhatsApp message for the floating button. {name} = business name. */
    whatsappMessage: text,
    email: z.email(),
    address: addressSchema,
    geo: geoSchema,
    /** IANA time zone for "open now / currently closed", e.g. Asia/Kolkata. */
    timezone: text,
    hours: z.array(hoursSchema),
    /** Optional free text under the hours, e.g. "Kitchen open on all public holidays". */
    hoursNote: text.optional(),
  }),
  social: z.array(
    z.strictObject({
      platform: z.enum(SOCIAL_PLATFORMS),
      url: z.url({ protocol: /^https$/ }),
      label: text,
    }),
  ),
  nav: z.strictObject({
    main: z.array(linkSchema).min(1).max(8),
    cta: linkSchema,
  }),
  footer: z.strictObject({
    about: text,
    columns: z.array(z.strictObject({ title: text, links: z.array(linkSchema).min(1) })).max(3),
    /** {year} and {name} are replaced at build time. */
    copyright: text,
  }),
  seo: z.strictObject({
    /** Must contain %s, e.g. "%s | Business Name". */
    titleTemplate: text.refine((v) => v.includes("%s"), "Must contain %s"),
    defaultTitle: text,
    description: text.max(300),
    keywords: z.array(text),
    twitterHandle: z
      .string()
      .regex(/^@\w{1,15}$/, "e.g. @business")
      .optional(),
    /** true = ask search engines not to index (demo / staging sites). */
    noindex: z.boolean(),
  }),
  compliance: z.strictObject({
    cookieNotice: z.boolean(),
    legalPages: z.strictObject({
      privacy: z.boolean(),
      terms: z.boolean(),
      refund: z.boolean(),
      shipping: z.boolean(),
    }),
    legalLastUpdated: z.iso.date(),
    /** City/state whose courts have jurisdiction, used in the terms page. */
    jurisdiction: text,
    gstin: text.optional(),
    /** FSSAI licence number, shown in the footer (required for food businesses in India). */
    fssai: z.string().regex(/^\d{14}$/, "14-digit FSSAI licence number").optional(),
    grievanceOfficer: z
      .strictObject({
        name: text,
        email: z.email(),
      })
      .optional(),
  }),
  features: z.strictObject({
    /** Lite mode: no GSAP, no smooth scroll, no reveal animations. Static fallbacks everywhere. */
    lite: z.boolean(),
    /** Lenis smooth scrolling (ignored under lite or reduced motion). */
    smoothScroll: z.boolean(),
    whatsappButton: z.boolean(),
    /** Cart + WhatsApp order flow. false = menu only (prices shown, no cart buttons). */
    cart: z.boolean(),
    /** Thin "currently closed, opens at ..." bar computed from contact.hours. */
    closedBanner: z.boolean(),
    themeToggle: z.boolean(),
  }),
  theme: z.strictObject({
    defaultMode: z.enum(["light", "dark", "system"]),
    /** Colour preset from src/theme/tokens.ts COLOR_PRESETS. Font pairing: src/theme/fonts.ts. */
    colorPreset: z.enum(COLOR_PRESET_NAMES),
  }),
  /** Cart and ordering rules. Orders go out as a WhatsApp message: there is no payment. */
  ordering: z.strictObject({
    /** ISO 4217, e.g. INR. */
    currency: z.string().regex(/^[A-Z]{3}$/),
    /** Number formatting locale, e.g. en-IN. */
    locale: z.string().regex(/^[a-z]{2}(-[A-Z]{2})?$/),
    modes: z.array(z.enum(FULFILMENT_MODES)).min(1),
    /** Minimum subtotal for delivery (0 = none). */
    minOrder: z.number().nonnegative(),
    deliveryFee: z.number().nonnegative(),
    /** Delivery is free at or above this subtotal (omit = never free). */
    freeDeliveryAbove: z.number().nonnegative().optional(),
    /** Flat packaging charge per order (0 = none). */
    packagingFee: z.number().nonnegative(),
    /** Display strings, e.g. "35–45 min". */
    deliveryTime: text,
    pickupTime: text,
    /** Delivery-app buttons (Swiggy, Zomato...). Text only: no third-party logos. */
    platforms: z.array(z.strictObject({ label: text, url: z.url({ protocol: /^https$/ }) })),
  }),
  demoBadge: z.strictObject({
    enabled: z.boolean(),
    label: text,
    href: z.url({ protocol: /^https$/ }),
  }),
  forms: z.strictObject({
    /**
     * Optional HTTPS endpoint that receives contact/reservation form JSON via POST
     * (e.g. a form service). Empty = mock mode: nothing is sent.
     */
    endpoint: z.union([z.literal(""), z.url({ protocol: /^https$/ })]),
  }),
  blocks: blocksSchema,
  pages: pagesSchema,
  ui: uiSchema,
});

export type Site = z.infer<typeof siteSchema>;
export type Blocks = Site["blocks"];
export type UiStrings = Site["ui"];
export type Ordering = Site["ordering"];
export type Link = z.infer<typeof linkSchema>;
export type ImageData = z.infer<typeof imageSchema>;
export type SectionCopy = z.infer<typeof sectionCopySchema>;
export type Day = z.infer<typeof daySchema>;
export type Hours = z.infer<typeof hoursSchema>;
export type SocialPlatform = (typeof SOCIAL_PLATFORMS)[number];

/* -------------------------------------------------------------------------- */
/* data/*.json                                                                */
/* -------------------------------------------------------------------------- */

/** `sample: true` marks placeholder content that must be replaced before a site goes live. */
const sample = z.boolean();

export const menuCategorySchema = z.strictObject({
  slug,
  name: text,
  description: text.max(200),
  icon: iconName,
  /** Photo for the pinned category showcase on the home page. */
  image: imageSchema,
});

export const menuItemSchema = z.strictObject({
  slug,
  name: text,
  /** One line on the card. */
  description: text.max(160),
  /** Longer text in the quick-view modal. */
  details: text.optional(),
  /** Slug in categories. */
  category: slug,
  price: z.number().positive(),
  /** Struck-through old price, shown when higher than price. */
  compareAtPrice: z.number().positive().optional(),
  diet: z.enum(DIETS),
  badges: z.array(z.enum(BADGES)),
  /** Tag ids from tags (filter chips on the menu page). */
  tags: z.array(slug),
  /** 0 = not spicy .. 3 = very spicy. */
  spice: z.number().int().min(0).max(3),
  serves: z.number().int().positive().optional(),
  kcal: z.number().int().positive().optional(),
  image: imageSchema,
  /** Shown in the home page "featured dishes" section. */
  featured: z.boolean(),
  /** false = shown as "sold out today", cannot be added to the cart. */
  available: z.boolean(),
});

export const menuSchema = z.strictObject({
  categories: z.array(menuCategorySchema).min(1),
  tags: z.array(z.strictObject({ id: slug, label: text })),
  items: z.array(menuItemSchema).min(1),
});

export const offerSchema = z.strictObject({
  slug,
  /** Short and loud, e.g. "20% OFF" or "FREE DESSERT". */
  highlight: text,
  title: text,
  summary: text.max(240),
  /** Coupon code the customer mentions in the WhatsApp order. */
  code: z.string().regex(/^[A-Z0-9]{3,16}$/, "Uppercase letters and digits").optional(),
  minOrder: z.number().nonnegative().optional(),
  /** Display string, e.g. "Mon–Thu, 3–6 pm" or "Till 31 Jan". */
  validity: text,
  terms: z.array(text),
  image: imageSchema.optional(),
  featured: z.boolean(),
  sample,
});

export const locationSchema = z.strictObject({
  slug,
  name: text,
  /** Short descriptor, e.g. "Main kitchen · tasting counter". */
  kind: text,
  address: text,
  phone: text.regex(/^\+?[\d\s\-()]{7,20}$/, "Digits, spaces, +, -, ( ) only"),
  geo: geoSchema,
  hours: z.array(hoursSchema).min(1),
  modes: z.strictObject({ delivery: z.boolean(), pickup: z.boolean(), dineIn: z.boolean() }),
  deliveryAreas: z.array(text),
  deliveryTime: text.optional(),
  image: imageSchema.optional(),
});

export const teamMemberSchema = z.strictObject({
  name: text,
  role: text,
  bio: text.optional(),
  image: imageSchema.optional(),
  sample,
});

export const testimonialSchema = z.strictObject({
  name: text,
  location: text.optional(),
  quote: text,
  rating: z.number().int().min(1).max(5),
  /** Optional dish slug from data/menu.json. */
  dish: slug.optional(),
  /** Display date, e.g. "Oct 2026". */
  date: text.optional(),
  sample,
});

export const faqSchema = z.strictObject({
  question: text,
  answer: text,
});

export const galleryItemSchema = imageSchema.extend({
  caption: text.optional(),
});

export const trustBadgeSchema = z.strictObject({
  icon: iconName,
  title: text,
  detail: text.optional(),
});

export const processStepSchema = z.strictObject({
  icon: iconName,
  title: text,
  description: text,
});

export const statSchema = z.strictObject({
  value: text,
  label: text,
  sample,
});

export const offersSchema = z.array(offerSchema);
export const locationsSchema = z.array(locationSchema);
export const teamSchema = z.array(teamMemberSchema);
export const testimonialsSchema = z.array(testimonialSchema);
export const faqsSchema = z.array(faqSchema);
export const gallerySchema = z.array(galleryItemSchema);
export const statsSchema = z.array(statSchema);
export const trustBadgesSchema = z.array(trustBadgeSchema);
export const processSchema = z.array(processStepSchema);

export type Menu = z.infer<typeof menuSchema>;
export type MenuCategory = z.infer<typeof menuCategorySchema>;
export type MenuItem = z.infer<typeof menuItemSchema>;
export type MenuTag = Menu["tags"][number];
export type Offer = z.infer<typeof offerSchema>;
export type Location = z.infer<typeof locationSchema>;
export type TeamMember = z.infer<typeof teamMemberSchema>;
export type Testimonial = z.infer<typeof testimonialSchema>;
export type Faq = z.infer<typeof faqSchema>;
export type GalleryItem = z.infer<typeof galleryItemSchema>;
export type Stat = z.infer<typeof statSchema>;
export type TrustBadge = z.infer<typeof trustBadgeSchema>;
export type ProcessStep = z.infer<typeof processStepSchema>;

/* -------------------------------------------------------------------------- */
/* content/legal.json                                                         */
/* -------------------------------------------------------------------------- */

export const LEGAL_KEYS = ["privacy", "terms", "refund", "shipping"] as const;
export type LegalKey = (typeof LEGAL_KEYS)[number];

export const legalSchema = z.strictObject({
  pages: z
    .array(
      z.strictObject({
        key: z.enum(LEGAL_KEYS),
        slug,
        title: text,
        description: text.max(300),
        intro: z.array(text),
        sections: z
          .array(
            z.strictObject({
              heading: text,
              paragraphs: z.array(text).default([]),
              list: z.array(text).default([]),
            }),
          )
          .min(1),
      }),
    )
    .refine(
      (pages) => LEGAL_KEYS.every((k) => pages.filter((p) => p.key === k).length === 1),
      `Exactly one page per key: ${LEGAL_KEYS.join(", ")}`,
    ),
});

export type Legal = z.infer<typeof legalSchema>;
export type LegalPage = Legal["pages"][number];

/* -------------------------------------------------------------------------- */
/* Forms                                                                      */
/* -------------------------------------------------------------------------- */

/**
 * Error messages are codes (keys of ui.form.errors in site.json), not text,
 * so the same schema works on client and server and copy stays in JSON.
 */
export type FormErrorCode = keyof UiStrings["form"]["errors"];
const err = (code: FormErrorCode) => ({ error: code });

export const contactFormSchema = z.object({
  name: z.string().trim().min(1, err("required")).min(2, err("tooShort")).max(80, err("tooLong")),
  phone: z
    .string()
    .trim()
    .min(1, err("required"))
    .regex(/^\+?[\d\s\-()]{7,20}$/, err("invalidPhone")),
  email: z.union([z.literal(""), z.email(err("invalidEmail")).max(120, err("tooLong"))]),
  service: z.string().max(120, err("tooLong")),
  message: z.string().trim().min(1, err("required")).min(10, err("tooShort")).max(2000, err("tooLong")),
  consent: z.boolean().refine((v) => v, err("consent")),
  /** Honeypot: real users never fill this hidden field. */
  company: z.string().max(0).optional(),
});

export type ContactFormInput = z.input<typeof contactFormSchema>;
export type ContactFormValues = z.output<typeof contactFormSchema>;

/** Local date as YYYY-MM-DD (for <input type="date" min>). */
export function todayIso(now = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

export const reservationFormSchema = z.object({
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, err("required"))
    .refine((v) => v >= todayIso(), err("pastDate")),
  time: z.string().min(1, err("required")),
  /** Number of guests as chosen in the select ("1".."maxGuests"). */
  guests: z.string().regex(/^\d{1,3}$/, err("required")),
  occasion: z.string().max(80, err("tooLong")),
  name: contactFormSchema.shape.name,
  phone: contactFormSchema.shape.phone,
  email: contactFormSchema.shape.email,
  requests: z.string().trim().max(1000, err("tooLong")),
  consent: contactFormSchema.shape.consent,
  company: z.string().max(0).optional(),
});

export type ReservationFormInput = z.input<typeof reservationFormSchema>;
export type ReservationFormValues = z.output<typeof reservationFormSchema>;

export type FormKind = "contact" | "reservation";
export type SubmitFormResult =
  | { ok: true; reference: string }
  | { ok: false; error: "invalid" | "network" };
