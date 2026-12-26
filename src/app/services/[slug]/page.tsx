import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MoreLinks } from "@/components/site/MoreLinks";
import { TextPage } from "@/components/site/TextPage";
import { services } from "@/content/services";

type Props = PageProps<"/services/[slug]">;

async function findService(params: Props["params"]) {
  const { slug } = await params;
  return services.find((service) => service.slug === slug);
}

/** These pages are built in advance, so they open without a loading state. */
export const instant = false;

export function generateStaticParams() {
  return services.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const service = await findService(params);
  return service
    ? { title: service.title, description: service.intro }
    : { title: "Page not found" };
}

export default async function ServicePage({ params }: Props) {
  const service = await findService(params);
  if (!service) notFound();

  return (
    <TextPage
      title={service.title}
      intro={service.intro}
      image={{ src: service.image, alt: service.alt }}
      sections={service.sections}
    >
      <MoreLinks
        title="Other services"
        links={services
          .filter((other) => other !== service)
          .map(({ slug, title }) => ({ label: title, href: `/services/${slug}` }))}
      />
    </TextPage>
  );
}
