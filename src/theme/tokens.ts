/**
 * Design tokens: the single source of the visual identity.
 *
 * tokensToCss() turns these into CSS custom properties (:root and .dark) that are
 * inlined in <head> by the root layout. Tailwind utilities (bg-primary, rounded-lg,
 * shadow-md, font-heading, py-section, max-w-container...) read those variables via
 * the @theme block in src/app/globals.css.
 *
 * "GSAP Scroll-Animated" style: warm off-white pages, one bold accent and a dark "ink"
 * band for the pinned scroll sections.
 * - `tokens.colors` holds the base (background, text, borders, diet marker colours).
 * - COLOR_PRESETS hold the accent set. Pick one in site.json `theme.colorPreset`
 *   (saffron | leaf | berry). A preset overrides only the accent-related variables.
 * - Fonts: one import in ./fonts.ts.
 *
 * To add a preset: add its name to ./presets.ts and an entry to COLOR_PRESETS below.
 * Colours use OKLCH. Keep foreground/background pairs at WCAG AA contrast (4.5:1).
 */
import type { ColorPresetName } from "./presets";

type ColorScale = {
  background: string;
  foreground: string;
  card: string;
  "card-foreground": string;
  popover: string;
  "popover-foreground": string;
  primary: string;
  "primary-foreground": string;
  secondary: string;
  "secondary-foreground": string;
  muted: string;
  "muted-foreground": string;
  accent: string;
  "accent-foreground": string;
  destructive: string;
  "destructive-foreground": string;
  success: string;
  border: string;
  input: string;
  ring: string;
  /** Brand highlight used for eyebrows, stars, small accents. */
  highlight: string;
  /** Subtle tinted surface for alternating sections. */
  surface: string;
  /** WhatsApp button background + text/icon colour (keep 4.5:1 contrast: white text sits on it). */
  whatsapp: string;
  "whatsapp-foreground": string;
  /** Diet markers (FSSAI convention: green = veg, brown-red = non-veg, yellow = egg). Shared by all presets. */
  veg: string;
  "non-veg": string;
  egg: string;
  /** Dark "ink" band used by the pinned GSAP sections, with its text colour (keep 4.5:1). */
  ink: string;
  "ink-foreground": string;
};

/** The accent-related variables a colour preset sets. */
type AccentKeys =
  | "primary"
  | "primary-foreground"
  | "accent"
  | "accent-foreground"
  | "ring"
  | "highlight"
  | "surface"
  | "ink";

export type ColorPreset = {
  light: Pick<ColorScale, AccentKeys>;
  dark: Pick<ColorScale, AccentKeys>;
  og: Tokens["og"];
};

export type Tokens = {
  colors: { light: ColorScale; dark: ColorScale };
  radius: string;
  shadow: { light: Record<"sm" | "md" | "lg", string>; dark: Record<"sm" | "md" | "lg", string> };
  spacing: {
    /** Tailwind spacing unit (p-1 = 1 unit). */
    unit: string;
    /** Vertical padding of a default <Section>. */
    section: string;
    /** Vertical padding of a compact <Section size="sm">. */
    sectionSm: string;
    /** Max width of <Container>. */
    container: string;
    /** Horizontal padding of <Container>. */
    gutter: string;
    /** Height of the sticky header (used for scroll offsets). */
    header: string;
  };
  /** Social share image colours (hex/rgb only: the OG renderer has no oklch support). */
  og: { from: string; to: string; text: string };
  motion: {
    durationFast: string;
    durationBase: string;
    easing: string;
  };
};

