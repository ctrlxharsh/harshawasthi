import type { NextConfig } from "next";

const markdownAcceptHeader = {
  type: "header" as const,
  key: "accept",
  value: ".*[tT]ext/[mM]arkdown.*",
};

const nextConfig: NextConfig = {
  agentRules: false,
  async redirects() {
    return [
      "projects",
      "research",
      "experience",
      "achievements",
      "activities",
      "journey",
    ].map((section) => ({
      source: `/${section}`,
      destination: `/#${section}`,
      permanent: false,
    }));
  },
  async headers() {
    return [
      {
        source: "/",
        headers: [
          {
            key: "Link",
            value:
              '</index.md>; rel="alternate"; type="text/markdown", </llms.txt>; rel="describedby", </feed.xml>; rel="alternate"; type="application/atom+xml"',
          },
          { key: "Vary", value: "Accept" },
        ],
      },
      {
        source: "/projects/:slug((?!.*\\.md$).*)",
        headers: [
          {
            key: "Link",
            value:
              '</projects/:slug.md>; rel="alternate"; type="text/markdown", </llms.txt>; rel="describedby"',
          },
          { key: "Vary", value: "Accept" },
        ],
      },
      {
        source: "/research/:slug((?!.*\\.md$).*)",
        headers: [
          {
            key: "Link",
            value:
              '</research/:slug.md>; rel="alternate"; type="text/markdown", </llms.txt>; rel="describedby"',
          },
          { key: "Vary", value: "Accept" },
        ],
      },
      {
        source: "/studio",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
      {
        source: "/studio/:path*",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
    ];
  },
  async rewrites() {
    return {
      beforeFiles: [
        {
          source: "/projects/:slug.md",
          destination: "/api/markdown/project/:slug",
        },
        {
          source: "/research/:slug.md",
          destination: "/api/markdown/research/:slug",
        },
        {
          source: "/",
          has: [markdownAcceptHeader],
          destination: "/index.md",
        },
        {
          source: "/projects/:slug((?!.*\\.md$).*)",
          has: [markdownAcceptHeader],
          destination: "/api/markdown/project/:slug",
        },
        {
          source: "/research/:slug((?!.*\\.md$).*)",
          has: [markdownAcceptHeader],
          destination: "/api/markdown/research/:slug",
        },
      ],
    };
  },
};

export default nextConfig;
