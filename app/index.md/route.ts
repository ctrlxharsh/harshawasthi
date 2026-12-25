import { getPortfolio } from "@/sanity/content";
import { markdownResponse, renderHomeMarkdown } from "@/lib/markdown";
import { SITE_URL } from "@/lib/site";

export const dynamic = "force-dynamic";

export async function GET() {
  const portfolio = await getPortfolio();
  return markdownResponse(renderHomeMarkdown(portfolio), {
    canonicalHtmlUrl: `${SITE_URL}/`,
    describedByUrl: `${SITE_URL}/llms.txt`,
  });
}
