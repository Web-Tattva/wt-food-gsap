"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState, type ComponentType, type ReactNode } from "react";

import { useMotionSettings } from "./motion-provider";

/**
 * Gate for heavy effects (GSAP scroll scenes, background video, 3D...).
 *
 * The poster (the server-rendered, fully usable static version) is always shown first.
 * The effect's code is only downloaded and mounted when ALL of these hold:
 * - site.json features.lite is false,
 * - the visitor does not prefer reduced motion,
 * - the visitor has not turned on data saver (navigator.connection.saveData),
 * - trigger "visible" (default): the poster has scrolled near the viewport;
 *   trigger "idle": the page has loaded and the browser is idle (site-wide effects).
 * Otherwise the poster stays: that is the fallback.
 *
 * GSAP effects do not draw anything themselves: they receive `root` (the wrapper
 * element around the poster) and animate the poster's own markup, then revert it on
 * unmount. Keep the poster complete without JavaScript.
 *
 * Effects are registered below with next/dynamic so each lives in its own chunk
 * (GSAP itself is shared between them). Add a new effect: create it in ./effects/,
 * add it to EFFECTS and EffectProps, render <HeavyEffect effect="name" props={...} poster={...} />.
 */
const EFFECTS = {
  video: dynamic(() => import("./effects/ambient-video").then((m) => m.AmbientVideo), { ssr: false }),
  splitHeadings: dynamic(() => import("./effects/split-headings").then((m) => m.SplitHeadings), { ssr: false }),
  flyToCart: dynamic(() => import("./effects/fly-to-cart").then((m) => m.FlyToCart), { ssr: false }),
  pinnedCategories: dynamic(() => import("./effects/pinned-categories").then((m) => m.PinnedCategories), {
    ssr: false,
  }),
};

export type EffectRootProps = { root: HTMLElement };

type EffectProps = {
  video: { src: string; poster: string; label?: string };
  splitHeadings: Record<string, never>;
  flyToCart: Record<string, never>;
  pinnedCategories: Record<string, never>;
};

type HeavyEffectProps<K extends keyof typeof EFFECTS> = {
  effect: K;
  props: EffectProps[K];
  poster: ReactNode;
  className?: string;
  trigger?: "visible" | "idle";
};

function motionAllowed(lite: boolean): boolean {
  if (lite) return false;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  return !connection?.saveData;
}

export function HeavyEffect<K extends keyof typeof EFFECTS>({
  effect,
  props,
  poster,
  className,
  trigger = "visible",
}: HeavyEffectProps<K>) {
  const { lite } = useMotionSettings();
  const ref = useRef<HTMLDivElement>(null);
  const [root, setRoot] = useState<HTMLElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || !motionAllowed(lite)) return;

    if (trigger === "idle") {
      let idleId: number | undefined;
      const start = () => {
        const ric = window.requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 300));
        idleId = ric(() => setRoot(el), { timeout: 2500 });
      };
      if (document.readyState === "complete") start();
      else window.addEventListener("load", start, { once: true });
      return () => {
        window.removeEventListener("load", start);
        if (idleId !== undefined) (window.cancelIdleCallback ?? window.clearTimeout)(idleId);
      };
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setRoot(el);
          observer.disconnect();
        }
      },
      { rootMargin: "300px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [lite, trigger]);

  const Effect = EFFECTS[effect] as unknown as ComponentType<Record<string, unknown> & EffectRootProps>;
  return (
    <div ref={ref} className={className} style={{ position: "relative" }}>
      {poster}
      {root ? <Effect {...(props as Record<string, unknown>)} root={root} /> : null}
    </div>
  );
}
