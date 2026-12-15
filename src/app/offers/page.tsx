import type { Metadata } from "next";

import { JsonLd } from "@/components/features/json-ld";
import { OffersSection } from "@/components/sections/offers-section";
import { PageHeader } from "@/components/sections/page-header";
import { SectionList, sharedSections } from "@/components/sections/registry";
import { getOffers, getSite } from "@/lib/data";
import { breadcrumbJsonLd } from "@/lib/seo/json-ld";
import { pageMetadata } from "@/lib/seo/metadata";

const PATH = "/offers";

export async function generateMetadata(): Promise<Metadata> {
  const site = await getSite();
  const { seo } = site.pages.offers;
  return pageMetadata(site, { title: seo.title, description: seo.description, path: PATH });
}

export default async function OffersPage() {
  const [site, offers, shared] = await Promise.all([getSite(), getOffers(), sharedSections()]);
  const { ui } = site;
  const page = site.pages.offers;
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
          offerList: (ctx) => (
            <OffersSection
              {...ctx}
              offers={offers}
              ordering={site.ordering}
              labels={ui.offers}
              sampleLabel={ui.sampleBadge}
              orderHref="/menu"
              detailed
            />
          ),
        }}
      />
      <JsonLd data={breadcrumbJsonLd(site, crumbs)} />
    </>
  );
}
