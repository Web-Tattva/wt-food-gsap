"use client";

import { createContext, useContext, type ReactNode } from "react";

type MotionSettings = {
  /** site.json features.lite: disables reveal animations, smooth scroll and heavy effects. */
  lite: boolean;
};

const MotionSettingsContext = createContext<MotionSettings>({ lite: false });

export function useMotionSettings(): MotionSettings {
  return useContext(MotionSettingsContext);
}

/**
 * Wraps the app once (root layout) so client components (HeavyEffect) can read the lite flag.
 * Reveal animations are CSS; GSAP scenes load through HeavyEffect only when allowed.
 */
export function MotionProvider({ lite, children }: MotionSettings & { children: ReactNode }) {
  return <MotionSettingsContext.Provider value={{ lite }}>{children}</MotionSettingsContext.Provider>;
}
