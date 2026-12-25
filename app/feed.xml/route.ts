import { getPortfolio } from "@/sanity/content";
import {
  MACHINE_CACHE_CONTROL,
  SITE_URL,
  itemMarkdownPath,
  itemPath,
  latestUpdatedAt,
} from "@/lib/site";
import type { CaseStudy, ItemKind } from "@/lib/types";

export const dynamic = "force-dynamic";

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function entryDateIso(item: CaseStudy): string {
  if (item._updatedAt) {
    const ms = Date.parse(item._updatedAt);
    if (!Number.isNaN(ms)) return new Date(ms).toISOString();
  }
  const year = item.date?.match(/\b(19|20)\d{2}\b/)?.[0];
  return year ? `${year}-01-01T00:00:00.000Z` : "2026-01-01T00:00:00.000Z";
}

function entryXml(item: CaseStudy, kind: ItemKind, authorName: string): string {
  const htmlUrl = `${SITE_URL}${itemPath(kind, item.slug)}`;
  const mdUrl = `${SITE_URL}${itemMarkdownPath(kind, item.slug)}`;
  const updated = entryDateIso(item);
  const categories = [item.category, ...(item.technology ?? [])].filter(Boolean);

  return [
    "  <entry>",
    `    <id>${escapeXml(htmlUrl)}</id>`,
    `    <title>${escapeXml(item.title)}</title>`,
    `    <link rel="alternate" type="text/html" href="${escapeXml(htmlUrl)}" />`,
    `    <link rel="alternate" type="text/markdown" href="${escapeXml(mdUrl)}" />`,
    `    <updated>${updated}</updated>`,
    `    <author><name>${escapeXml(item.authors || authorName)}</name></author>`,
    `    <summary>${escapeXml(item.summary)}</summary>`,
    ...categories.map((term) => `    <category term="${escapeXml(term)}" />`),
    "  </entry>",
  ].join("\n");
}

export async function GET() {
  const portfolio = await getPortfolio();
  const items: Array<{ item: CaseStudy; kind: ItemKind }> = [
    ...portfolio.publications.map((item) => ({ item, kind: "research" as const })),
    ...portfolio.projects.map((item) => ({ item, kind: "project" as const })),
  ].sort((a, b) => entryDateIso(b.item).localeCompare(entryDateIso(a.item)));

  const feedUpdated =
    latestUpdatedAt(portfolio)?.toISOString() ??
    (items[0] ? entryDateIso(items[0].item) : "2026-01-01T00:00:00.000Z");

  const xml = [
    '<?xml version="1.0" encoding="utf-8"?>',
    '<feed xmlns="http://www.w3.org/2005/Atom">',
    `  <id>${SITE_URL}/feed.xml</id>`,
    `  <title>${escapeXml(`${portfolio.profile.name} | Research & Projects`)}</title>`,
    `  <subtitle>${escapeXml(portfolio.settings.intro)}</subtitle>`,
    `  <link rel="self" type="application/atom+xml" href="${SITE_URL}/feed.xml" />`,
    `  <link rel="alternate" type="text/html" href="${SITE_URL}/" />`,
    `  <link rel="alternate" type="text/markdown" href="${SITE_URL}/llms.txt" />`,
    `  <updated>${feedUpdated}</updated>`,
    `  <author><name>${escapeXml(portfolio.profile.name)}</name></author>`,
    ...items.map(({ item, kind }) => entryXml(item, kind, portfolio.profile.name)),
    "</feed>",
    "",
  ].join("\n");

  return new Response(xml, {
    status: 200,
    headers: {
      "Content-Type": "application/atom+xml; charset=utf-8",
      "Cache-Control": MACHINE_CACHE_CONTROL,
    },
  });
}
