import type { Metadata } from "next";
import { permanentRedirect } from "next/navigation";
import { findCaseStudy, getPortfolio } from "@/sanity/content";
import { SanityLive } from "@/sanity/client";
import { PortfolioPage } from "@/components/PortfolioPage";
import { JsonLd } from "@/components/JsonLd";
import { itemPath } from "@/lib/site";
import { buildHomeJsonLd } from "@/lib/structured-data";

export const metadata: Metadata = {
  alternates: {
    canonical: "/",
    types: {
      "text/markdown": "/index.md",
      "application/atom+xml": "/feed.xml",
    },
  },
  openGraph: {
    url: "/",
  },
};

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ project?: string; research?: string }>;
}) {
  const [portfolio, params] = await Promise.all([getPortfolio(), searchParams]);
  if (params.project && findCaseStudy(portfolio, "project", params.project)) {
    permanentRedirect(itemPath("project", params.project));
  }
  if (
    params.research &&
    findCaseStudy(portfolio, "research", params.research)
  ) {
    permanentRedirect(itemPath("research", params.research));
  }
  return (
    <>
      <JsonLd data={buildHomeJsonLd(portfolio)} />
      <PortfolioPage data={portfolio} initial={null} />
      <SanityLive action="refresh" />
    </>
  );
}
