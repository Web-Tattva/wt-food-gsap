import { AggregatorLinks } from "@/components/features/aggregator-links";
import { Button, Container, Heading, Icon, Image, SmartLink } from "@/components/primitives";
import type { Ordering, Site } from "@/lib/schema";

type HeroSectionProps = {
  hero: Site["pages"]["home"]["hero"];
  platforms: Ordering["platforms"];
  externalLabel: string;
};

/**
 * Home hero: big headline, two CTAs, highlight chips, delivery-app buttons and a large
 * dish photo (the LCP image, preloaded). Deliberately NOT animated: the headline and
 * photo paint immediately; GSAP motion starts below the fold.
 */
export function HeroSection({ hero, platforms, externalLabel }: HeroSectionProps) {
  return (
    <section className="relative overflow-hidden bg-surface" aria-labelledby="hero-title">
      <Container className="grid items-center gap-10 py-10 sm:py-14 lg:grid-cols-[1.1fr_1fr] lg:gap-12 lg:py-20">
        <div className="flex flex-col items-start gap-5">
          {hero.eyebrow ? (
            <p className="inline-flex items-center gap-2 rounded-full bg-background px-3 py-1.5 text-xs font-semibold text-highlight shadow-sm sm:text-sm">
              <Icon name="chef-hat" className="size-4" />
              {hero.eyebrow}
            </p>
          ) : null}
          <Heading id="hero-title" level={1} className="text-[2.6rem] leading-[0.98] font-extrabold tracking-tight sm:text-6xl lg:text-7xl">
            {hero.title}
          </Heading>
          <p className="max-w-xl text-base text-muted-foreground sm:text-lg">{hero.subtitle}</p>
          <div className="flex w-full flex-wrap gap-3 sm:w-auto">
            <Button asChild size="lg" className="h-13 flex-1 rounded-full px-7 text-base sm:flex-none">
              <SmartLink href={hero.primaryCta.href} externalLabel={externalLabel}>
                {hero.primaryCta.label}
                <Icon name="arrow-right" className="size-4" />
              </SmartLink>
            </Button>
            {hero.secondaryCta ? (
              <Button asChild size="lg" variant="outline" className="h-13 flex-1 rounded-full bg-background px-7 text-base sm:flex-none">
                <SmartLink href={hero.secondaryCta.href} externalLabel={externalLabel}>
                  {hero.secondaryCta.label}
                </SmartLink>
              </Button>
            ) : null}
          </div>
          {hero.highlights.length > 0 ? (
            <ul className="flex flex-wrap gap-2 text-sm">
              {hero.highlights.map((item) => (
                <li key={item} className="inline-flex items-center gap-1.5 rounded-full border bg-background px-3 py-1.5">
                  <Icon name="circle-check" className="size-4 text-success" />
                  {item}
                </li>
              ))}
            </ul>
          ) : null}
          {hero.showPlatforms ? <AggregatorLinks platforms={platforms} externalLabel={externalLabel} /> : null}
        </div>

        <div className="relative mx-auto w-full max-w-md lg:max-w-none">
          <div aria-hidden="true" className="absolute inset-4 -z-0 rounded-full bg-primary/15 blur-2xl" />
          <Image
            image={hero.image}
            preload
            sizes="(min-width: 1024px) 560px, (min-width: 640px) 448px, 92vw"
            className="relative aspect-square h-auto w-full rounded-[2.5rem] object-cover shadow-lg"
          />
          {hero.imageTag ? (
            <p className="absolute bottom-5 left-5 inline-flex items-center gap-2 rounded-full bg-background px-4 py-2 text-sm font-semibold shadow-md">
              <Icon name="star" className="size-4 fill-current text-primary" />
              {hero.imageTag}
            </p>
          ) : null}
        </div>
      </Container>
    </section>
  );
}
