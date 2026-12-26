import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MoreLinks } from "@/components/site/MoreLinks";
import { SupportEmail } from "@/components/site/SupportEmail";
import { TextPage } from "@/components/site/TextPage";
import { helpPages } from "@/content/help";

type Props = PageProps<"/help/[page]">;

async function findPage(params: Props["params"]) {
  const { page } = await params;
  return helpPages.find(({ slug }) => slug === page);
}

/** These pages are built in advance, so they open without a loading state. */
export const instant = false;

export function generateStaticParams() {
  return helpPages.map(({ slug }) => ({ page: slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const page = await findPage(params);
  return page ? { title: page.title, description: page.intro } : { title: "Page not found" };
}

export default async function HelpPage({ params }: Props) {
  const page = await findPage(params);
  if (!page) notFound();

  return (
    <TextPage title={page.title} intro={page.intro} sections={page.sections}>
      {page.contact && (
        <section aria-labelledby="contact-heading" className="shell pb-14 xl:pb-20">
          <div className="grid-page gap-y-4 border-t border-line pt-10 xl:pt-14">
            <h2 id="contact-heading" className="col-span-12 type-h3 lg:col-span-4">
              Write to us
            </h2>
            <SupportEmail className="col-span-12 lg:col-span-8" />
          </div>
        </section>
      )}
      <MoreLinks
        title="More help"
        links={helpPages
          .filter((other) => other !== page)
          .map(({ slug, title }) => ({ label: title, href: `/help/${slug}` }))}
      />
    </TextPage>
  );
}
