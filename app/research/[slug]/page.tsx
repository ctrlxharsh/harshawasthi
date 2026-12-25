import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CaseStudyPage } from "@/components/CaseStudyPage";
import { findCaseStudy, getPortfolio } from "@/sanity/content";
import { DEFAULT_OG_IMAGE, coverFor, itemMarkdownPath, itemPath } from "@/lib/site";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const [{ slug }, portfolio] = await Promise.all([params, getPortfolio()]);
  const item = findCaseStudy(portfolio, "research", slug);
  if (!item) return {};

  const coverUrl = coverFor(item)?.url || DEFAULT_OG_IMAGE;
  return {
    title: `${item.title} | ${portfolio.profile.name}`,
    description: item.summary,
    alternates: {
      canonical: itemPath("research", item.slug),
      types: {
        "text/markdown": itemMarkdownPath("research", item.slug),
      },
    },
    openGraph: {
      title: `${item.title} | ${portfolio.profile.name}`,
      description: item.summary,
      url: itemPath("research", item.slug),
      type: "article",
      images: [{ url: coverUrl, alt: coverFor(item)?.alt || item.title }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${item.title} | ${portfolio.profile.name}`,
      description: item.summary,
      images: [coverUrl],
    },
  };
}

export default async function ResearchPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const [{ slug }, portfolio] = await Promise.all([params, getPortfolio()]);
  const item = findCaseStudy(portfolio, "research", slug);
  if (!item) notFound();

  return <CaseStudyPage portfolio={portfolio} item={item} kind="research" />;
}