export const tokens: Tokens = {
  colors: {
    light: {
      background: "oklch(0.985 0.008 85)",
      foreground: "oklch(0.22 0.025 50)",
      card: "oklch(1 0 0)",
      "card-foreground": "oklch(0.22 0.025 50)",
      popover: "oklch(1 0 0)",
      "popover-foreground": "oklch(0.22 0.025 50)",
      primary: "oklch(0.55 0.19 40)",
      "primary-foreground": "oklch(0.99 0 0)",
      secondary: "oklch(0.95 0.02 75)",
      "secondary-foreground": "oklch(0.28 0.04 50)",
      muted: "oklch(0.955 0.012 80)",
      "muted-foreground": "oklch(0.46 0.03 55)",
      accent: "oklch(0.94 0.04 70)",
      "accent-foreground": "oklch(0.3 0.06 45)",
      destructive: "oklch(0.55 0.21 27)",
      "destructive-foreground": "oklch(0.99 0 0)",
      success: "oklch(0.5 0.13 150)",
      border: "oklch(0.9 0.015 75)",
      input: "oklch(0.86 0.02 75)",
      ring: "oklch(0.6 0.18 45)",
      highlight: "oklch(0.52 0.17 40)",
      surface: "oklch(0.965 0.018 80)",
      whatsapp: "oklch(0.5 0.13 150)",
      "whatsapp-foreground": "oklch(1 0 0)",
      veg: "oklch(0.52 0.15 145)",
      "non-veg": "oklch(0.45 0.15 30)",
      egg: "oklch(0.72 0.15 85)",
      ink: "oklch(0.2 0.02 45)",
      "ink-foreground": "oklch(0.97 0.01 80)",
    },
    dark: {
      background: "oklch(0.17 0.015 50)",
      foreground: "oklch(0.96 0.01 80)",
      card: "oklch(0.21 0.02 50)",
      "card-foreground": "oklch(0.96 0.01 80)",
      popover: "oklch(0.21 0.02 50)",
      "popover-foreground": "oklch(0.96 0.01 80)",
      primary: "oklch(0.75 0.15 55)",
      "primary-foreground": "oklch(0.2 0.04 45)",
      secondary: "oklch(0.27 0.025 50)",
      "secondary-foreground": "oklch(0.96 0.01 80)",
      muted: "oklch(0.25 0.02 50)",
      "muted-foreground": "oklch(0.76 0.02 70)",
      accent: "oklch(0.3 0.04 50)",
      "accent-foreground": "oklch(0.96 0.01 80)",
      destructive: "oklch(0.7 0.19 22)",
      "destructive-foreground": "oklch(0.2 0.04 45)",
      success: "oklch(0.72 0.15 150)",
      border: "oklch(1 0 0 / 0.1)",
      input: "oklch(1 0 0 / 0.16)",
      ring: "oklch(0.75 0.15 55)",
      highlight: "oklch(0.8 0.13 60)",
      surface: "oklch(0.2 0.018 50)",
      whatsapp: "oklch(0.5 0.13 150)",
      "whatsapp-foreground": "oklch(1 0 0)",
      veg: "oklch(0.7 0.16 145)",
      "non-veg": "oklch(0.65 0.17 30)",
      egg: "oklch(0.8 0.15 85)",
      ink: "oklch(0.13 0.015 45)",
      "ink-foreground": "oklch(0.97 0.01 80)",
    },
  },
  radius: "1rem",
  shadow: {
    light: {
      sm: "0 1px 2px 0 oklch(0.22 0.025 50 / 0.06)",
      md: "0 6px 16px -4px oklch(0.22 0.025 50 / 0.12), 0 2px 4px -2px oklch(0.22 0.025 50 / 0.06)",
      lg: "0 24px 48px -12px oklch(0.22 0.025 50 / 0.22), 0 6px 12px -6px oklch(0.22 0.025 50 / 0.08)",
    },
    dark: {
      sm: "0 1px 2px 0 oklch(0 0 0 / 0.3)",
      md: "0 6px 16px -4px oklch(0 0 0 / 0.45)",
      lg: "0 24px 48px -12px oklch(0 0 0 / 0.55)",
    },
  },
  spacing: {
    unit: "0.25rem",
    section: "clamp(4rem, 10vw, 7.5rem)",
    sectionSm: "clamp(2.5rem, 5vw, 4rem)",
    container: "78rem",
    gutter: "clamp(1rem, 4vw, 2rem)",
    header: "4rem",
  },
  og: { from: "#7c2d12", to: "#ea580c", text: "#ffffff" },
  motion: {
    durationFast: "150ms",
    durationBase: "320ms",
    easing: "cubic-bezier(0.22, 1, 0.36, 1)",
  },
};

/**
 * Colour presets. Each sets the accent colour and the dark "ink" band of the pinned sections.
 * - saffron: warm saffron-orange. Restaurants, cloud kitchens, biryani, North Indian, food trucks.
 * - leaf:    fresh green. Juice bars, salad and healthy kitchens, farm produce, seed/fertiliser shops.
 * - berry:   deep berry red. Bakeries, cafes, dessert shops, pet cafes, event rentals.
 */
