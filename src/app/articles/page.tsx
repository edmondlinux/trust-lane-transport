import type { Metadata } from "next";
import { ArticleCard } from "@/components/articles/ArticleCard";
import { Footer } from "@/components/site/Footer";
import { Header } from "@/components/site/Header";
import { articles } from "@/content/articles";

export const metadata: Metadata = {
  title: "Articles",
  description:
    "How to get a dog ready for a flight, pack a box, choose between air and sea, and more advice for your shipment.",
};

export default function ArticlesPage() {
  return (
    <>
      <Header current="/articles" />
      <main id="main" className="shell pt-12 pb-25 md:pt-20 xl:pt-24 xl:pb-30">
        <h1 className="type-h1">Articles</h1>
        <p className="mt-5 max-w-xl type-body text-body">
          Practical advice for your shipment, from the first box to the last paper.
        </p>
        <h2 className="sr-only">All articles</h2>
        <div className="mt-10 grid gap-x-7.5 gap-y-9.5 md:grid-cols-2 xl:mt-15 xl:grid-cols-3">
          {articles.map((article, index) => (
            <ArticleCard
              key={article.slug}
              article={article}
              wide={index === 0}
              first={index < 2}
            />
          ))}
        </div>
      </main>
      <Footer />
    </>
  );
}
