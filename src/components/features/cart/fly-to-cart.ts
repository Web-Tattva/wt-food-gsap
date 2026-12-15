/**
 * Add-to-cart micro-animation: a copy of the dish photo arcs into the header cart button.
 * Web Animations API only (no GSAP), a few hundred bytes. Skipped under lite mode and
 * prefers-reduced-motion. Client-only.
 */
import { CART_TARGET_ATTR } from "@/lib/paths";

export function flyToCart(source: Element | null): void {
  if (!source) return;
  if (document.documentElement.hasAttribute("data-lite")) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const targets = [...document.querySelectorAll<HTMLElement>(`[${CART_TARGET_ATTR}]`)];
  const target = targets.find((t) => t.getBoundingClientRect().width > 0);
  if (!target) return;

  const from = source.getBoundingClientRect();
  const to = target.getBoundingClientRect();
  if (from.width === 0) return;

  const size = Math.min(from.width, from.height, 120);
  const ghost = source.cloneNode(true) as HTMLElement;
  ghost.setAttribute("aria-hidden", "true");
  Object.assign(ghost.style, {
    position: "fixed",
    left: `${from.left + from.width / 2 - size / 2}px`,
    top: `${from.top + from.height / 2 - size / 2}px`,
    width: `${size}px`,
    height: `${size}px`,
    margin: "0",
    borderRadius: "9999px",
    overflow: "hidden",
    zIndex: "60",
    pointerEvents: "none",
    objectFit: "cover",
  });
  document.body.appendChild(ghost);

  const dx = to.left + to.width / 2 - (from.left + from.width / 2);
  const dy = to.top + to.height / 2 - (from.top + from.height / 2);
  const animation = ghost.animate(
    [
      { transform: "translate(0, 0) scale(1)", opacity: 1 },
      { transform: `translate(${dx * 0.5}px, ${dy * 0.5 - 80}px) scale(0.6)`, opacity: 1, offset: 0.55 },
      { transform: `translate(${dx}px, ${dy}px) scale(0.15)`, opacity: 0.6 },
    ],
    { duration: 650, easing: "cubic-bezier(0.5, 0, 0.75, 0)" },
  );
  animation.onfinish = () => ghost.remove();
  animation.oncancel = () => ghost.remove();
}
