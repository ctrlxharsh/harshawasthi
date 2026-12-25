import type { MetadataRoute } from "next";
import { getPortfolio } from "@/sanity/content";
import { SITE_URL, itemPath, latestUpdatedAt } from "@/lib/site";

export const dynamic = "force-dynamic";

function parseDate(value?: string): Date | undefined {
  if (!value) return undefined;
  const ms = Date.parse(value);
  return Number.isNaN(ms) ? undefined : new Date(ms);
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const portfolio = await getPortfolio();
  const homeLastMod = latestUpdatedAt(portfolio);

  return [
    {
      url: `${SITE_URL}/`,
      ...(homeLastMod && { lastModified: homeLastMod }),
      changeFrequency: "weekly",
      priority: 1,
    },
    ...portfolio.publications.map((item) => {
      const lastModified = parseDate(item._updatedAt);
      return {
        url: `${SITE_URL}${itemPath("research", item.slug)}`,
        ...(lastModified && { lastModified }),
        changeFrequency: "monthly" as const,
        priority: 0.9,
      };
    }),
    ...portfolio.projects.map((item) => {
      const lastModified = parseDate(item._updatedAt);
      return {
        url: `${SITE_URL}${itemPath("project", item.slug)}`,
        ...(lastModified && { lastModified }),
        changeFrequency: "monthly" as const,
        priority: 0.8,
      };
    }),
  ];
}
