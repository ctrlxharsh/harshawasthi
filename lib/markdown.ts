import type { PortableTextBlock } from "next-sanity";
import { httpUrl } from "./links";
import {
  MACHINE_CACHE_CONTROL,
  SITE_URL,
  absoluteUrl,
  coverFor,
  itemMarkdownPath,
  itemPath,
  orderProjects,
  splitPublications,
} from "./site";
import type { CaseStudy, ItemKind, Media, Portfolio } from "./types";

type Span = { _type?: string; text?: string; marks?: string[] };
type MarkDef = { _key?: string; _type?: string; href?: string };
type BlockLike = PortableTextBlock & {
  listItem?: "bullet" | "number";
  level?: number;
  markDefs?: MarkDef[];
  children?: Span[];
};

function renderSpanText(span: Span, markDefs: MarkDef[]): string {
  let out = span.text ?? "";
  if (!out || !span.marks?.length) return out;

  for (const mark of span.marks) {
    if (mark === "strong") out = `**${out}**`;
    else if (mark === "em") out = `*${out}*`;
    else if (mark === "code") out = `\`${out}\``;
    else {
      const def = markDefs.find((d) => d._key === mark);
      const href = def?._type === "link" ? httpUrl(def.href) : undefined;
      if (href) out = `[${out}](${href})`;
    }
  }
  return out;
}

export function portableTextToMarkdown(blocks?: PortableTextBlock[]): string {
  if (!blocks?.length) return "";
  const lines: string[] = [];
  let numberIndex = 0;

  for (const raw of blocks) {
    if (raw._type === "media") {
      const media = raw as unknown as Media;
      const url = absoluteUrl(media.url);
      if (url) {
        lines.push(`![${media.alt || ""}](${url})`);
        if (media.caption) lines.push(`*${media.caption}*`);
        lines.push("");
      }
      numberIndex = 0;
      continue;
    }

    if (raw._type !== "block") {
      numberIndex = 0;
      continue;
    }

    const block = raw as BlockLike;
    const markDefs = Array.isArray(block.markDefs) ? block.markDefs : [];
    const text = (block.children ?? [])
      .map((child) => renderSpanText(child, markDefs))
      .join("")
      .trim();

    if (!text) {
      numberIndex = 0;
      continue;
    }

    if (block.listItem) {
      const indent = "  ".repeat(Math.max(0, (block.level ?? 1) - 1));
      if (block.listItem === "number") {
        numberIndex += 1;
        lines.push(`${indent}${numberIndex}. ${text}`);
      } else {
        numberIndex = 0;
        lines.push(`${indent}- ${text}`);
      }
      continue;
    }

    if (numberIndex > 0) {
      lines.push("");
      numberIndex = 0;
    }

    switch (block.style) {
      case "h1":
      case "h2":
        lines.push(`## ${text}`, "");
        break;
      case "h3":
        lines.push(`### ${text}`, "");
        break;
      case "h4":
      case "h5":
      case "h6":
        lines.push(`#### ${text}`, "");
        break;
      case "blockquote":
        lines.push(
          ...text.split("\n").map((line) => `> ${line}`),
          "",
        );
        break;
      default:
        lines.push(text, "");
        break;
    }
  }

  return lines.join("\n").replace(/\n{3,}/g, "\n\n").trim();
}

function caseStudyLinkLine(item: CaseStudy, kind: ItemKind): string {
  const mdUrl = `${SITE_URL}${itemMarkdownPath(kind, item.slug)}`;
  const meta = [item.venue, item.date].filter(Boolean).join(", ");
  const suffix = meta ? ` (${meta})` : "";
  return `- [${item.title}](${mdUrl}): ${item.summary}${suffix}`;
}

