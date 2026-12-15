import { OfferCode } from "@/components/features/offer-code";
import { Reveal } from "@/components/motion/reveal";
import { Badge, Button, Image, Section, SectionHeading, SmartLink } from "@/components/primitives";
import { fill, formatPrice } from "@/lib/money";
import type { Offer, Ordering, SectionCopy, UiStrings } from "@/lib/schema";
import { cn } from "@/lib/utils";

import type { SectionBaseProps, ViewAllLink } from "./types";
import { ViewAll } from "./view-all";

type OffersSectionProps = SectionBaseProps & {
  /** Omit copy to render the list without a heading (offers page). */
  copy?: SectionCopy;
  offers: Offer[];
  ordering: Pick<Ordering, "currency" | "locale">;
  labels: UiStrings["offers"];
  sampleLabel: string;
  /** Where "Order now" goes (the menu). */
  orderHref: string;
  /** Show terms (offers page). */
  detailed?: boolean;
  viewAll?: ViewAllLink;
};

/** Offer cards: loud highlight, title, code with copy button, validity and (optionally) terms. */
export function OffersSection({ copy, offers, ordering, labels, sampleLabel, orderHref, detailed, viewAll, tone, id }: OffersSectionProps) {
  if (offers.length === 0) return null;
  return (
    <Section tone={tone} aria-labelledby={copy ? id : undefined}>
      {copy ? <SectionHeading id={id} {...copy} /> : null}
      <ul className={cn("grid gap-5", detailed ? "md:grid-cols-2" : "md:grid-cols-3")}>
        {offers.map((offer, i) => (
          <li key={offer.slug}>
            <Reveal className="h-full">
              <article className={cn("flex h-full flex-col overflow-hidden rounded-3xl border bg-card shadow-sm", i === 0 && !detailed && "md:bg-ink md:text-ink-foreground")}>
                {offer.image && detailed ? (
                  <Image image={offer.image} sizes="(min-width: 768px) 50vw, 100vw" className="aspect-[2/1] h-auto w-full object-cover" />
                ) : null}
                <div className="flex flex-1 flex-col gap-3 p-6">
                  <div className="flex items-start justify-between gap-3">
                    <p className="font-heading text-4xl leading-none font-extrabold text-primary">{offer.highlight}</p>
                    {offer.sample ? <Badge variant="secondary">{sampleLabel}</Badge> : null}
                  </div>
                  <h3 className="font-heading text-xl font-bold">{offer.title}</h3>
                  <p className="opacity-80">{offer.summary}</p>
                  <p className="text-sm opacity-70">
                    {offer.validity}
                    {offer.minOrder ? ` · ${fill(labels.minOrder, { amount: formatPrice(offer.minOrder, ordering.currency, ordering.locale) })}` : null}
                  </p>
                  {detailed && offer.terms.length > 0 ? (
                    <details className="text-sm">
                      <summary className="cursor-pointer py-2 font-medium">{labels.terms}</summary>
                      <ul className="list-disc pl-5 text-muted-foreground">
                        {offer.terms.map((t) => (
                          <li key={t}>{t}</li>
                        ))}
                      </ul>
                    </details>
                  ) : null}
                  <div className="mt-auto flex flex-wrap items-center gap-3 pt-2 text-foreground">
                    {offer.code ? <OfferCode code={offer.code} codeLabel={labels.code} copyLabel={labels.copy} copiedLabel={labels.copied} /> : null}
                    {detailed ? (
                      <Button asChild className="h-11 rounded-full px-5">
                        <SmartLink href={orderHref}>{labels.apply}</SmartLink>
                      </Button>
                    ) : null}
                  </div>
                </div>
              </article>
            </Reveal>
          </li>
        ))}
      </ul>
      <ViewAll link={viewAll} />
    </Section>
  );
}
