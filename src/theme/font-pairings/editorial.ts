import { Fraunces, Inter } from "next/font/google";

/** "editorial": Fraunces headings + Inter body. Bakeries, fine dining, caterers, farm produce. */
const body = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--wt-font-body",
});

const heading = Fraunces({
  subsets: ["latin"],
  display: "swap",
  weight: ["600", "700"],
  variable: "--wt-font-heading",
});

export const pairing = { name: "editorial", body, heading } as const;
