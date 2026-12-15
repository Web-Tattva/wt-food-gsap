"use client";

import { Clock } from "lucide-react";
import { useEffect, useState } from "react";

import { openStatus, type OpenStatus } from "@/lib/hours";
import { fill } from "@/lib/money";
import type { Hours, UiStrings } from "@/lib/schema";

type ClosedBannerProps = {
  hours: Hours[];
  timezone: string;
  labels: UiStrings["hours"];
  days: UiStrings["days"];
};

/**
 * "Kitchen closed right now · Opens today at 11:30" strip under the header, computed in the
 * browser from site.json contact.hours in the business time zone. Renders nothing while
 * open. Positioned absolutely under the sticky header, so it never shifts the layout.
 */
export function ClosedBanner({ hours, timezone, labels, days }: ClosedBannerProps) {
  const [status, setStatus] = useState<OpenStatus | null>(null);

  useEffect(() => {
    const update = () => setStatus(openStatus(hours, timezone));
    update();
    const id = window.setInterval(update, 60_000);
    return () => window.clearInterval(id);
  }, [hours, timezone]);

  if (!status || status.open) return null;
  const next =
    status.nextOpens && status.nextDay
      ? status.today
        ? fill(labels.opensToday, { time: status.nextOpens })
        : fill(labels.opensAt, { day: days[status.nextDay], time: status.nextOpens })
      : null;

  return (
    <div role="status" className="absolute inset-x-0 top-full border-b bg-ink text-ink-foreground">
      <p className="mx-auto flex max-w-site items-center justify-center gap-2 px-gutter py-1.5 text-center text-xs sm:text-sm">
        <Clock className="size-4 shrink-0" aria-hidden="true" />
        <span>
          <strong className="font-semibold">{labels.closedNow}</strong>
          {next ? ` · ${next}` : null}
          <span className="hidden sm:inline"> · {labels.preorder}</span>
        </span>
      </p>
    </div>
  );
}