export function renderLlmsTxt(portfolio: Portfolio): string {
  const { papers, presentations } = splitPublications(portfolio.publications);
  const { ordered: orderedProjects } = orderProjects(portfolio.projects);
  const socials = portfolio.profile.socialLinks
    .filter((link) => httpUrl(link.url))
    .map((link) => `- [${link.label}](${httpUrl(link.url)})`);

  const lines: string[] = [
    `# ${portfolio.profile.name}`,
    `> ${portfolio.settings.intro || portfolio.profile.biography}`,
    "",
    `Base URL: ${SITE_URL}/`,
    "",
    `Full consolidated portfolio text: [${SITE_URL}/llms-full.txt](${SITE_URL}/llms-full.txt)`,
    `Homepage Markdown mirror: [${SITE_URL}/index.md](${SITE_URL}/index.md)`,
    `Sitemap: [${SITE_URL}/sitemap.xml](${SITE_URL}/sitemap.xml)`,
    "",
  ];

  if (papers.length) {
    lines.push(
      "## Research & publications",
      ...papers.map((item) => caseStudyLinkLine(item, "research")),
      "",
    );
  }

  if (orderedProjects.length) {
    lines.push(
      "## Projects",
      ...orderedProjects.map((item) => caseStudyLinkLine(item, "project")),
      "",
    );
  }

  if (portfolio.experience.length) {
    lines.push(
      "## Experience",
      ...portfolio.experience.map((entry) => {
        const org = entry.organization ? ` at ${entry.organization}` : "";
        const date = entry.date ? ` (${entry.date})` : "";
        const desc = entry.description ? `: ${entry.description}` : "";
        return `- ${entry.title}${org}${date}${desc}`;
      }),
      "",
    );
  }

  if (portfolio.education.length) {
    lines.push(
      "## Education",
      ...portfolio.education.map((entry) => {
        const bits = [entry.organization, entry.date, entry.description].filter(
          Boolean,
        );
        return `- ${entry.title}${bits.length ? ` — ${bits.join(" · ")}` : ""}`;
      }),
      "",
    );
  }

  if (portfolio.skills.length) {
    lines.push(
      "## Skills",
      ...portfolio.skills.map(
        (skill) => `- **${skill.title}**: ${skill.description || ""}`.trim(),
      ),
      "",
    );
  }

  lines.push("## Optional");
  for (const item of presentations) {
    lines.push(caseStudyLinkLine(item, "research"));
  }
  for (const award of portfolio.awards) {
    const bits = [award.organization, award.date].filter(Boolean).join(", ");
    const desc = award.description ? ` — ${award.description}` : "";
    lines.push(`- Award: ${award.title}${bits ? ` (${bits})` : ""}${desc}`);
  }
  for (const workshop of portfolio.workshops) {
    const org = workshop.organization ? `, ${workshop.organization}` : "";
    lines.push(
      `- Workshop (${workshop.role}${org}): ${workshop.title} — ${workshop.description}`,
    );
  }
  if (portfolio.profile.email) {
    lines.push(`- [Email](mailto:${portfolio.profile.email}): ${portfolio.profile.email}`);
  }
  lines.push(...socials);

  return `${lines.join("\n").trim()}\n`;
}

