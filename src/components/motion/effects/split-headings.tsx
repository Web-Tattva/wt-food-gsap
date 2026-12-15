"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

import { gsap, ScrollTrigger, SplitText } from "./gsap";

/**
 * Site-wide split-text headings. Mounted once in the root layout (HeavyEffect trigger "idle").
 * Every element with [data-split] that is still BELOW the fold is split into words and
 * characters, which rise into place as it scrolls into view. Headings already on screen
 * are left alone, so nothing visible ever blinks and LCP is untouched.
 * Re-scans after every client-side navigation. SplitText keeps an aria-label with the
 * full text for screen readers.
 */
export function SplitHeadings() {
  const pathname = usePathname();

  useEffect(() => {
    let ctx: gsap.Context | undefined;
    // Wait a frame so the new page's DOM is in place after a navigation.
    const frame = requestAnimationFrame(() => {
      ctx = gsap.context(() => {
        const targets = [...document.querySelectorAll<HTMLElement>("[data-split]")].filter(
          (el) => el.getBoundingClientRect().top > window.innerHeight,
        );
        for (const el of targets) {
          SplitText.create(el, {
            type: "words,chars",
            mask: "words",
            autoSplit: true,
            onSplit: (self) =>
              gsap.from(self.chars, {
                yPercent: 110,
                duration: 0.7,
                ease: "power4.out",
                stagger: { amount: 0.35 },
                scrollTrigger: { trigger: el, start: "top 88%", once: true },
              }),
          });
        }
        ScrollTrigger.refresh();
      });
    });
    return () => {
      cancelAnimationFrame(frame);
      ctx?.revert();
    };
  }, [pathname]);

  return null;
}
