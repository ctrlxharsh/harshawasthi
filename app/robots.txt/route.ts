import { MACHINE_CACHE_CONTROL, SITE_URL } from "@/lib/site";

const ROBOTS_TXT = [
  "# AI & crawler policy for harshawasthi.in",
  "# Search indexing, real-time AI input/citation, and model training are permitted.",
  "User-agent: *",
  "Content-Signal: search=yes, ai-input=yes, ai-train=yes",
  "Allow: /",
  "Disallow: /studio",
  "Disallow: /studio/",
  "",
  "# Explicit permissions for major search, AI citation, and training crawlers",
  "User-agent: OAI-SearchBot",
  "User-agent: ChatGPT-User",
  "User-agent: GPTBot",
  "User-agent: Claude-SearchBot",
  "User-agent: Claude-User",
  "User-agent: ClaudeBot",
  "User-agent: PerplexityBot",
  "User-agent: Perplexity-User",
  "User-agent: Googlebot",
  "User-agent: Google-Extended",
  "Allow: /",
  "Disallow: /studio",
  "Disallow: /studio/",
  "",
  `# LLM index: ${SITE_URL}/llms.txt`,
  `# Full markdown: ${SITE_URL}/llms-full.txt`,
  `Sitemap: ${SITE_URL}/sitemap.xml`,
  `Host: ${SITE_URL}`,
  "",
].join("\n");

export async function GET() {
  return new Response(ROBOTS_TXT, {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": MACHINE_CACHE_CONTROL,
    },
  });
}