function renderCaseStudySections(
  item: CaseStudy,
  kind: ItemKind,
  headingLevel: "#" | "##" = "#",
): string {
  const canonicalUrl = `${SITE_URL}${itemPath(kind, item.slug)}`;
  const lines: string[] = [
    `${headingLevel} ${item.title}`,
    "",
    `> ${item.summary}`,
    "",
    `- **Canonical URL:** ${canonicalUrl}`,
    `- **Category:** ${item.category}`,
  ];

  if (item.date) lines.push(`- **Date:** ${item.date}`);
  if (item.authors) lines.push(`- **Authors:** ${item.authors}`);
  if (item.venue) lines.push(`- **Venue:** ${item.venue}`);
  if (item.technology?.length) {
    lines.push(`- **Topics & technologies:** ${item.technology.join(", ")}`);
  }
  if (item._updatedAt) lines.push(`- **Updated:** ${item._updatedAt.slice(0, 10)}`);

  const body = portableTextToMarkdown(item.body);
  if (body) {
    const shifted =
      headingLevel === "##"
        ? body.replace(/^(#{2,5})\s/gm, "$1# ")
        : body;
    lines.push("", shifted);
  }

  const validLinks = (item.proofLinks ?? []).filter((link) => httpUrl(link.url));
  const video = httpUrl(item.videoUrl);
  if (validLinks.length || video) {
    lines.push("", `${headingLevel}# Links`);
    for (const link of validLinks) {
      lines.push(`- [${link.label}](${httpUrl(link.url)})`);
    }
    if (video) lines.push(`- [Demo video](${video})`);
  }

  const cover = coverFor(item);
  const mediaList = [cover, ...(item.gallery ?? [])].filter(
    (m): m is Media => Boolean(m?.url),
  );
  if (mediaList.length) {
    lines.push("", `${headingLevel}# Figures & media`);
    for (const media of mediaList) {
      const url = absoluteUrl(media.url);
      if (!url) continue;
      lines.push(`- ![${media.alt || ""}](${url})${media.caption ? ` — ${media.caption}` : ""}`);
    }
  }

  return lines.join("\n").trim();
}

export function renderCaseStudyMarkdown(
  item: CaseStudy,
  kind: ItemKind,
  portfolio: Portfolio,
): string {
  const sectionLabel = kind === "research" ? "Research & publications" : "Projects";
  return [
    renderCaseStudySections(item, kind, "#"),
    "",
    "---",
    "",
    `Author: [${portfolio.profile.name}](${SITE_URL}/index.md) · Section: ${sectionLabel} · Index: [${SITE_URL}/llms.txt](${SITE_URL}/llms.txt)`,
  ].join("\n") + "\n";
}

function renderProfileSections(portfolio: Portfolio): string[] {
  const lines: string[] = [
    `# ${portfolio.profile.name}`,
    `> ${portfolio.settings.headline}`,
    "",
    portfolio.settings.intro,
    "",
    `- **Canonical URL:** ${SITE_URL}/`,
    `- **LLM Index:** ${SITE_URL}/llms.txt`,
    `- **Full Markdown:** ${SITE_URL}/llms-full.txt`,
    `- **Availability:** ${portfolio.settings.availability}`,
    `- **Email:** ${portfolio.profile.email}`,
  ];

  for (const link of portfolio.profile.socialLinks) {
    const url = httpUrl(link.url);
    if (url) lines.push(`- **${link.label}:** ${url}`);
  }

  lines.push("", "## About", "", portfolio.profile.biography);

  if (portfolio.skills.length) {
    lines.push("", "## Skills");
    for (const skill of portfolio.skills) {
      lines.push(`- **${skill.title}:** ${skill.description || ""}`.trim());
    }
  }

  if (portfolio.experience.length) {
    lines.push("", "## Experience & leadership");
    for (const entry of portfolio.experience) {
      const header = [entry.title, entry.organization, entry.date]
        .filter(Boolean)
        .join(" — ");
      lines.push("", `### ${header}`);
      if (entry.description) lines.push("", entry.description);
      if (entry.highlights?.length) {
        lines.push("", ...entry.highlights.map((h) => `- ${h}`));
      }
    }
  }

  if (portfolio.education.length) {
    lines.push("", "## Education");
    for (const entry of portfolio.education) {
      const bits = [entry.organization, entry.date, entry.description].filter(
        Boolean,
      );
      lines.push(`- **${entry.title}**${bits.length ? ` — ${bits.join(" · ")}` : ""}`);
    }
  }

  if (portfolio.awards.length) {
    lines.push("", "## Awards & service");
    for (const award of portfolio.awards) {
      const bits = [award.organization, award.date].filter(Boolean).join(" · ");
      const desc = award.description ? ` — ${award.description}` : "";
      lines.push(`- **${award.title}**${bits ? ` (${bits})` : ""}${desc}`);
    }
  }

  if (portfolio.workshops.length) {
    lines.push("", "## Workshops & teaching");
    for (const workshop of portfolio.workshops) {
      const meta = [workshop.role, workshop.organization, workshop.date]
        .filter(Boolean)
        .join(" · ");
      lines.push(
        `- **${workshop.title}**${meta ? ` (${meta})` : ""}: ${workshop.description}`,
      );
    }
  }

  return lines;
}

export function renderHomeMarkdown(portfolio: Portfolio): string {
  const { papers, presentations } = splitPublications(portfolio.publications);
  const { ordered: orderedProjects } = orderProjects(portfolio.projects);
  const lines = renderProfileSections(portfolio);

  if (papers.length) {
    lines.push("", "## Research & publications", "");
    lines.push(...papers.map((item) => caseStudyLinkLine(item, "research")));
  }
  if (presentations.length) {
    lines.push("", "## Presentations", "");
    lines.push(
      ...presentations.map((item) => caseStudyLinkLine(item, "research")),
    );
  }
  if (orderedProjects.length) {
    lines.push("", "## Projects", "");
    lines.push(
      ...orderedProjects.map((item) => caseStudyLinkLine(item, "project")),
    );
  }

  return `${lines.join("\n").replace(/\n{3,}/g, "\n\n").trim()}\n`;
}

export function renderLlmsFullTxt(portfolio: Portfolio): string {
  const { papers, presentations } = splitPublications(portfolio.publications);
  const { ordered: orderedProjects } = orderProjects(portfolio.projects);
  const lines = renderProfileSections(portfolio);

  if (papers.length || presentations.length) {
    lines.push("", "---", "", "# Research & publications");
    for (const item of [...papers, ...presentations]) {
      lines.push("", renderCaseStudySections(item, "research", "##"));
    }
  }

  if (orderedProjects.length) {
    lines.push("", "---", "", "# Projects");
    for (const item of orderedProjects) {
      lines.push("", renderCaseStudySections(item, "project", "##"));
    }
  }

  return `${lines.join("\n").replace(/\n{3,}/g, "\n\n").trim()}\n`;
}

export function estimateTokens(text: string): number {
  return Math.ceil(text.length / 4);
}

export function markdownResponse(
  body: string,
  options: { canonicalHtmlUrl?: string; describedByUrl?: string } = {},
): Response {
  const linkParts: string[] = [];
  if (options.canonicalHtmlUrl) {
    linkParts.push(`<${options.canonicalHtmlUrl}>; rel="canonical"`);
  }
  linkParts.push(
    `<${options.describedByUrl ?? `${SITE_URL}/llms.txt`}>; rel="describedby"`,
  );

  return new Response(body, {
    status: 200,
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Cache-Control": MACHINE_CACHE_CONTROL,
      Vary: "Accept",
      "X-Markdown-Tokens": String(estimateTokens(body)),
      Link: linkParts.join(", "),
    },
  });
}
