import type { Metadata } from "next";

import { DietMarker } from "@/components/features/diet-marker";
import { PrintButton } from "@/components/features/print-button";
import { QrCode } from "@/components/features/qr-code";
import { Container } from "@/components/primitives";
import { getMenu, getSite } from "@/lib/data";
import { fill, formatPrice } from "@/lib/money";
import { pageMetadata } from "@/lib/seo/metadata";
import { absoluteUrl, formatAddress } from "@/lib/site-utils";

const PATH = "/qr-menu";

export async function generateMetadata(): Promise<Metadata> {
  const site = await getSite();
  const { seo } = site.pages.qrMenu;
  return pageMetadata(site, { title: seo.title, description: seo.description, path: PATH });
}

/**
 * Printable one-page menu (A4) with a QR code that opens the online menu. Print styles in
 * globals.css hide everything but [data-print]. Text-only on purpose: fast and ink-friendly.
 */
export default async function QrMenuPage() {
  const [site, menu] = await Promise.all([getSite(), getMenu()]);
  const { ui, ordering } = site;
  const page = site.pages.qrMenu;
  const menuUrl = absoluteUrl(site, "/menu");
  const price = (n: number) => formatPrice(n, ordering.currency, ordering.locale);

  return (
    <div data-print="" className="bg-surface py-8 print:bg-white print:py-0">
      <Container className="max-w-4xl">
        <div className="mb-6 flex justify-end" data-no-print="">
          <PrintButton label={ui.qr.print} />
        </div>
        <article className="rounded-3xl bg-background p-6 shadow-sm sm:p-10 print:rounded-none print:p-0 print:shadow-none">
          <header className="flex flex-col gap-6 border-b pb-6 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-heading text-sm font-bold tracking-widest text-highlight uppercase">{site.business.name}</p>
              <h1 className="font-heading text-4xl font-extrabold">{page.header.title}</h1>
              {page.header.subtitle ? <p className="mt-1 text-muted-foreground">{page.header.subtitle}</p> : null}
              <p className="mt-2 text-sm">
                {site.contact.phone} · {formatAddress(site)}
              </p>
            </div>
            <div className="flex items-center gap-4 sm:flex-col sm:items-end sm:text-right">
              <QrCode value={menuUrl} label={fill(ui.qr.qrAlt, { url: menuUrl })} className="size-28 shrink-0 [&_svg]:size-full" />
              <div className="max-w-44 text-sm">
                <p className="font-semibold">{ui.qr.scanTitle}</p>
                <p className="text-muted-foreground print:hidden">{ui.qr.scanText}</p>
              </div>
            </div>
          </header>

          <div className="mt-6 columns-1 gap-10 sm:columns-2 print:columns-2">
            {menu.categories.map((category) => {
              const items = menu.items.filter((i) => i.category === category.slug);
              if (items.length === 0) return null;
              return (
                <section key={category.slug} className="mb-6 break-inside-avoid">
                  <h2 className="mb-2 border-b-2 border-primary pb-1 font-heading text-lg font-extrabold uppercase">{category.name}</h2>
                  <ul className="grid gap-2">
                    {items.map((item) => (
                      <li key={item.slug} className="flex items-baseline gap-2 text-sm">
                        <DietMarker diet={item.diet} label={ui.diet[item.diet]} className="size-3 translate-y-0.5" />
                        <span className="font-medium">{item.name}</span>
                        <span aria-hidden="true" className="flex-1 border-b border-dotted border-muted-foreground/40" />
                        <span className="font-semibold tabular-nums">{price(item.price)}</span>
                      </li>
                    ))}
                  </ul>
                </section>
              );
            })}
          </div>
          {page.note ? <p className="mt-4 border-t pt-4 text-xs text-muted-foreground">{page.note}</p> : null}
        </article>
      </Container>
    </div>
  );
}
