import type { Diet } from "@/lib/schema";
import { cn } from "@/lib/utils";

const COLOR: Record<Diet, string> = {
  veg: "border-veg text-veg",
  "non-veg": "border-non-veg text-non-veg",
  egg: "border-egg text-egg",
};

/**
 * Indian food-packaging diet symbol: a square with a green dot (veg), a brown-red
 * triangle (non-veg) or a yellow dot (egg). `label` is read by screen readers; pass "" when the text next to it already says it.
 */
export function DietMarker({ diet, label, className }: { diet: Diet; label: string; className?: string }) {
  return (
    <span
      role={label ? "img" : undefined}
      aria-label={label || undefined}
      aria-hidden={label ? undefined : true}
      title={label || undefined}
      className={cn("inline-flex size-4 shrink-0 items-center justify-center rounded-[3px] border-[1.5px] bg-background", COLOR[diet], className)}
    >
      {diet === "non-veg" ? (
        <svg viewBox="0 0 10 10" className="size-2.5" aria-hidden="true">
          <path d="M5 1 9.5 9h-9z" fill="currentColor" />
        </svg>
      ) : (
        <span className="size-2 rounded-full bg-current" />
      )}
    </span>
  );
}
