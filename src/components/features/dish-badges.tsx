import { Icon } from "@/components/primitives/icon";
import type { BadgeId, UiStrings } from "@/lib/schema";
import { cn } from "@/lib/utils";

const STYLE: Record<BadgeId, string> = {
  bestseller: "bg-primary text-primary-foreground",
  spicy: "bg-non-veg/10 text-non-veg",
  new: "bg-ink text-ink-foreground",
  "chef-special": "bg-accent text-accent-foreground",
  jain: "bg-veg/10 text-veg",
};

/** Bestseller / spicy / new / chef's special / Jain pills. Labels from site.json ui.badges. */
export function DishBadges({ badges, labels, className }: { badges: BadgeId[]; labels: UiStrings["badges"]; className?: string }) {
  if (badges.length === 0) return null;
  return (
    <ul className={cn("flex flex-wrap gap-1.5", className)}>
      {badges.map((badge) => (
        <li
          key={badge}
          className={cn("inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[0.7rem] font-semibold tracking-wide uppercase", STYLE[badge])}
        >
          {badge === "spicy" ? <Icon name="flame" className="size-3" /> : null}
          {badge === "bestseller" ? <Icon name="star" className="size-3" /> : null}
          {labels[badge]}
        </li>
      ))}
    </ul>
  );
}

/** 0–3 chillies as small flames. */
export function SpiceMeter({ level, label }: { level: number; label: string }) {
  return (
    <span className="inline-flex items-center gap-0.5" role="img" aria-label={`${label}: ${level}/3`}>
      {[1, 2, 3].map((n) => (
        <Icon key={n} name="flame" className={cn("size-3.5", n <= level ? "text-non-veg" : "text-border")} />
      ))}
    </span>
  );
}
