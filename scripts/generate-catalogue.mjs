import { readdir, writeFile } from "node:fs/promises";
import { extname, basename, join } from "node:path";

const root = new URL("../", import.meta.url);
const extensions = new Set([".png", ".jpg", ".jpeg", ".webp", ".svg"]);
const categories = { Apple: [], "Other Apps": [] };
const rawRoot =
  "https://raw.githubusercontent.com/lastanswtcf/mac-Cons/main/";

async function findImages(directory) {
  const entries = await readdir(new URL(directory + "/", root), {
    withFileTypes: true,
  });

  for (const entry of entries) {
    const path = `${directory}/${entry.name}`;

    if (entry.isDirectory()) {
      await findImages(path);
      continue;
    }

    if (!entry.isFile()) continue;

    const extension = extname(entry.name);
    const format = extension.toLowerCase();
    if (!extensions.has(format)) continue;
    const name = basename(entry.name, extension);
    const category = /^apple(?:\s|$)/i.test(name)
      ? "Apple"
      : "Other Apps";

    const encodedPath = path
      .split("/")
      .map((part) => encodeURIComponent(part))
      .join("/");

    categories[category].push({
      name,
      rawUrl: rawRoot + encodedPath,
      format: format.slice(1),
    });
  }
}

await findImages("assets");

for (const icons of Object.values(categories)) {
  icons.sort((a, b) =>
    a.rawUrl.localeCompare(b.rawUrl, "en", { sensitivity: "base" }),
  );
}

await writeFile(
  join(root.pathname, "icon-catalogue.json"),
  JSON.stringify({ categories }, null, 2) + "\n",
);

console.log(
  `Catalogue generated: ${Object.values(categories).flat().length} icons.`,
);
