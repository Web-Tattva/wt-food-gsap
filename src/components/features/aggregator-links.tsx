import { Icon } from "@/components/primitives/icon";
import { cn } from "@/lib/utils";

type AggregatorLinksProps = {
  platforms: { label: string; url: string }[];
  externalLabel: string;
  tone?: "default" | "ink";
  className?: string;
};

/**
 * "Order on Swiggy / Zomato" link buttons (site.json ordering.platforms).
 * Text buttons on purpose: no third-party logos, so no brand-licence questions.
 */
export function AggregatorLinks({ platforms, externalLabel, tone = "default", className }: AggregatorLinksProps) {
  if (platforms.length === 0) return null;
  return (
    <ul className={cn("flex flex-wrap gap-2", className)}>
      {platforms.map((p) => (
        <li key={p.url}>
          <a
            href={p.url}
            target="_blank"
            rel="noopener noreferrer"
            className={cn(
              "inline-flex h-11 items-center gap-2 rounded-full border px-4 text-sm font-semibold transition-colors",
              tone === "ink"
                ? "border-ink-foreground/25 text-ink-foreground hover:bg-ink-foreground/10"
                : "bg-background hover:bg-accent",
            )}
          >
            <Icon name="bike" className="size-4" />
            {p.label}
            <Icon name="external-link" className="size-3.5 opacity-60" />
            <span className="sr-only"> {externalLabel}</span>
          </a>
        </li>
      ))}
    </ul>
  );
}
