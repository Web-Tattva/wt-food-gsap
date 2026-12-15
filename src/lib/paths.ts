/**
 * Tiny path helpers and shared constants safe for client components.
 * Keep this file free of imports: anything imported here ships to every page.
 */

/** Normalise a pathname for active-link comparisons ("/about/" == "/about"). */
export function normalizePath(path: string): string {
  if (path === "/") return "/";
  return path.replace(/\/+$/, "") || "/";
}

/** localStorage key of the cart (CartProvider). */
export const CART_STORAGE_KEY = "wt-cart-v1";

/** Query parameter that opens a dish's quick view on /menu (e.g. /menu?dish=paneer-tikka). */
export const DISH_PARAM = "dish";

/** Event the header cart button listens to, so "fly to cart" animations can land on it. */
export const CART_TARGET_ATTR = "data-cart-target";
