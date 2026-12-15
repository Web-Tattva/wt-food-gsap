"use client";

import { Check, Copy } from "lucide-react";
import { useState } from "react";

/** Coupon code chip with a copy button. */
export function OfferCode({ code, codeLabel, copyLabel, copiedLabel }: { code: string; codeLabel: string; copyLabel: string; copiedLabel: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="inline-flex items-center gap-1 rounded-full border border-dashed border-primary/60 bg-background py-1 pr-1 pl-4">
      <span className="text-xs text-muted-foreground">{codeLabel}</span>
      <span className="font-mono text-sm font-bold tracking-wider">{code}</span>
      <button
        type="button"
        onClick={() => {
          void navigator.clipboard?.writeText(code).then(() => {
            setCopied(true);
            window.setTimeout(() => setCopied(false), 1600);
          });
        }}
        className="ml-1 inline-flex h-10 items-center gap-1.5 rounded-full px-3 text-xs font-semibold hover:bg-accent"
      >
        {copied ? <Check className="size-4 text-success" aria-hidden="true" /> : <Copy className="size-4" aria-hidden="true" />}
        <span aria-live="polite">{copied ? copiedLabel : copyLabel}</span>
      </button>
    </div>
  );
}
