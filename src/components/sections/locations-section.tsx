import { Reveal } from "@/components/motion/reveal";
import { Button, Icon, Image, Section, SectionHeading } from "@/components/primitives";
import { DAYS, type Location, type SectionCopy, type UiStrings } from "@/lib/schema";
import { telHref } from "@/lib/site-utils";
import { cn } from "@/lib/utils";

import type { SectionBaseProps } from "./types";

type LocationsSectionProps = SectionBaseProps & {
  copy?: SectionCopy;
  locations: Location[];
  ui: Pick<UiStrings, "locations" | "days" | "contactInfo" | "getDirections" | "callNow" | "externalLinkSuffix">;
  /** Show photos and the full weekly hours table (locations page). */
  detailed?: boolean;
};

/** One row per weekday, or (grouped) one row per run of days with the same hours: "Monday – Friday". */
function hoursRows(location: Location, ui: LocationsSectionProps["ui"], grouped: boolean) {
  const rows = DAYS.map((day) => {
    const slots = location.hours.filter((h) => h.days.includes(day));
    return {
      day: day as string,
      label: ui.days[day],
      value: slots.length ? slots.map((s) => `${s.opens} – ${s.closes}`).join(", ") : ui.contactInfo.closed,
    };
  });
  if (!grouped) return rows;
  const out: typeof rows = [];
  let start = 0;
  rows.forEach((row, i) => {
    const next = rows[i + 1];
    if (next && next.value === row.value) return;
    const first = rows[start]!;
    out.push({ day: first.day, value: row.value, label: start === i ? first.label : `${first.label} – ${row.label}` });
    start = i + 1;
  });
  return out;
}

/** Kitchens / outlets: services (delivery, pickup, dine-in), delivery areas, hours, call and directions. */
export function LocationsSection({ copy, locations, ui, detailed, tone, id }: LocationsSectionProps) {
  if (locations.length === 0) return null;
  const modes = ["delivery", "pickup", "dineIn"] as const;
  return (
    <Section tone={tone} aria-labelledby={copy ? id : undefined}>
      {copy ? <SectionHeading id={id} {...copy} /> : null}
      <ul className={cn("grid gap-6", locations.length > 1 && "lg:grid-cols-2")}>
        {locations.map((loc) => (
          <li key={loc.slug}>
            <Reveal className="h-full">
              <article className="flex h-full flex-col overflow-hidden rounded-3xl border bg-card shadow-sm">
                {detailed && loc.image ? (
                  <Image image={loc.image} sizes="(min-width: 1024px) 600px, 100vw" className="aspect-[2/1] h-auto w-full object-cover" />
                ) : null}
                <div className="flex flex-1 flex-col gap-4 p-6">
                  <div>
                    <p className="text-sm font-medium text-highlight">{loc.kind}</p>
                    <h3 className="font-heading text-2xl font-bold">{loc.name}</h3>
                    <address className="mt-1 text-muted-foreground not-italic">{loc.address}</address>
                  </div>
                  <ul className="flex flex-wrap gap-2 text-sm">
                    {modes
                      .filter((m) => loc.modes[m])
                      .map((m) => (
                        <li key={m} className="inline-flex items-center gap-1.5 rounded-full bg-accent px-3 py-1 font-medium text-accent-foreground">
                          <Icon name={m === "delivery" ? "bike" : m === "pickup" ? "shopping-bag" : "chef-hat"} className="size-4" />
                          {ui.locations.modes[m]}
                        </li>
                      ))}
                  </ul>
                  <dl className="grid gap-3 text-sm sm:grid-cols-2">
                    {loc.deliveryAreas.length > 0 ? (
                      <div>
                        <dt className="font-semibold">{ui.locations.deliveryAreas}</dt>
                        <dd className="text-muted-foreground">{loc.deliveryAreas.join(", ")}</dd>
                      </div>
                    ) : null}
                    {loc.deliveryTime ? (
                      <div>
                        <dt className="font-semibold">{ui.locations.deliveryTime}</dt>
                        <dd className="text-muted-foreground">{loc.deliveryTime}</dd>
                      </div>
                    ) : null}
                  </dl>
                  <div>
                    <h4 className="mb-1 text-sm font-semibold">{ui.locations.hours}</h4>
                    <table className="w-full text-sm">
                      <tbody>
                        {hoursRows(loc, ui, !detailed).map((row) => (
                            <tr key={row.day} className="border-b last:border-0">
                              <th scope="row" className="py-1.5 pr-4 text-left font-medium">
                                {row.label}
                              </th>
                              <td className="py-1.5 text-right text-muted-foreground tabular-nums">{row.value}</td>
                            </tr>
                          ))}
                      </tbody>
                    </table>
                  </div>
                  <div className="mt-auto flex flex-wrap gap-2 pt-2">
                    <Button asChild className="h-11 rounded-full">
                      <a href={telHref(loc.phone)}>
                        <Icon name="phone" className="size-4" />
                        {ui.callNow}
                      </a>
                    </Button>
                    <Button asChild variant="outline" className="h-11 rounded-full">
                      <a href={`https://www.google.com/maps/dir/?api=1&destination=${loc.geo.lat},${loc.geo.lng}`} target="_blank" rel="noopener noreferrer">
                        <Icon name="navigation" className="size-4" />
                        {ui.getDirections}
                        <span className="sr-only"> {ui.externalLinkSuffix}</span>
                      </a>
                    </Button>
                  </div>
                </div>
              </article>
            </Reveal>
          </li>
        ))}
      </ul>
    </Section>
  );
}
