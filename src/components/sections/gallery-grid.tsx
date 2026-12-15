"use client";

import { useState } from "react";

import { NativeDialog } from "@/components/features/native-dialog";
import { Image } from "@/components/primitives/image";
import type { GalleryItem } from "@/lib/schema";
import { cn } from "@/lib/utils";

type GalleryGridProps = {
  items: GalleryItem[];
  closeLabel: string;
  /** Bento layout: the first photo is twice as big (home teaser). */
  bento?: boolean;
};

/** Responsive photo grid; clicking a photo opens it larger in a native <dialog>. */
export function GalleryGrid({ items, closeLabel, bento }: GalleryGridProps) {
  const [active, setActive] = useState<number | null>(null);
  const current = active === null ? undefined : items[active];

  return (
    <>
      <ul className={cn("grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3", bento && "lg:grid-cols-4")}>
        {items.map((item, i) => (
          <li key={`${item.src}-${i}`} className={cn(bento && i === 0 && "col-span-2 row-span-2")}>
            <figure className="h-full">
              <button
                type="button"
                onClick={() => setActive(i)}
                className="block h-full w-full cursor-zoom-in overflow-hidden rounded-3xl"
                aria-label={item.caption ?? item.alt}
              >
                <Image
                  image={item}
                  sizes={bento && i === 0 ? "(min-width: 1024px) 50vw, 100vw" : "(min-width: 1024px) 25vw, 50vw"}
                  className="aspect-[4/3] h-full w-full object-cover transition-transform duration-500 hover:scale-105"
                />
              </button>
              {item.caption && !bento ? <figcaption className="mt-2 text-sm text-muted-foreground">{item.caption}</figcaption> : null}
            </figure>
          </li>
        ))}
      </ul>

      <NativeDialog
        open={current !== undefined}
        onClose={() => setActive(null)}
        title={current?.caption ?? current?.alt ?? ""}
        hideTitle={!current?.caption}
        closeLabel={closeLabel}
        variant="modal"
        className="w-[min(64rem,calc(100vw-1.5rem))]"
      >
        {current ? (
          <div className="p-3 pt-2">
            <Image image={current} sizes="(min-width: 1024px) 1000px, 100vw" className="h-auto max-h-[80dvh] w-full rounded-2xl object-contain" />
          </div>
        ) : null}
      </NativeDialog>
    </>
  );
}
