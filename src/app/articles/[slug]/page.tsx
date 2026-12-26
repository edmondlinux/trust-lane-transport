import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArticleCard } from "@/components/articles/ArticleCard";
import { TextPage } from "@/components/site/TextPage";
import { articles } from "@/content/articles";

type Props = PageProps<"/articles/[slug]">;

async function findArticle(params: Props["params"]) {
  const { slug } = await params;
  return articles.find((article) => article.slug === slug);
}

/** These pages are built in advance, so they open without a loading state. */
export const instant = false;

export function generateStaticParams() {
  return articles.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const article = await findArticle(params);
  return article
    ? { title: article.title, description: article.intro }
    : { title: "Page not found" };
}

export default async function ArticlePage({ params }: Props) {
  const article = await findArticle(params);
  if (!article) notFound();

  const index = articles.indexOf(article);
  const others = [...articles.slice(index + 1), ...articles.slice(0, index)].slice(0, 3);

  return (
    <TextPage
      title={article.title}
      intro={article.intro}
      image={{ src: article.image, alt: article.alt }}
      sections={article.sections}
    >
      <section
        aria-labelledby="more-articles"
        className="shell border-t border-line pt-14 pb-20 xl:pt-20 xl:pb-25"
      >
        <h2 id="more-articles" className="type-h3">
          More advice
        </h2>
        <div className="mt-7 grid gap-x-7.5 gap-y-9.5 md:grid-cols-3 xl:mt-10">
          {others.map((other) => (
            <ArticleCard key={other.slug} article={other} />
          ))}
        </div>
      </section>
    </TextPage>
  );
}
