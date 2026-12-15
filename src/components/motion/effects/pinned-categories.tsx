"use client";

import { useEffect } from "react";

import type { EffectRootProps } from "../heavy-effect";
import { gsap, ScrollTrigger } from "./gsap";

/**
 * Pinned menu categories: the section pins and the row of category panels slides
 * sideways as the visitor scrolls down, with a progress bar and a slight photo parallax.
 *
 * Works on the markup of <MenuCategoriesSection> (the poster), via data attributes:
 *   [data-pc-stage]     element that is pinned (fills the screen)
 *   [data-pc-viewport]  the horizontally scrollable row (native swipe without this effect)
 *   [data-pc-track]     the list inside it
 *   [data-pc-img]       photos to parallax
 *   [data-pc-progress]  bar scaled 0 → 1
 */
export function PinnedCategories({ root }: EffectRootProps) {
  useEffect(() => {
    const stage = root.querySelector<HTMLElement>("[data-pc-stage]");
    const viewport = root.querySelector<HTMLElement>("[data-pc-viewport]");
    const track = root.querySelector<HTMLElement>("[data-pc-track]");
    if (!stage || !viewport || !track) return;
    const progress = root.querySelector<HTMLElement>("[data-pc-progress]");
    const images = root.querySelectorAll<HTMLElement>("[data-pc-img]");

    const ctx = gsap.context(() => {
      const distance = () => Math.max(0, track.scrollWidth - viewport.clientWidth);
      if (distance() < 40) return;
      viewport.scrollLeft = 0;
      gsap.set(viewport, { overflow: "hidden" });

      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: stage,
          start: "top top",
          end: () => `+=${distance()}`,
          pin: true,
          scrub: 0.5,
          invalidateOnRefresh: true,
        },
      });
      tl.to(track, { x: () => -distance() }, 0);
      if (progress) tl.fromTo(progress, { scaleX: 0 }, { scaleX: 1 }, 0);
      if (images.length) tl.fromTo(images, { xPercent: -8 }, { xPercent: 8 }, 0);

      ScrollTrigger.sort();
      ScrollTrigger.refresh();
    }, root);

    return () => ctx.revert();
  }, [root]);

  return null;
}
