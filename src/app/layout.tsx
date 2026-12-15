import type { Metadata } from "next";

import "./globals.css";

import { CartBar } from "@/components/features/cart/cart-bar";
import { CartProvider, type CartConfig } from "@/components/features/cart/cart-provider";
import { CookieNotice } from "@/components/features/cookie-notice";
import { DemoBadge } from "@/components/features/demo-badge";
import { JsonLd } from "@/components/features/json-ld";
import { WhatsAppButton } from "@/components/features/whatsapp-button";
import { Footer } from "@/components/layout/footer";
import { Header } from "@/components/layout/header";
import { HeavyEffect } from "@/components/motion/heavy-effect";
import { MotionProvider } from "@/components/motion/motion-provider";
import { SmoothScrollProvider } from "@/components/motion/smooth-scroll-provider";
import { ThemeScript } from "@/components/theme/theme-script";
import { getLegalPages, getSite } from "@/lib/data";
import { localBusinessJsonLd, websiteJsonLd } from "@/lib/seo/json-ld";
import { rootMetadata } from "@/lib/seo/metadata";
import { OG_IMAGE_PATH } from "@/lib/seo/og";
import { whatsappHref } from "@/lib/site-utils";
import { fontVariables } from "@/theme/fonts";
import { tokensToCss } from "@/theme/tokens";

export async function generateMetadata(): Promise<Metadata> {
  return rootMetadata(await getSite());
}

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const [site, legalPages] = await Promise.all([getSite(), getLegalPages()]);
  const { ui, features } = site;
  const privacyPage = legalPages.find((page) => page.key === "privacy");
  const cartConfig: CartConfig = {
    businessName: site.business.name,
    whatsapp: site.contact.whatsapp,
    ordering: site.ordering,
    hours: site.contact.hours,
    timezone: site.contact.timezone,
    menuHref: "/menu",
    ui: { cart: ui.cart, diet: ui.diet, hours: ui.hours, close: ui.close, external: ui.externalLinkSuffix },
  };
  // The floating WhatsApp button and the phone cart bar share the bottom-right corner.
  const cartBar = features.cart;

  return (
    // suppressHydrationWarning: ThemeScript may change <html> before React hydrates.
    // data-lite: CSS turns reveal animations off (see globals.css); HeavyEffect reads the same flag.
    <html lang={site.locale} className={fontVariables} data-lite={features.lite ? "" : undefined} suppressHydrationWarning>
      <head>
        <ThemeScript site={site} />
        <style dangerouslySetInnerHTML={{ __html: tokensToCss(site.theme.colorPreset) }} />
        <noscript>
          <style>{"[data-reveal]{opacity:1!important;transform:none!important}"}</style>
        </noscript>
      </head>
      <body className="flex min-h-dvh flex-col">
        <a
          href="#main"
          className="sr-only z-50 rounded-md bg-background px-4 py-2 font-medium shadow-lg focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
        >
          {ui.skipToContent}
        </a>

        <MotionProvider lite={features.lite}>
          <CartProvider enabled={features.cart} config={cartConfig}>
            <Header site={site} />
            <main id="main" className="flex-1">
              {children}
            </main>
            <Footer site={site} legalPages={legalPages} />
            {cartBar ? <CartBar /> : null}
          </CartProvider>
          {/* Site-wide GSAP split-text headings: loads after the page is idle, never under lite / reduced motion. */}
          <HeavyEffect effect="splitHeadings" props={{}} poster={null} trigger="idle" />
        </MotionProvider>

        {features.whatsappButton ? <WhatsAppButton href={whatsappHref(site)} label={ui.whatsappAria} hideOnMobile={cartBar} /> : null}
        {site.demoBadge.enabled ? (
          <DemoBadge label={site.demoBadge.label} href={site.demoBadge.href} externalLabel={ui.externalLinkSuffix} aboveCallBar={false} />
        ) : null}
        {site.compliance.cookieNotice ? (
          <CookieNotice
            message={ui.cookie.message}
            acceptLabel={ui.cookie.accept}
            declineLabel={ui.cookie.decline}
            policyLabel={ui.cookie.policyLink}
            policyHref={privacyPage ? `/legal/${privacyPage.slug}` : null}
            aboveCallBar={cartBar}
          />
        ) : null}
        <SmoothScrollProvider enabled={features.smoothScroll && !features.lite} />
        <JsonLd data={[localBusinessJsonLd(site, new URL(OG_IMAGE_PATH, `${site.url}/`).toString()), websiteJsonLd(site)]} />
      </body>
    </html>
  );
}
