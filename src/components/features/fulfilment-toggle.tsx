"use client";

import { Bike, Store } from "lucide-react";

import type { FulfilmentMode } from "@/lib/schema";
import { cn } from "@/lib/utils";

type FulfilmentToggleProps = {
  modes: FulfilmentMode[];
  value: FulfilmentMode;
  onChange: (mode: FulfilmentMode) => void;
  legend: string;
  labels: Record<FulfilmentMode, string>;
  /** Small line under each option, e.g. "35–45 min". */
  hints?: Partial<Record<FulfilmentMode, string>>;
};

const ICONS = { delivery: Bike, pickup: Store } as const;

/** Delivery / pickup segmented control (native radio buttons, keyboard friendly). */
export function FulfilmentToggle({ modes, value, onChange, legend, labels, hints }: FulfilmentToggleProps) {
  if (modes.length < 2) return null;
  return (
    <fieldset>
      <legend className="mb-2 text-sm font-medium">{legend}</legend>
      <div className="grid grid-cols-2 gap-1 rounded-2xl bg-muted p-1">
        {modes.map((mode) => {
          const Icon = ICONS[mode];
          const checked = value === mode;
          return (
            <label
              key={mode}
              className={cn(
                "flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-ring",
                checked ? "bg-background shadow-sm" : "text-muted-foreground hover:text-foreground",
              )}
            >
              <input
                type="radio"
                name="fulfilment"
                value={mode}
                checked={checked}
                onChange={() => onChange(mode)}
                className="sr-only"
              />
              <Icon className="size-4" aria-hidden="true" />
              <span className="flex flex-col leading-tight">
                {labels[mode]}
                {hints?.[mode] ? <span className="text-xs font-normal text-muted-foreground">{hints[mode]}</span> : null}
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
