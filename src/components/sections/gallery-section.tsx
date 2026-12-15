import { Section, SectionHeading } from "@/components/primitives";
import type { GalleryItem, SectionCopy } from "@/lib/schema";

import { GalleryGrid } from "./gallery-grid";
import type { SectionBaseProps, ViewAllLink } from "./types";
import { ViewAll } from "./view-all";

type GallerySectionProps = SectionBaseProps & {
  /** Omit copy on the gallery page (the page header is the title). */
  copy?: SectionCopy;
  items: GalleryItem[];
  closeLabel: string;
  /** Teaser: bento layout with the first 5 photos. */
  teaser?: boolean;
  viewAll?: ViewAllLink;
};

export function GallerySection({ copy, items, closeLabel, teaser, viewAll, tone, id }: GallerySectionProps) {
  if (items.length === 0) return null;
  return (
    <Section tone={tone} aria-labelledby={copy ? id : undefined}>
      {copy ? <SectionHeading id={id} {...copy} /> : null}
      <GalleryGrid items={teaser ? items.slice(0, 5) : items} closeLabel={closeLabel} bento={teaser} />
      {teaser && items.length > 5 ? <ViewAll link={viewAll} /> : null}
    </Section>
  );
}
