import type { MetadataRoute } from "next";
import { getPayload } from "payload";
import config from "@payload-config";
import { safePayloadFind } from "@/lib/payload";
import { SITE_URL } from "@/lib/site";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();

  const staticEntries: MetadataRoute.Sitemap = [
    {
      url: SITE_URL,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 1,
    },
    {
      url: `${SITE_URL}/projects`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.9,
    },
  ];

  try {
    const payload = await getPayload({ config });
    const projects = await safePayloadFind(
      payload,
      {
        collection: "projects",
        sort: "order",
        limit: 1000,
        depth: 0,
      },
      "sitemap projects",
    );

    const projectEntries: MetadataRoute.Sitemap = projects.docs.map(
      (project) => {
        const updatedAt =
          "updatedAt" in project && typeof project.updatedAt === "string"
            ? project.updatedAt
            : null;

        return {
          url: `${SITE_URL}/projects/${project.id}`,
          lastModified: updatedAt ? new Date(updatedAt) : now,
          changeFrequency: "monthly",
          priority: 0.8,
        };
      },
    );

    return [...staticEntries, ...projectEntries];
  } catch (error) {
    console.error("[sitemap] Failed to generate project entries", error);
    return staticEntries;
  }
}
