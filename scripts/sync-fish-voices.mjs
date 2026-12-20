import { existsSync } from "node:fs";
import { writeFile } from "node:fs/promises";

const author = "d8b0991f96b44e489422ca2ddf0bd31d";
const output = new URL("../public/demo/fish-voices.json", import.meta.url);
const pageSize = 100;
const key = process.env.FISH_API_KEY;
if (!key) throw new Error("Set FISH_API_KEY before syncing the voice catalog.");

async function page(number) {
  const query = new URLSearchParams({
    author_id: author,
    page_number: String(number),
    page_size: String(pageSize),
  });
  const response = await fetch(`https://api.fish.audio/model?${query}`, {
    headers: { Authorization: `Bearer ${key}` },
    redirect: "error",
    signal: AbortSignal.timeout(15_000),
  });
  if (!response.ok)
    throw new Error(`Fish voice list returned ${response.status}.`);
  return response.json();
}

const first = await page(1);
const pages = await Promise.all(
  Array.from({ length: Math.ceil(first.total / pageSize) - 1 }, (_, index) =>
    page(index + 2),
  ),
);
const items = [first, ...pages].flatMap(({ items }) => items);
if (
  !items.length ||
  new Set(items.map(({ _id }) => _id)).size !== first.total ||
  items.some(
    (item) => item.author?._id !== author || item.visibility !== "public",
  )
) {
  throw new Error(
    "Fish returned an incomplete official public catalog. Run the sync again.",
  );
}

const catalog = items.map((item) => {
  const tags = [...new Set(item.tags.map((tag) => tag.trim().toLowerCase()))];
  const voiceTypes = ["female", "male", "neutral"].filter((type) =>
    tags.includes(type),
  );
  const providerPreview = item.samples?.find(({ audio }) =>
    /^https:\/\/platform\.r2\.fish\.audio\/(?:task|tasks\/\d{4}-\d{2}-\d{2})\/[a-f0-9]+\.mp3$/.test(
      audio,
    ),
  )?.audio;
  const localPreview = `/demo/preset-voices/fish-${item._id}.mp3`;
  const preview =
    providerPreview ||
    (existsSync(new URL(`../public${localPreview}`, import.meta.url))
      ? localPreview
      : undefined);
  return {
    id: `fish:${item._id}`,
    name: item.title,
    description: item.description.trim(),
    voiceTypes,
    tags: tags.filter((tag) => tag && !voiceTypes.includes(tag)),
    languages: [
      ...new Set(item.languages.map((code) => code.toLowerCase())),
    ].sort(),
    cover: `https://public-platform.r2.fish.audio/${item.cover_image}`,
    ...(preview ? { preview } : {}),
  };
});

await writeFile(
  output,
  `[\n${catalog.map((entry) => `  ${JSON.stringify(entry)}`).join(",\n")}\n]\n`,
);
console.log(
  `Synced ${catalog.length} Fish Official voices, ${catalog.filter(({ description }) => description).length} with descriptions and ${catalog.filter(({ preview }) => preview).length} with previews.`,
);
