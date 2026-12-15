import type { Metadata } from "next";

import { JsonLd } from "@/components/features/json-ld";
import { MenuBrowser } from "@/components/features/menu-browser";
import { Container } from "@/components/primitives";
import { PageHeader } from "@/components/sections/page-header";
import { SectionList, sharedSections } from "@/components/sections/registry";
import { getMenu, getSite } from "@/lib/data";
import { breadcrumbJsonLd, menuJsonLd } from "@/lib/seo/json-ld";
import { pageMetadata } from "@/lib/seo/metadata";

const PATH = "/menu";

export async function generateMetadata(): Promise<Metadata> {
  const site = await getSite();
  const { seo } = site.pages.menu;
  return pageMetadata(site, { title: seo.title, description: seo.description, path: PATH });
}

export default async function MenuPage() {
  const [site, menu, shared] = await Promise.all([getSite(), getMenu(), sharedSections()]);
  const { ui } = site;
  const page = site.pages.menu;
  const crumbs = [
    { name: ui.home, path: "/" },
    { name: page.header.title, path: PATH },
  ];

  return (
    <>
      <PageHeader {...page.header} breadcrumbs={crumbs} breadcrumbLabel={ui.breadcrumb} />
      <SectionList
        order={page.sections}
        sections={{
          ...shared,
          menuBrowser: () => (
            <section aria-label={page.header.title} className="pb-section">
              <Container>
                <MenuBrowser
                  menu={menu}
                  ordering={{ currency: site.ordering.currency, locale: site.ordering.locale }}
                  ui={{ menu: ui.menu, diet: ui.diet, badges: ui.badges, cart: ui.cart, close: ui.close }}
                />
              </Container>
            </section>
          ),
        }}
      />
      <JsonLd data={[breadcrumbJsonLd(site, crumbs), menuJsonLd(site, menu, PATH)]} />
    </>
  );
}
