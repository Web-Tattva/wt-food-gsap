"use client";

import { Printer } from "lucide-react";

export function PrintButton({ label }: { label: string }) {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      data-no-print=""
      className="inline-flex h-11 items-center gap-2 rounded-full bg-primary px-5 font-semibold text-primary-foreground hover:bg-primary/90"
    >
      <Printer className="size-4" aria-hidden="true" />
      {label}
    </button>
  );
}
