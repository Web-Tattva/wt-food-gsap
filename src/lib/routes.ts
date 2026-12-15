/**
 * Static routes of the site. Used by the sitemap and by `pnpm validate` to check that
 * nav/footer links point at real pages. When a niche adds a page, add its path here.
 */
export const STATIC_ROUTES = [
  "/",
  "/menu",
  "/offers",
  "/reserve",
  "/about",
  "/gallery",
  "/locations",
  "/contact",
  "/qr-menu",
] as const;

/** Menu page with a dish's quick view open. */
export const dishPath = (slug: string) => `/menu?dish=${encodeURIComponent(slug)}`;

/**
 * Static export refuses a dynamic route whose generateStaticParams() returns [].
 * When a list is empty we emit this one placeholder slug instead; the page calls
 * notFound() for it and scripts/postbuild.ts deletes the generated folder.
 */
export const EMPTY_STATIC_PARAM = "__empty";

export function slugParams(slugs: string[]): { slug: string }[] {
  return slugs.length > 0 ? slugs.map((slug) => ({ slug })) : [{ slug: EMPTY_STATIC_PARAM }];
}
