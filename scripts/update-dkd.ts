// Updates only the DKD-QWEN project in Sanity, from lib/seed.ts. The cover image is left alone.
// Dry run:  npx sanity exec scripts/update-dkd.ts --with-user-token
// Publish:  APPLY=1 npx sanity exec scripts/update-dkd.ts --with-user-token
import { getCliClient } from "sanity/cli";
import { readFile, writeFile } from "node:fs/promises";
import { basename, join } from "node:path";
import { tmpdir } from "node:os";
import { seed } from "../lib/seed";

const id = "project-dkd-qwen";
const client = getCliClient({ apiVersion: "2026-03-01" }).withConfig({
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || "mke2ofjc",
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET || "production",
  useCdn: false,
  perspective: "raw",
});

async function main() {
  const entry = seed.projects.find((item) => item._id === id);
  if (!entry?.gallery) throw new Error("DKD entry not found in seed.");
  const current = await client.getDocument(id);
  if (!current) throw new Error(`${id} does not exist in Sanity.`);
  if (await client.getDocument(`drafts.${id}`))
    throw new Error("An unpublished draft exists. Publish or discard it in Studio first.");

  const { category, summary, technology, body } = entry;
  const fields = { category, summary, technology, body };
  for (const [key, value] of Object.entries(fields))
    console.log(`\n${key}\n  now: ${JSON.stringify(current[key])}\n  new: ${JSON.stringify(value)}`);
  console.log(`\ngallery: ${entry.gallery.map((media) => media.url).join(", ")}`);

  if (process.env.APPLY !== "1") {
    console.log("\nDry run: nothing was changed.");
    return;
  }

  const backup = join(tmpdir(), `${id}-${current._rev}.json`);
  await writeFile(backup, JSON.stringify(current, null, 2));
  console.log(`Backup saved to ${backup}`);

  const gallery = await Promise.all(
    entry.gallery.map(async ({ url, ...media }, index) => {
      const file = new URL(`../public${url}`, import.meta.url);
      const asset = await client.assets.upload("image", await readFile(file), { filename: basename(url!) });
      return { ...media, _key: `item-${index}`, _type: "media", asset: { _type: "reference", _ref: asset._id } };
    }),
  );
  await client.patch(id).ifRevisionId(current._rev).set({ ...fields, gallery }).commit();
  console.log("Published the DKD-QWEN update.");
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
