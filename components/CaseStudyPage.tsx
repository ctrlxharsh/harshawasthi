import Link from "next/link";
import { ArrowLeft, ArrowUpRight, FileText } from "lucide-react";
import { JsonLd } from "@/components/JsonLd";
import { PortableContent } from "@/components/PortableContent";
import { httpUrl } from "@/lib/links";
import { coverFor, itemMarkdownPath } from "@/lib/site";
import { buildCaseStudyJsonLd } from "@/lib/structured-data";
import type { CaseStudy, ItemKind, Portfolio } from "@/lib/types";

export function CaseStudyPage({
  portfolio,
  item,
  kind,
}: {
  portfolio: Portfolio;
  item: CaseStudy;
  kind: ItemKind;
}) {
  const cover = coverFor(item);
  const backHref = kind === "research" ? "/#research" : "/#projects";
  const backLabel = kind === "research" ? "Back to research" : "Back to projects";
  const markdownHref = itemMarkdownPath(kind, item.slug);
  const validLinks = (item.proofLinks ?? []).filter((link) => httpUrl(link.url));
  const videoHref = httpUrl(item.videoUrl);

  return (
    <>
      <JsonLd data={buildCaseStudyJsonLd(portfolio, item, kind)} />
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <header className="site-header">
        <Link className="wordmark" href="/" aria-label={`${portfolio.profile.name}, home`}>
          <img
            className="wordmark-symbol"
            src="/mark.png"
            alt=""
            width={36}
            height={36}
          />
          <span>{portfolio.profile.name}</span>
        </Link>
        <nav className="nav-links" aria-label="Main navigation">
          <Link href="/#research">{portfolio.settings.researchLabel}</Link>
          <Link href="/#experience">{portfolio.settings.experienceLabel}</Link>
          <Link href="/#journey">{portfolio.settings.educationLabel}</Link>
          <Link href="/#projects">{portfolio.settings.projectsLabel}</Link>
          <Link className="nav-contact" href="/#contact">
            {portfolio.settings.contactLabel} <ArrowUpRight size={15} />
          </Link>
        </nav>
      </header>

      <main id="main" className="case-page">
        <div className="container">
          <nav className="case-page-nav" aria-label="Breadcrumb">
            <Link className="text-action" href={backHref}>
              <ArrowLeft size={16} /> {backLabel}
            </Link>
            <a className="case-md-link" href={markdownHref} type="text/markdown">
              <FileText size={14} /> View as Markdown
            </a>
          </nav>

          <article className="case-page-article">
            <div className={`case-visual art-${item.accent || "blue"}`}>
              {cover?.url ? (
                <img src={cover.url} alt={cover.alt || ""} fetchPriority="high" />
              ) : (
                <>
                  <div className="art-ring art-ring-one" />
                  <div className="art-ring art-ring-two" />
                  <span>{item.category}</span>
                </>
              )}
            </div>
            {cover?.caption && <p className="case-caption">{cover.caption}</p>}

            <div className="case-header">
              <span className="section-kicker">
                {item.category} {item.date && `· ${item.date}`}
              </span>
              <h1>{item.title}</h1>
              <p className="case-summary">{item.summary}</p>
              {(item.authors || item.venue) && (
                <p className="case-byline">
                  {[item.authors, item.venue].filter(Boolean).join(" · ")}
                </p>
              )}
              {!!validLinks.length && (
                <div className="case-links">
                  {validLinks.map((link) => (
                    <a
                      className="pill pill-outline"
                      key={link.url}
                      href={httpUrl(link.url)}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {link.label} <ArrowUpRight size={15} />
                    </a>
                  ))}
                </div>
              )}
            </div>

            <div className="case-body">
              {!!item.technology?.length && (
                <div className="case-tags">
                  {item.technology.map((tag) => (
                    <span key={tag}>{tag}</span>
                  ))}
                </div>
              )}
              {item.body && <PortableContent value={item.body} />}
              {videoHref && (
                <p>
                  <a href={videoHref} target="_blank" rel="noopener noreferrer">
                    Watch demo video ↗
                  </a>
                </p>
              )}
              {!!item.gallery?.length && (
                <div className="case-gallery">
                  {item.gallery.map(
                    (image, i) =>
                      image.url && (
                        <figure key={image.url + i}>
                          <img
                            src={image.url}
                            alt={image.alt || ""}
                            loading="lazy"
                          />
                          {image.caption && (
                            <figcaption>{image.caption}</figcaption>
                          )}
                        </figure>
                      ),
                  )}
                </div>
              )}
            </div>
          </article>
        </div>
      </main>

      <footer className="site-footer">
        <span>
          © {new Date().getFullYear()} {portfolio.profile.name}
        </span>
        <div className="footer-links">
          <a href="/llms.txt">llms.txt</a>
          <a href="/feed.xml">Atom feed</a>
          <Link href="/">All work</Link>
        </div>
      </footer>
    </>
  );
}
