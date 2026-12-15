"use client";

import { X } from "lucide-react";
import { useEffect, useRef, type ReactNode } from "react";

import { cn } from "@/lib/utils";

type NativeDialogProps = {
  open: boolean;
  onClose: () => void;
  /** Visible title, also the dialog's accessible name. */
  title: ReactNode;
  hideTitle?: boolean;
  closeLabel: string;
  variant: "drawer" | "modal";
  className?: string;
  children: ReactNode;
};

/**
 * Modal built on the native <dialog> element: focus trap, Esc to close, inert page
 * behind and a backdrop come from the browser, so no dialog library ships with the cart
 * or the dish quick view. Clicking the backdrop closes it.
 */
export function NativeDialog({ open, onClose, title, hideTitle, closeLabel, variant, className, children }: NativeDialogProps) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby="dialog-title"
      onClose={onClose}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className={cn(
        "bg-background p-0 text-foreground shadow-lg",
        variant === "drawer" ? "wt-drawer" : "wt-modal rounded-3xl",
        className,
      )}
    >
      <div className={cn("flex flex-col", variant === "drawer" && "h-full")}>
        <div className={cn("flex items-center justify-between gap-4 px-5 pt-4", hideTitle && "absolute top-0 right-0 z-10")}>
          <h2 id="dialog-title" className={cn("font-heading text-xl font-bold", hideTitle && "sr-only")}>
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={closeLabel}
            className="inline-flex size-10 items-center justify-center rounded-full bg-background/90 hover:bg-accent"
          >
            <X className="size-5" aria-hidden="true" />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
