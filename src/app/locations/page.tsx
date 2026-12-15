import type { Metadata } from "next";

import { JsonLd } from "@/components/features/json-ld";
import { LocationsSection } from "@/components/sections/locations-section";
import { PageHeader } from "@/components/sections/page-header";
import { SectionList, sharedSections } from "@/components/sections/registry";
import { getLocations, getSite } from "@/lib/data";
import { breadcrumbJsonLd } from "@/lib/seo/json-ld";
import { pageMetadata } from "@/lib/seo/metadata";

const PATH = "/locations";

export async function generateMetadata(): Promise<Metadata> {
  const site = await getSite();
  const { seo } = site.pages.locations;
  return pageMetadata(site, { title: seo.title, description: seo.description, path: PATH });
}

export default async function LocationsPage() {
  const [site, locations, shared] = await Promise.all([getSite(), getLocations(), sharedSections()]);
  const { ui } = site;
  const page = site.pages.locations;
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
          locationList: (ctx) => <LocationsSection {...ctx} locations={locations} ui={ui} detailed />,
        }}
      />
      <JsonLd data={breadcrumbJsonLd(site, crumbs)} />
    </>
  );
}
