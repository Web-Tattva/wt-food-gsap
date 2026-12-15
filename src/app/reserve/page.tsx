import type { Metadata } from "next";

import { JsonLd } from "@/components/features/json-ld";
import { PageHeader } from "@/components/sections/page-header";
import { SectionList, sharedSections } from "@/components/sections/registry";
import { ReserveSection } from "@/components/sections/reserve-section";
import { getLegalPages, getSite } from "@/lib/data";
import { breadcrumbJsonLd } from "@/lib/seo/json-ld";
import { pageMetadata } from "@/lib/seo/metadata";

const PATH = "/reserve";

export async function generateMetadata(): Promise<Metadata> {
  const site = await getSite();
  const { seo } = site.pages.reserve;
  return pageMetadata(site, { title: seo.title, description: seo.description, path: PATH });
}

export default async function ReservePage() {
  const [site, legalPages, shared] = await Promise.all([getSite(), getLegalPages(), sharedSections()]);
  const privacy = legalPages.find((p) => p.key === "privacy");
  const { ui } = site;
  const page = site.pages.reserve;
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
          reserveForm: (ctx) => (
            <ReserveSection
              {...ctx}
              copy={page.form}
              aside={page.aside}
              form={{
                copy: ui.reserve,
                form: ui.form,
                privacy: { label: ui.cookie.policyLink, href: privacy ? `/legal/${privacy.slug}` : null },
                endpoint: site.forms.endpoint,
              }}
            />
          ),
        }}
      />
      <JsonLd data={breadcrumbJsonLd(site, crumbs)} />
    </>
  );
}
