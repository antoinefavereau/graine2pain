import { cache } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPayload } from "payload";
import config from "@payload-config";
import type { Project } from "@/types/Project";
import BlockRenderer from "@/components/projects/blocks/BlockRenderer";
import ProjectHero from "@/components/projects/ProjectHero";
import OtherProjectsCarousel from "@/components/projects/OtherProjectsCarousel";
import BackgroundGlow from "@/components/BackgroundGlow";
import { safePayloadFind } from "@/lib/payload";
import Footer from "@/components/Footer";
import { getLocale } from "next-intl/server";
import { SITE_NAME, SITE_URL } from "@/lib/site";

const getProjectById = cache(
  async (id: string, locale: string): Promise<Project | null> => {
    try {
      const payload = await getPayload({ config });
      const doc = await payload.findByID({
        collection: "projects" as any,
        id,
        locale: locale as any,
      });
      return (doc as unknown as Project) ?? null;
    } catch {
      return null;
    }
  },
);

function resolveProjectImageUrl(project: Project): string | undefined {
  const hero = project.heroMedia?.[0];
  let url: string | null | undefined;
  if (hero?.blockType === "singleImage" || hero?.blockType === "laptopMockup") {
    url = hero.image?.url;
  } else if (hero?.blockType === "phoneMockups") {
    url = hero.centerImage?.url ?? hero.leftImage?.url ?? hero.rightImage?.url;
  }
  if (!url) return undefined;
  try {
    return new URL(url, SITE_URL).toString();
  } catch {
    return undefined;
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const [{ id }, locale] = await Promise.all([params, getLocale()]);
  const project = await getProjectById(id, locale);

  if (!project) {
    return {
      robots: {
        index: false,
        follow: false,
      },
    };
  }

  const fullTitle = `${project.title} - ${SITE_NAME}`;
  const description = project.subTitle || fullTitle;
  const canonicalUrl = `${SITE_URL}/projects/${id}`;
  const imageUrl = resolveProjectImageUrl(project);

  return {
    title: project.title,
    description,
    alternates: {
      canonical: `/projects/${id}`,
    },
    openGraph: {
      type: "article",
      title: fullTitle,
      description,
      url: canonicalUrl,
      ...(imageUrl ? { images: [{ url: imageUrl, alt: project.title }] } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      ...(imageUrl ? { images: [imageUrl] } : {}),
    },
  };
}

export default async function ProjectPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const [{ id }, locale] = await Promise.all([params, getLocale()]);
  const payload = await getPayload({ config });

  const [project, allProjectsRes] = await Promise.all([
    getProjectById(id, locale),
    safePayloadFind(
      payload,
      {
        collection: "projects" as any,
        sort: "order",
        locale: locale as any,
      },
      "projects",
    ),
  ]);

  if (!project) {
    notFound();
  }

  const otherProjects = (allProjectsRes.docs as unknown as Project[]).filter(
    (p) => String(p.id) !== String(id),
  );

  const imageUrl = resolveProjectImageUrl(project);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: project.title,
    description: project.subTitle || project.title,
    url: `${SITE_URL}/projects/${id}`,
    inLanguage: locale,
    ...(imageUrl ? { image: imageUrl } : {}),
    author: {
      "@id": `${SITE_URL}/#person`,
    },
  };

  return (
    <BackgroundGlow>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <main className="w-full">
        <ProjectHero project={project} />
        {project.blocks &&
          project.blocks.length > 0 &&
          project.blocks.map((block, i) => (
            <BlockRenderer key={block.id ?? i} block={block} />
          ))}
        <OtherProjectsCarousel projects={otherProjects} />
      </main>
      <Footer />
    </BackgroundGlow>
  );
}
