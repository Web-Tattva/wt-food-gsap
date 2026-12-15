"use client";

import { useEffect } from "react";

import type { EffectRootProps } from "../heavy-effect";
import { gsap, ScrollTrigger } from "./gsap";

/**
 * Signature moment: as the visitor scrolls, each dish photo flies along an arc into the
 * cart panel, its line appears in the cart, and the count and running total tick up.
 * The section is pinned while this plays when it fits the screen (tablet and up); on
 * phones and short screens it plays as the section scrolls past instead.
 *
 * Works on the markup of <FlyToCartSection> (the poster), via data attributes:
 *   [data-ftc-stage]   element that is pinned
 *   [data-ftc-dish]    one per dish, contains [data-ftc-img]
 *   [data-ftc-target]  where the photos land (cart icon)
 *   [data-ftc-line]    cart line per dish (same order), with data-running="₹…" (formatted running total)
 *   [data-ftc-count] / [data-ftc-total]  text updated as dishes land; data-zero holds the empty value
 * Without this effect (lite, reduced motion) the poster simply shows the full combo.
 */
export function FlyToCart({ root }: EffectRootProps) {
  useEffect(() => {
    const stage = root.querySelector<HTMLElement>("[data-ftc-stage]");
    const target = root.querySelector<HTMLElement>("[data-ftc-target]");
    const dishes = [...root.querySelectorAll<HTMLElement>("[data-ftc-dish]")];
    const lines = [...root.querySelectorAll<HTMLElement>("[data-ftc-line]")];
    const count = root.querySelector<HTMLElement>("[data-ftc-count]");
    const total = root.querySelector<HTMLElement>("[data-ftc-total]");
    if (!stage || !target || dishes.length === 0) return;

    const finalCount = count?.textContent ?? "";
    const finalTotal = total?.textContent ?? "";
    const clones: HTMLElement[] = [];

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add({ wide: "(min-width: 768px)" }, (context) => {
        // Pin only when the whole stage fits on screen; otherwise play while it scrolls past.
        const fits = Boolean(context.conditions?.wide) && stage.offsetHeight <= window.innerHeight + 2;
        // Clones of the photos fly; the originals stay in the cards.
        const flyers = dishes.map((dish) => {
          const img = dish.querySelector<HTMLElement>("[data-ftc-img]") ?? dish;
          const clone = img.cloneNode(true) as HTMLElement;
          clone.setAttribute("aria-hidden", "true");
          Object.assign(clone.style, { position: "absolute", margin: "0", pointerEvents: "none", zIndex: "20", opacity: "0" });
          stage.appendChild(clone);
          clones.push(clone);
          return { img, clone };
        });

        // Position clones over their source and measure the flight path (re-run on refresh).
        const place = () => {
          const s = stage.getBoundingClientRect();
          for (const { img, clone } of flyers) {
            const r = img.getBoundingClientRect();
            Object.assign(clone.style, {
              left: `${r.left - s.left}px`,
              top: `${r.top - s.top}px`,
              width: `${r.width}px`,
              height: `${r.height}px`,
            });
          }
        };
        place();
        const delta = (i: number) => {
          const t = target.getBoundingClientRect();
          const r = flyers[i]!.img.getBoundingClientRect();
          return { x: t.left + t.width / 2 - (r.left + r.width / 2), y: t.top + t.height / 2 - (r.top + r.height / 2) };
        };

        gsap.set(lines, { autoAlpha: 0, x: 24 });
        gsap.set(dishes, { "--ftc-added": 0 });
        if (count) count.textContent = "0";
        if (total) total.textContent = total.dataset.zero ?? "";

        const landTimes: number[] = [];
        const landed = (time: number) => landTimes.filter((t) => time >= t).length;
        const tl = gsap.timeline({
          defaults: { ease: "power2.inOut" },
          scrollTrigger: {
            trigger: fits ? stage : root,
            start: fits ? "top top" : "top 75%",
            end: fits ? `+=${dishes.length * 70}%` : "bottom 40%",
            pin: fits ? stage : false,
            scrub: 0.6,
            invalidateOnRefresh: true,
            onRefresh: place,
          },
          onUpdate() {
            const n = landed(tl.time());
            if (count) count.textContent = String(n);
            if (total) total.textContent = n === 0 ? (total.dataset.zero ?? "") : (lines[n - 1]?.dataset.running ?? finalTotal);
          },
        });

        flyers.forEach(({ clone }, i) => {
          const at = i * 1.1;
          tl.set(clone, { opacity: 1 }, at)
            .to(clone, { x: () => delta(i).x, duration: 1, ease: "power1.in" }, at)
            .to(clone, { y: () => delta(i).y, duration: 1, ease: "back.in(1.4)" }, at)
            .to(clone, { scale: 0.15, rotation: i % 2 ? 18 : -18, borderRadius: "50%", duration: 1 }, at)
            .set(clone, { opacity: 0 }, at + 1)
            .to(dishes[i]!, { "--ftc-added": 1, duration: 0.3 }, at + 0.2)
            .to(lines[i] ?? {}, { autoAlpha: 1, x: 0, duration: 0.3, ease: "back.out(2)" }, at + 1)
            .fromTo(target, { scale: 1 }, { scale: 1.25, duration: 0.15, yoyo: true, repeat: 1 }, at + 1);
          landTimes.push(at + 1);
        });
        tl.to({}, { duration: 0.5 }); // hold the full cart for a moment before unpinning

        return () => {
          for (const c of clones.splice(0)) c.remove();
        };
      });
      ScrollTrigger.sort();
      ScrollTrigger.refresh();
    }, root);

    return () => {
      ctx.revert();
      for (const c of clones.splice(0)) c.remove();
      if (count) count.textContent = finalCount;
      if (total) total.textContent = finalTotal;
    };
  }, [root]);

  return null;
}
