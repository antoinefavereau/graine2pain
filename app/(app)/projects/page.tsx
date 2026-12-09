import type { Metadata } from "next";
import { getPayload } from "payload";
import config from "@payload-config";
import { safePayloadFind } from "@/lib/payload";
import ProjectsGrid from "@/components/projects/ProjectsGrid";
import { getLocale, getTranslations } from "next-intl/server";
import { SITE_NAME, SITE_URL } from "@/lib/site";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Projects");
  const title = t("title");
  const fullTitle = `${title} - ${SITE_NAME}`;
  const description = t("description");

  return {
    title,
    description,
    alternates: {
      canonical: "/projects",
    },
    openGraph: {
      title: fullTitle,
      description,
      url: `${SITE_URL}/projects`,
    },
    twitter: {
      title: fullTitle,
      description,
    },
  };
}

export default async function Projects() {
  const locale = await getLocale();
  const payload = await getPayload({ config });

  const projects = await safePayloadFind(
    payload,
    {
      collection: "projects" as any,
      sort: "order",
      locale: locale as any,
    },
    "projects",
  );

  return <ProjectsGrid projects={projects.docs as any} />;
}
