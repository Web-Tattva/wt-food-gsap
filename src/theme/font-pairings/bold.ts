import { Bricolage_Grotesque, DM_Sans } from "next/font/google";

/** "bold": Bricolage Grotesque headings + DM Sans body. Loud, modern food brands, cloud kitchens, cafes. */
const body = DM_Sans({
  subsets: ["latin"],
  display: "swap",
  variable: "--wt-font-body",
});

const heading = Bricolage_Grotesque({
  subsets: ["latin"],
  display: "swap",
  weight: ["600", "700", "800"],
  variable: "--wt-font-heading",
});

export const pairing = { name: "bold", body, heading } as const;
