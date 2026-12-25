import type { CaseStudy, ItemKind, Media, Portfolio } from "./types";
import { httpUrl } from "./links";

export const SITE_URL = "https://harshawasthi.in";
export const DEFAULT_OG_IMAGE = "/work/marine-perception.webp";
export const MACHINE_CACHE_CONTROL =
  "public, s-maxage=60, stale-while-revalidate=300";

export const archivedCovers: Record<string, Media> = {
  lagps: {
    url: "/work/lagps.webp",
    alt: "The LaGPS architecture connects a semantic interpreter to a symbolic executor that produces a segmentation mask.",
    caption: "LaGPS architecture, from the MusIML workshop presentation.",
  },
  "air-quality-estimation": {
    url: "/work/pm.webp",
    alt: "Air quality estimation project artwork",
  },
  newssure: { url: "/work/newssure.webp", alt: "NewsSure project artwork" },
  "agenda-ai": { url: "/work/agendaai.webp", alt: "Agenda AI project artwork" },
  "auv-perception-control": {
    url: "/work/sea5.webp",
    alt: "Autonomous underwater vehicle project artwork",
  },
};

export function coverFor(item: CaseStudy): Media | undefined {
  return item.image?.url ? item.image : archivedCovers[item.slug];
}

export function absoluteUrl(path: string | undefined): string | undefined {
  if (!path) return undefined;
  if (/^https?:\/\//i.test(path)) return httpUrl(path);
  return new URL(path.startsWith("/") ? path : `/${path}`, SITE_URL).href;
}

export function itemPath(kind: ItemKind, slug: string): string {
  const segment = kind === "research" ? "research" : "projects";
  return `/${segment}/${encodeURIComponent(slug)}`;
}

export function itemMarkdownPath(kind: ItemKind, slug: string): string {
  return `${itemPath(kind, slug)}.md`;
}

export function orderProjects(projects: CaseStudy[]): {
  featured: CaseStudy[];
  remaining: CaseStudy[];
  ordered: CaseStudy[];
} {
  const sorted = [...projects].sort(
    (a, b) => (a.order ?? 999) - (b.order ?? 999),
  );
  const featured = sorted
    .filter((project) => project.featuredOnHome)
    .sort((a, b) => (a.featuredOrder ?? 999) - (b.featuredOrder ?? 999))
    .slice(0, 4);
  const featuredSlugs = new Set(featured.map((item) => item.slug));
  const remaining = sorted.filter((item) => !featuredSlugs.has(item.slug));
  return { featured, remaining, ordered: [...featured, ...remaining] };
}

export function splitPublications(publications: CaseStudy[]): {
  papers: CaseStudy[];
  presentations: CaseStudy[];
} {
  return {
    papers: publications.filter(
      (item) => item.category?.toLowerCase() !== "presentation",
    ),
    presentations: publications.filter(
      (item) => item.category?.toLowerCase() === "presentation",
    ),
  };
}

export function latestUpdatedAt(portfolio: Portfolio): Date | undefined {
  let latest: number | undefined;
  for (const item of [...portfolio.projects, ...portfolio.publications]) {
    if (!item._updatedAt) continue;
    const ms = Date.parse(item._updatedAt);
    if (!Number.isNaN(ms) && (latest === undefined || ms > latest)) {
      latest = ms;
    }
  }
  return latest !== undefined ? new Date(latest) : undefined;
}
