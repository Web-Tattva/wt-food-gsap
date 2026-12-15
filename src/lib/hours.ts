/**
 * "Open now / currently closed" from opening hours. Client-safe, no imports beyond types.
 * Times are evaluated in the business time zone (site.json contact.timezone), not the
 * visitor's, so a visitor abroad still sees the kitchen's real status.
 * A slot whose `closes` is earlier than `opens` runs past midnight (e.g. 18:00-02:00).
 */
import type { Day, Hours } from "./schema";

const DAY_ORDER: Day[] = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

function toMinutes(t: string): number {
  const [h, m] = t.split(":").map(Number);
  return (h ?? 0) * 60 + (m ?? 0);
}

/** Day (Mo..Su) and minutes since midnight in the given IANA time zone. */
export function zonedNow(timezone: string, now = new Date()): { day: Day; minutes: number } {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: timezone,
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(now);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  const weekday = get("weekday").slice(0, 2);
  const day = (DAY_ORDER.find((d) => d === weekday) ?? "Mo") as Day;
  return { day, minutes: Number(get("hour")) * 60 + Number(get("minute")) };
}

export type OpenStatus =
  | { open: true; closes: string }
  | { open: false; nextDay: Day | null; nextOpens: string | null; today: boolean };

export function openStatus(hours: Hours[], timezone: string, now = new Date()): OpenStatus {
  const { day, minutes } = zonedNow(timezone, now);
  const dayIndex = DAY_ORDER.indexOf(day);
  const prevDay = DAY_ORDER[(dayIndex + 6) % 7] as Day;

  for (const slot of hours) {
    const o = toMinutes(slot.opens);
    const c = toMinutes(slot.closes);
    const overnight = c <= o;
    if (slot.days.includes(day) && minutes >= o && (overnight || minutes < c)) {
      return { open: true, closes: slot.closes };
    }
    // Still inside last night's overnight slot.
    if (overnight && slot.days.includes(prevDay) && minutes < c) {
      return { open: true, closes: slot.closes };
    }
  }

  // Next opening: later today, then the following 7 days.
  for (let offset = 0; offset < 8; offset++) {
    const d = DAY_ORDER[(dayIndex + offset) % 7] as Day;
    const opens = hours
      .filter((s) => s.days.includes(d))
      .map((s) => s.opens)
      .filter((t) => offset > 0 || toMinutes(t) > minutes)
      .sort();
    if (opens[0]) return { open: false, nextDay: d, nextOpens: opens[0], today: offset === 0 };
  }
  return { open: false, nextDay: null, nextOpens: null, today: false };
}
