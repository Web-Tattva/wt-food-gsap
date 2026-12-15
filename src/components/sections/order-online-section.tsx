import { AggregatorLinks } from "@/components/features/aggregator-links";
import { Container } from "@/components/primitives";
import type { Ordering, SectionCopy } from "@/lib/schema";
import { cn } from "@/lib/utils";

import type { SectionBaseProps } from "./types";

/** Compact band with the delivery-app buttons (Swiggy, Zomato...). Renders nothing without platforms. */
export function OrderOnlineSection({
  copy,
  platforms,
  externalLabel,
  tone,
  id,
}: SectionBaseProps & { copy: SectionCopy; platforms: Ordering["platforms"]; externalLabel: string }) {
  if (platforms.length === 0) return null;
  return (
    <section aria-labelledby={id} className={cn("py-section-sm", tone === "surface" && "bg-surface")}>
      <Container className="flex flex-col items-start gap-5 rounded-3xl border bg-card p-6 sm:p-8 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2 id={id} className="font-heading text-2xl font-bold">
            {copy.title}
          </h2>
          {copy.subtitle ? <p className="mt-1 text-muted-foreground">{copy.subtitle}</p> : null}
        </div>
        <AggregatorLinks platforms={platforms} externalLabel={externalLabel} />
      </Container>
    </section>
  );
}
