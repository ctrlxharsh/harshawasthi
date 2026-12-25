import type { ItemKind } from "./types";

export function httpUrl(value: string | undefined): string | undefined {
  if (!value) return undefined;
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:"
      ? url.href
      : undefined;
  } catch {
    return undefined;
  }
}

export function selectionFromParams(
  params: URLSearchParams,
): { kind: ItemKind; slug: string } | null {
  const project = params.get("project");
  const research = params.get("research");
  if (project) return { kind: "project", slug: project };
  if (research) return { kind: "research", slug: research };
  return null;
}

export function selectionFromLocation(
  pathname: string,
  search: string,
): { kind: ItemKind; slug: string } | null {
  const match = /^\/(projects|research)\/([^/]+?)(?:\.md)?\/?$/.exec(pathname);
  if (match) {
    try {
      const slug = decodeURIComponent(match[2]);
      if (slug) {
        return {
          kind: match[1] === "research" ? "research" : "project",
          slug,
        };
      }
    } catch {
      return null;
    }
  }
  return selectionFromParams(new URLSearchParams(search));
}
