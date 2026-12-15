import { HeavyEffect } from "@/components/motion/heavy-effect";
import { Container, Heading, Icon, Image } from "@/components/primitives";
import { fill } from "@/lib/money";
import type { Blocks, MenuCategory } from "@/lib/schema";

import type { SectionBaseProps } from "./types";

type MenuCategoriesSectionProps = SectionBaseProps & {
  copy: Blocks["menuCategories"];
  categories: (MenuCategory & { count: number })[];
  /** Link for a category, e.g. /menu#cat-biryani. */
  hrefFor: (slug: string) => string;
};

/**
 * Pinned menu categories on a dark band. With motion allowed (GSAP effect
 * "pinnedCategories") the section pins and the category panels slide sideways as you
 * scroll. The poster is a native swipeable row with scroll snap: fully usable without JS.
 */
export function MenuCategoriesSection({ copy, categories, hrefFor, id }: MenuCategoriesSectionProps) {
  if (categories.length === 0) return null;
  const poster = (
    <div data-pc-stage="" className="flex min-h-dvh flex-col justify-center gap-8 bg-ink py-section-sm text-ink-foreground lg:gap-12">
      <Container className="flex w-full flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="flex max-w-2xl flex-col gap-3">
          {copy.eyebrow ? <p className="text-sm font-semibold tracking-wider text-primary uppercase">{copy.eyebrow}</p> : null}
          <Heading id={id} level={2} className="text-4xl sm:text-5xl" data-split="">
            {copy.title}
          </Heading>
          {copy.subtitle ? <p className="text-lg opacity-75">{copy.subtitle}</p> : null}
        </div>
        <div aria-hidden="true" className="h-1 w-full max-w-60 overflow-hidden rounded-full bg-ink-foreground/15">
          <div data-pc-progress="" className="h-full origin-left rounded-full bg-primary" />
        </div>
      </Container>
      <div data-pc-viewport="" className="wt-scroll-x snap-x snap-mandatory overflow-x-auto scroll-px-gutter">
        <ol data-pc-track="" className="flex w-max gap-4 px-gutter sm:gap-6 lg:pl-[max(var(--wt-gutter),calc((100vw-var(--wt-container))/2+var(--wt-gutter)))]">
          {categories.map((category, i) => (
            <li key={category.slug} className="w-[78vw] max-w-[26rem] shrink-0 snap-start sm:w-[24rem]">
              <a
                href={hrefFor(category.slug)}
                className="group relative flex aspect-[4/5] flex-col justify-end overflow-hidden rounded-[2rem] bg-ink-foreground/5 p-6"
              >
                <div className="absolute inset-0 overflow-hidden">
                  <Image
                    image={category.image}
                    sizes="(min-width: 640px) 384px, 78vw"
                    data-pc-img=""
                    className="h-full w-[116%] max-w-none -translate-x-[8%] object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/50 to-transparent" />
                </div>
                <div className="relative flex flex-col gap-2">
                  <span className="font-heading text-sm font-bold text-primary tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                  <h3 className="font-heading text-3xl font-extrabold">{category.name}</h3>
                  <p className="line-clamp-2 text-sm opacity-80">{category.description}</p>
                  <span className="mt-2 inline-flex items-center gap-2 text-sm font-semibold">
                    {fill(copy.dishCount, { count: category.count })} · {copy.cta}
                    <Icon name="arrow-right" className="size-4 transition-transform group-hover:translate-x-1" />
                  </span>
                </div>
              </a>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
  return (
    <section aria-labelledby={id} className="overflow-x-clip bg-ink">
      <HeavyEffect effect="pinnedCategories" props={{}} poster={poster} />
    </section>
  );
}
