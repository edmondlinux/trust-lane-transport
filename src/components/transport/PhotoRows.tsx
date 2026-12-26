import Image from "next/image";
import type { CSSProperties } from "react";
import type { TransportPhoto } from "@/content/transport";

/**
 * Photos in rows without cropping them. Each one grows with its own shape, so
 * all photos in a row end up equally high. `first` is for the ones at the top
 * of a page, which load without waiting for someone to scroll.
 */
export function PhotoRows({ photos, first }: { photos: TransportPhoto[]; first?: boolean }) {
  return (
    <ul className="flex flex-wrap gap-x-3 gap-y-5 md:gap-x-6 md:gap-y-7">
      {photos.map(({ src, alt, caption, ratio }, i) => (
        <li
          key={src}
          style={{ "--ratio": ratio } as CSSProperties}
          className="grow-(--ratio) basis-[calc(var(--ratio)*7.5rem)] md:basis-[calc(var(--ratio)*12.5rem)]"
        >
          <figure>
            <div className="relative aspect-(--ratio) bg-control">
              <Image
                src={src}
                alt={alt}
                fill
                loading={first && i < 3 ? "eager" : "lazy"}
                sizes={`(min-width: 64rem) ${Math.round(ratio * 330)}px, (min-width: 48rem) ${Math.min(Math.round(ratio * 42), 92)}vw, ${Math.min(Math.round(ratio * 62), 92)}vw`}
                className="object-cover"
              />
            </div>
            <figcaption className="mt-2 text-sm/6 text-body">{caption}</figcaption>
          </figure>
        </li>
      ))}
    </ul>
  );
}
