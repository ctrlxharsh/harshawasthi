import { createClient } from "@sanity/client";
import { getCliClient } from "sanity/cli";
import { readFile } from "node:fs/promises";
import { basename } from "node:path";
import { seed } from "../lib/seed";
import type { Media } from "../lib/types";

const token = process.env.SANITY_WRITE_TOKEN;
const config = {
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || "mke2ofjc",
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET || "production",
  apiVersion: "2026-03-01",
  useCdn: false,
};
const client = token
  ? createClient({ ...config, token })
  : getCliClient({ apiVersion: config.apiVersion }).withConfig(config);

function keys<T extends object>(items: T[]) {
  return items.map((item, index) => ({ _key: `item-${index}`, ...item }));
}

async function main() {
  const documents: Array<{
    _id: string;
    _type: string;
    [key: string]: unknown;
  }> = [
    { _id: "siteSettings", _type: "siteSettings", ...seed.settings },
    {
      _id: "profile",
      _type: "profile",
      ...seed.profile,
      socialLinks: keys(seed.profile.socialLinks),
    },
    ...(["projects", "publications"] as const).flatMap((kind) =>
      seed[kind].map(({ slug, proofLinks, ...item }) => ({
        ...item,
        _type: kind === "projects" ? "project" : "publication",
        slug: { _type: "slug", current: slug },
        proofLinks: keys(proofLinks || []),
      })),
    ),
    ...seed.workshops.map((item) => ({ ...item, _type: "workshop" })),
    ...(["experience", "education", "awards", "skills"] as const).flatMap(
      (kind) =>
        seed[kind].map((item) => ({
          ...item,
          _type:
            kind === "awards" ? "award" : kind === "skills" ? "skill" : kind,
        })),
    ),
  ];
  const selectedIds = process.env.SANITY_IMPORT_IDS?.split(",");
  if (selectedIds?.some((id) => !documents.some((document) => document._id === id)))
    throw new Error("SANITY_IMPORT_IDS contains an unknown document ID.");
  const selected = documents.filter((document) => !selectedIds || selectedIds.includes(document._id));
  const existing = await client.fetch<string[]>("*[_id in $ids]._id", { ids: selected.map((document) => document._id) });
  const missing = selected.filter((document) => !existing.includes(document._id));
  if (!missing.length) {
    console.log("No new documents to import; existing documents were preserved.");
    return;
  }
  async function uploadMedia(media: Media & { _key?: string }) {
    if (!media.url?.startsWith("/")) return media;
    const { url, ...fields } = media;
    const file = new URL(`../public${url}`, import.meta.url);
    const asset = await client.assets.upload("image", await readFile(file), { filename: basename(url) });
    return { ...fields, _type: "media", asset: { _type: "reference", _ref: asset._id } };
  }
  const transaction = client.transaction();
  for (const document of missing) {
    if (document.image) document.image = await uploadMedia(document.image as Media);
    if (document.gallery) document.gallery = await Promise.all(keys(document.gallery as Media[]).map(uploadMedia));
    transaction.createIfNotExists(document);
  }
  const result = await transaction.commit();
  console.log(
    `Import complete: ${missing.length} new documents considered; existing documents were preserved. Transaction ${result.transactionId}.`,
  );
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
