import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { seed } from "../lib/seed";
import { httpUrl, selectionFromLocation, selectionFromParams } from "../lib/links";
import {
  renderCaseStudyMarkdown,
  renderHomeMarkdown,
  renderLlmsFullTxt,
  renderLlmsTxt,
} from "../lib/markdown";
import { absoluteUrl, coverFor, itemPath } from "../lib/site";
import {
  buildCaseStudyJsonLd,
  buildHomeJsonLd,
  safeJsonLd,
} from "../lib/structured-data";

const slugs = [...seed.projects, ...seed.publications].map((item) => item.slug);
assert.equal(
  new Set(slugs).size,
  slugs.length,
  "All item slugs should be unique",
);
assert.deepEqual(
  seed.projects
    .filter((item) => item.featuredOnHome)
    .sort((a, b) => (a.featuredOrder ?? 0) - (b.featuredOrder ?? 0))
    .map((item) => item.slug),
  ["driveo", "air-quality-estimation", "newssure", "agenda-ai"],
);
assert.deepEqual(selectionFromParams(new URLSearchParams("research=lagps")), {
  kind: "research",
  slug: "lagps",
});
assert.deepEqual(selectionFromParams(new URLSearchParams("project=driveo")), {
  kind: "project",
  slug: "driveo",
});
assert.equal(selectionFromParams(new URLSearchParams()), null);
assert.deepEqual(selectionFromLocation("/projects/dkd-qwen", ""), {
  kind: "project",
  slug: "dkd-qwen",
});
assert.deepEqual(selectionFromLocation("/research/lagps.md", ""), {
  kind: "research",
  slug: "lagps",
});
assert.equal(selectionFromLocation("/", ""), null);
assert.equal(httpUrl("javascript:alert(1)"), undefined);
assert.equal(httpUrl("not a URL"), undefined);
assert.equal(httpUrl("https://example.com/paper"), "https://example.com/paper");
const steganography = seed.projects.find((item) => item.slug === "semantic-image-steganography");
assert.ok(steganography?.body?.length, "Steganography project needs its case study");
assert.ok(steganography.gallery);
assert.equal(steganography.gallery?.length, 2, "Both pipeline diagrams should be included");
for (const media of [steganography.image, ...steganography.gallery]) {
  assert.ok(media?.alt, "Project images need alternative text");
  assert.ok(media.url && existsSync(new URL(`../public${media.url}`, import.meta.url)), "Project images must exist locally");
}

const llms = renderLlmsTxt(seed);
assert.ok(llms.startsWith("# Harsh Awasthi\n> "), "llms.txt must start with H1 and blockquote");
assert.ok(!llms.includes("undefined") && !llms.includes("javascript:"), "llms.txt must stay clean");
for (const project of seed.projects) {
  assert.ok(llms.includes(itemPath("project", project.slug)), `llms.txt missing project ${project.slug}`);
  assert.equal(absoluteUrl(coverFor(project)?.url)?.startsWith("https://") ?? true, true);
}
for (const pub of seed.publications) {
  assert.ok(llms.includes(itemPath("research", pub.slug)), `llms.txt missing publication ${pub.slug}`);
}

const homeMd = renderHomeMarkdown(seed);
assert.ok(homeMd.includes("## Research & publications") && homeMd.includes("## Projects"));
assert.ok(homeMd.length < 30_000, "Home markdown should remain compact");

const llmsFull = renderLlmsFullTxt(seed);
assert.ok(llmsFull.includes("401,546 source records"), "llms-full.txt must include DKD-QWEN body");
assert.ok(llmsFull.includes("1,100 images using CVAT"), "llms-full.txt must include LaGPS body");

const minimalItemMd = renderCaseStudyMarkdown(
  {
    _id: "tmp",
    slug: "tmp-item",
    title: "Minimal",
    category: "Project",
    summary: "Short summary.",
  },
  "project",
  seed,
);
assert.ok(minimalItemMd.includes("# Minimal") && !minimalItemMd.includes("undefined"));

const homeLd = safeJsonLd(buildHomeJsonLd(seed));
const parsedHomeLd = JSON.parse(homeLd);
assert.equal(parsedHomeLd["@context"], "https://schema.org");
assert.ok(parsedHomeLd["@graph"].some((node: { "@type": string }) => node["@type"] === "Person"));
assert.ok(parsedHomeLd["@graph"].some((node: { "@type": string }) => node["@type"] === "ScholarlyArticle"));
assert.ok(parsedHomeLd["@graph"].some((node: { "@type": string }) => node["@type"] === "SoftwareSourceCode"));

const dkd = seed.projects.find((item) => item.slug === "dkd-qwen")!;
const dkdLd = JSON.parse(safeJsonLd(buildCaseStudyJsonLd(seed, dkd, "project")));
assert.ok(dkdLd["@graph"].some((node: { "@type": string }) => node["@type"] === "BreadcrumbList"));
assert.ok(!safeJsonLd({ x: "</script>" }).includes("</script>"), "JSON-LD must escape < characters");

console.log(
  `Portfolio content, Markdown (${homeMd.length}B home, ${llms.length}B llms.txt, ${llmsFull.length}B llms-full.txt), and JSON-LD checks passed.`,
);
