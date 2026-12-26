import Image from "next/image";
import Link from "next/link";
import type { Article } from "@/content/articles";
import { cx } from "@/lib/cx";

/**
 * Photo, title and introduction. `wide` spans two columns. `first` is for the
 * ones at the top of a page, whose photos load at once.
 */
export function ArticleCard({
  article,
  wide,
  first,
}: {
  article: Article;
  wide?: boolean;
  first?: boolean;
}) {
  return (
    <article data-reveal className={cx("group relative", wide && "md:col-span-2")}>
      <div
        className={cx(
          "relative aspect-[360/219] overflow-hidden",
          wide && "md:aspect-[750/219]",
        )}
      >
        <Image
          src={article.image}
          alt={article.alt}
          fill
          loading={first ? "eager" : "lazy"}
          sizes={
            wide
              ? "(min-width: 75rem) 750px, 100vw"
              : "(min-width: 75rem) 360px, (min-width: 48rem) 50vw, 100vw"
          }
          style={{ objectPosition: article.position }}
          className="object-cover transition-transform duration-500 ease-out group-hover:scale-104"
        />
      </div>
      <h3 className="mt-3.5 text-lg/7 font-medium underline-offset-4 group-hover:underline xl:text-2xl/8.5">
        <Link href={`/articles/${article.slug}`} className="after:absolute after:inset-0">
          {article.title}
        </Link>
      </h3>
      <p className="mt-1.5 max-w-2xl text-base/6 text-body xl:mt-2">{article.intro}</p>
    </article>
  );
}
