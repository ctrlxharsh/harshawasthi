import { httpUrl } from "./links";
import {
  DEFAULT_OG_IMAGE,
  SITE_URL,
  absoluteUrl,
  coverFor,
  itemPath,
  orderProjects,
  splitPublications,
} from "./site";
import type { CaseStudy, ItemKind, Portfolio } from "./types";

const PERSON_ID = `${SITE_URL}/#person`;
const WEBSITE_ID = `${SITE_URL}/#website`;

function personNode(portfolio: Portfolio) {
  const portraitUrl = absoluteUrl(portfolio.profile.portrait?.url);
  const knowsAbout = portfolio.skills.flatMap((skill) =>
    (skill.description ?? "")
      .split("·")
      .map((item) => item.trim())
      .filter(Boolean),
  );
  const sameAs = portfolio.profile.socialLinks
    .map((link) => httpUrl(link.url))
    .filter((url): url is string => Boolean(url));

  const alumniOf = portfolio.education
    .filter((edu) => edu.organization)
    .map((edu) => ({
      "@type": "EducationalOrganization",
      name: edu.organization,
    }));

  return {
    "@type": "Person",
    "@id": PERSON_ID,
    name: portfolio.profile.name,
    url: `${SITE_URL}/`,
    ...(portfolio.profile.email && { email: `mailto:${portfolio.profile.email}` }),
    description: portfolio.profile.biography,
    ...(portraitUrl && { image: portraitUrl }),
    ...(alumniOf.length && { alumniOf }),
    ...(knowsAbout.length && { knowsAbout }),
    ...(portfolio.awards.length && {
      award: portfolio.awards.map((award) =>
        [award.title, award.organization, award.date].filter(Boolean).join(" — "),
      ),
    }),
    ...(sameAs.length && { sameAs }),
  };
}

function caseStudyNode(item: CaseStudy, kind: ItemKind) {
  const url = `${SITE_URL}${itemPath(kind, item.slug)}`;
  const cover = coverFor(item);
  const imageUrl = absoluteUrl(cover?.url);
  const proofUrls = (item.proofLinks ?? [])
    .map((link) => httpUrl(link.url))
    .filter((link): link is string => Boolean(link));
  const repoUrl = proofUrls.find((link) => /^https?:\/\/(?:www\.)?github\.com\//i.test(link));
  const year = item.date?.match(/\b(19|20)\d{2}\b/)?.[0];
  const isPresentation = item.category?.toLowerCase() === "presentation";

  const base = {
    "@id": `${url}#${kind}`,
    url,
    description: item.summary,
    ...(imageUrl && { image: imageUrl }),
    ...(item.technology?.length && { keywords: item.technology.join(", ") }),
    ...(year && { datePublished: year }),
    ...(item._updatedAt && { dateModified: item._updatedAt }),
    ...(proofUrls.length && { sameAs: proofUrls }),
  };

  if (kind === "research" && !isPresentation) {
    const authors = item.authors
      ? item.authors
          .split(/,\s*|\s+and\s+/)
          .map((name) => name.trim())
          .filter(Boolean)
          .map((name) =>
            /harsh awasthi/i.test(name)
              ? { "@id": PERSON_ID }
              : { "@type": "Person", name },
          )
      : [{ "@id": PERSON_ID }];

    return {
      ...base,
      "@type": "ScholarlyArticle",
      headline: item.title,
      name: item.title,
      abstract: item.summary,
      author: authors,
      ...(item.venue && {
        isPartOf: { "@type": "PublicationEvent", name: item.venue },
      }),
    };
  }

  if (kind === "project" && repoUrl) {
    return {
      ...base,
      "@type": "SoftwareSourceCode",
      name: item.title,
      codeRepository: repoUrl,
      author: { "@id": PERSON_ID },
    };
  }

  return {
    ...base,
    "@type": "CreativeWork",
    name: item.title,
    author: { "@id": PERSON_ID },
    ...(item.venue && {
      locationCreated: { "@type": "Place", name: item.venue },
    }),
  };
}

export function buildHomeJsonLd(portfolio: Portfolio) {
  const { papers, presentations } = splitPublications(portfolio.publications);
  const { ordered: orderedProjects } = orderProjects(portfolio.projects);
  const workNodes = [
    ...papers.map((item) => caseStudyNode(item, "research")),
    ...presentations.map((item) => caseStudyNode(item, "research")),
    ...orderedProjects.map((item) => caseStudyNode(item, "project")),
  ];

  return {
    "@context": "https://schema.org",
    "@graph": [
      personNode(portfolio),
      {
        "@type": "WebSite",
        "@id": WEBSITE_ID,
        name: `${portfolio.profile.name} | Research & Engineering`,
        url: `${SITE_URL}/`,
        description: portfolio.settings.intro,
        inLanguage: "en",
        author: { "@id": PERSON_ID },
      },
      {
        "@type": "ProfilePage",
        "@id": `${SITE_URL}/#profilepage`,
        url: `${SITE_URL}/`,
        name: `${portfolio.profile.name} | Research & Engineering`,
        description: portfolio.settings.intro,
        primaryImageOfPage: absoluteUrl(
          portfolio.settings.heroImage?.url || DEFAULT_OG_IMAGE,
        ),
        mainEntity: { "@id": PERSON_ID },
        isPartOf: { "@id": WEBSITE_ID },
        hasPart: workNodes.map((node) => ({ "@id": node["@id"] })),
      },
      ...workNodes,
    ],
  };
}

export function buildCaseStudyJsonLd(
  portfolio: Portfolio,
  item: CaseStudy,
  kind: ItemKind,
) {
  const canonicalUrl = `${SITE_URL}${itemPath(kind, item.slug)}`;
  const sectionName =
    kind === "research" ? "Research & publications" : "Projects";
  const sectionAnchor = kind === "research" ? `${SITE_URL}/#research` : `${SITE_URL}/#projects`;

  return {
    "@context": "https://schema.org",
    "@graph": [
      personNode(portfolio),
      caseStudyNode(item, kind),
      {
        "@type": "BreadcrumbList",
        "@id": `${canonicalUrl}#breadcrumb`,
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: portfolio.profile.name,
            item: `${SITE_URL}/`,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: sectionName,
            item: sectionAnchor,
          },
          {
            "@type": "ListItem",
            position: 3,
            name: item.title,
            item: canonicalUrl,
          },
        ],
      },
    ],
  };
}

export function safeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