export const COLOR_PRESETS: Record<ColorPresetName, ColorPreset> = {
  saffron: {
    light: {
      primary: "oklch(0.55 0.19 40)",
      "primary-foreground": "oklch(0.99 0 0)",
      accent: "oklch(0.94 0.04 70)",
      "accent-foreground": "oklch(0.3 0.06 45)",
      ring: "oklch(0.6 0.18 45)",
      highlight: "oklch(0.52 0.17 40)",
      surface: "oklch(0.965 0.018 80)",
      ink: "oklch(0.2 0.02 45)",
    },
    dark: {
      primary: "oklch(0.75 0.15 55)",
      "primary-foreground": "oklch(0.2 0.04 45)",
      accent: "oklch(0.3 0.04 50)",
      "accent-foreground": "oklch(0.96 0.01 80)",
      ring: "oklch(0.75 0.15 55)",
      highlight: "oklch(0.8 0.13 60)",
      surface: "oklch(0.2 0.018 50)",
      ink: "oklch(0.13 0.015 45)",
    },
    og: { from: "#7c2d12", to: "#ea580c", text: "#ffffff" },
  },
  leaf: {
    light: {
      primary: "oklch(0.48 0.12 150)",
      "primary-foreground": "oklch(0.99 0 0)",
      accent: "oklch(0.94 0.04 140)",
      "accent-foreground": "oklch(0.3 0.06 150)",
      ring: "oklch(0.56 0.13 150)",
      highlight: "oklch(0.47 0.12 150)",
      surface: "oklch(0.97 0.015 130)",
      ink: "oklch(0.22 0.03 155)",
    },
    dark: {
      primary: "oklch(0.76 0.14 150)",
      "primary-foreground": "oklch(0.2 0.04 150)",
      accent: "oklch(0.29 0.04 150)",
      "accent-foreground": "oklch(0.96 0.01 140)",
      ring: "oklch(0.76 0.14 150)",
      highlight: "oklch(0.8 0.12 150)",
      surface: "oklch(0.2 0.02 150)",
      ink: "oklch(0.14 0.02 155)",
    },
    og: { from: "#14532d", to: "#16a34a", text: "#ffffff" },
  },
  berry: {
    light: {
      primary: "oklch(0.5 0.18 10)",
      "primary-foreground": "oklch(0.99 0 0)",
      accent: "oklch(0.95 0.03 20)",
      "accent-foreground": "oklch(0.32 0.08 10)",
      ring: "oklch(0.58 0.18 10)",
      highlight: "oklch(0.49 0.17 10)",
      surface: "oklch(0.97 0.014 30)",
      ink: "oklch(0.22 0.04 10)",
    },
    dark: {
      primary: "oklch(0.76 0.13 10)",
      "primary-foreground": "oklch(0.2 0.04 10)",
      accent: "oklch(0.3 0.05 10)",
      "accent-foreground": "oklch(0.96 0.01 20)",
      ring: "oklch(0.76 0.13 10)",
      highlight: "oklch(0.8 0.12 10)",
      surface: "oklch(0.2 0.02 10)",
      ink: "oklch(0.14 0.025 10)",
    },
    og: { from: "#831843", to: "#be123c", text: "#ffffff" },
  },
};

/** Base tokens with a colour preset applied. */
export function withPreset(preset: ColorPresetName, t: Tokens = tokens): Tokens {
  const p = COLOR_PRESETS[preset];
  return {
    ...t,
    colors: { light: { ...t.colors.light, ...p.light }, dark: { ...t.colors.dark, ...p.dark } },
    og: p.og,
  };
}

function declarations(vars: Record<string, string>): string {
  return Object.entries(vars)
    .map(([name, value]) => `--${name}:${value};`)
    .join("");
}

/** Serialise tokens (with a colour preset) to CSS custom properties for :root (light) and .dark. */
export function tokensToCss(preset: ColorPresetName, base: Tokens = tokens): string {
  const t = withPreset(preset, base);
  const shared = {
    radius: t.radius,
    "wt-spacing": t.spacing.unit,
    "wt-section": t.spacing.section,
    "wt-section-sm": t.spacing.sectionSm,
    "wt-container": t.spacing.container,
    "wt-gutter": t.spacing.gutter,
    "wt-header": t.spacing.header,
    "wt-duration-fast": t.motion.durationFast,
    "wt-duration-base": t.motion.durationBase,
    "wt-easing": t.motion.easing,
  };
  const shadows = (s: Tokens["shadow"]["light"]) => ({
    "wt-shadow-sm": s.sm,
    "wt-shadow-md": s.md,
    "wt-shadow-lg": s.lg,
  });

  return (
    `:root{color-scheme:light;${declarations({ ...shared, ...t.colors.light, ...shadows(t.shadow.light) })}}` +
    `.dark{color-scheme:dark;${declarations({ ...t.colors.dark, ...shadows(t.shadow.dark) })}}`
  );
}
