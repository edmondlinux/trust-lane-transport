import Image from "next/image";
import Link from "next/link";
import type { TransportCategory } from "@/content/transport";
import { cx } from "@/lib/cx";

/** Photo and name of a category. It leads to that part of the page. */
export function CategoryTile({
  category: { id, title, summary, photos },
  className,
}: {
  category: TransportCategory;
  className?: string;
}) {
  return (
    <li data-reveal className={cx("group relative", className)}>
      <div className="relative h-44 overflow-hidden bg-control md:h-60 xl:h-80">
        <Image
          src={photos[0].src}
          alt=""
          fill
          sizes="(min-width: 75rem) 560px, (min-width: 48rem) 50vw, 60vw"
          className="object-cover transition-transform duration-500 ease-out group-hover:scale-104"
        />
      </div>
      <h3 className="mt-3.5 type-title underline-offset-4 group-hover:underline xl:mt-4">
        <Link href={`/what-we-transport#${id}`} className="after:absolute after:inset-0">
          {title}
        </Link>
      </h3>
      <p className="mt-0.5 text-sm/6 text-body xl:text-base/6.5">{summary}</p>
    </li>
  );
}
