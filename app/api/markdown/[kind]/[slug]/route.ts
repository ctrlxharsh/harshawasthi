import { findCaseStudy, getPortfolio } from "@/sanity/content";
import { markdownResponse, renderCaseStudyMarkdown } from "@/lib/markdown";
import { SITE_URL, itemPath } from "@/lib/site";

export const dynamic = "force-dynamic";

function notFoundMarkdown() {
  return new Response("# Not found\n\nThe requested resource does not exist.\n", {
    status: 404,
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      Vary: "Accept",
    },
  });
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ kind: string; slug: string }> },
) {
  const { kind, slug: rawSlug } = await params;
  if (kind !== "project" && kind !== "research") return notFoundMarkdown();

  let slug = rawSlug;
  try {
    slug = decodeURIComponent(rawSlug).replace(/\.md$/i, "");
  } catch {
    return notFoundMarkdown();
  }

  const portfolio = await getPortfolio();
  const item = findCaseStudy(portfolio, kind, slug);
  if (!item) return notFoundMarkdown();

  return markdownResponse(renderCaseStudyMarkdown(item, kind, portfolio), {
    canonicalHtmlUrl: `${SITE_URL}${itemPath(kind, item.slug)}`,
    describedByUrl: `${SITE_URL}/llms.txt`,
  });
}
