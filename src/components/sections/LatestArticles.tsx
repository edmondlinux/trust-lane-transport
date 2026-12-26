import Link from "next/link";
import { ArticleCard } from "@/components/articles/ArticleCard";
import { Lines } from "@/components/ui/Lines";
import { articles } from "@/content/articles";

export function LatestArticles() {
  return (
    <section
      id="articles"
      aria-labelledby="articles-heading"
      className="shell grid pt-20 pb-25 xl:pt-30.5 xl:pb-31"
    >
      <h2
        id="articles-heading"
        data-reveal
        className="type-h2 max-md:text-center md:col-start-1 md:row-start-1"
      >
        <Lines
          lines={["Practical advice", "for your shipment"]}
          mobileLines={["Practical advice", "for your shipment"]}
        />
      </h2>
      <div className="mt-15 grid gap-x-7.5 gap-y-9.5 md:grid-cols-2 xl:mt-16 xl:grid-cols-3 xl:gap-y-8">
        {articles.map((article, index) => (
          <ArticleCard key={article.slug} article={article} wide={index === 0} />
        ))}
      </div>
      <Link
        href="/articles"
        className="mt-15 justify-self-center text-xl/8 text-brand underline underline-offset-4 hover:text-brand-dark md:col-start-1 md:row-start-1 md:mt-0 md:self-end md:justify-self-end xl:text-2xl/8.5"
      >
        All articles
      </Link>
    </section>
  );
}
