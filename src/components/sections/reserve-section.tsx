import { ReserveForm } from "@/components/features/reserve-form";
import { Heading, Icon, Image, Section } from "@/components/primitives";
import type { SectionCopy, Site } from "@/lib/schema";

import type { SectionBaseProps } from "./types";

type ReserveSectionProps = SectionBaseProps & {
  copy: SectionCopy;
  aside: Site["pages"]["reserve"]["aside"];
  form: Parameters<typeof ReserveForm>[0];
};

/** Reservation form beside a "what to expect" panel. */
export function ReserveSection({ copy, aside, form, tone, id }: ReserveSectionProps) {
  return (
    <Section tone={tone} aria-labelledby={id}>
      <div className="grid gap-10 lg:grid-cols-[1.4fr_1fr] lg:gap-14">
        <div>
          <Heading id={id} level={2} size="lg" className="mb-2">
            {copy.title}
          </Heading>
          {copy.subtitle ? <p className="mb-8 text-muted-foreground">{copy.subtitle}</p> : null}
          <ReserveForm {...form} />
        </div>
        <aside className="flex flex-col gap-5 self-start overflow-hidden rounded-3xl bg-ink text-ink-foreground">
          {aside.image ? <Image image={aside.image} sizes="(min-width: 1024px) 420px, 100vw" className="aspect-[4/3] h-auto w-full object-cover" /> : null}
          <div className="p-6 pt-1">
            <h3 className="mb-4 font-heading text-xl font-bold">{aside.title}</h3>
            <ul className="grid gap-3">
              {aside.points.map((point) => (
                <li key={point} className="flex gap-3">
                  <Icon name="circle-check" className="mt-0.5 size-5 text-primary" />
                  <span className="opacity-90">{point}</span>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>
    </Section>
  );
}
