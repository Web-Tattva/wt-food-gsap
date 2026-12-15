import { CartButton } from "@/components/features/cart/cart-button";
import { ClosedBanner } from "@/components/features/closed-banner";
import { Button, Container, SmartLink } from "@/components/primitives";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import type { Site } from "@/lib/schema";
import { telHref } from "@/lib/site-utils";

import { MobileMenu } from "./mobile-menu";
import { NavLinks } from "./nav-links";
import { SiteLogo } from "./site-logo";

export function Header({ site }: { site: Site }) {
  const { ui, nav } = site;
  return (
    <header className="sticky top-0 z-40 border-b bg-background">
      <Container className="flex h-header items-center justify-between gap-3">
        <SiteLogo site={site} homeLabel={ui.home} preload />

        <nav aria-label={ui.menuTitle} className="hidden xl:block">
          <NavLinks links={nav.main} className="flex items-center gap-0.5" externalLabel={ui.externalLinkSuffix} />
        </nav>

        <div className="flex items-center gap-1">
          {site.features.themeToggle ? <ThemeToggle label={ui.toggleTheme} /> : null}
          <CartButton label={ui.cart.openAria} />
          <Button asChild className="ml-2 hidden h-10 rounded-full px-5 sm:inline-flex">
            <SmartLink href={nav.cta.href} externalLabel={ui.externalLinkSuffix}>
              {nav.cta.label}
            </SmartLink>
          </Button>
          <MobileMenu
            links={nav.main}
            cta={nav.cta}
            title={ui.menuTitle}
            openLabel={ui.openMenu}
            closeLabel={ui.closeMenu}
            externalLabel={ui.externalLinkSuffix}
            callLabel={ui.callNow}
            telHref={telHref(site.contact.phone)}
          />
        </div>
      </Container>
      {site.features.closedBanner ? (
        <ClosedBanner hours={site.contact.hours} timezone={site.contact.timezone} labels={ui.hours} days={ui.days} />
      ) : null}
    </header>
  );
}
