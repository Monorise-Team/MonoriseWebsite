import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const REMOTE_BASE_URL = "https://raw.githubusercontent.com/Monorise-Team/MonoriseAssets/refs/heads/main/icons/";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const outDir = path.join(repoRoot, "public", "icons");
const faviconPath = path.join(repoRoot, "src", "app", "icon.svg");
const sourceArg = process.argv[2];

/**
 * Reads a UTF-8 file either from a local MonoriseAssets directory or from GitHub raw content.
 * @param {string} relativePath
 */
async function loadText(relativePath) {
  const cleanRel = relativePath.replace(/^\/+/, "");
  if (sourceArg) {
    const localPath = path.resolve(sourceArg, cleanRel);
    return readFile(localPath, "utf8");
  }

  const url = new URL(cleanRel, REMOTE_BASE_URL).href;
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Failed to fetch ${url}: ${response.status} ${response.statusText}`);
  }
  return response.text();
}

async function main() {
  const sourceLabel = sourceArg ? path.resolve(sourceArg) : REMOTE_BASE_URL;
  const manifest = JSON.parse(await loadText("manifest.json"));

  const monoriseMark = manifest.marks?.find((mark) => mark.slug === "monorise");
  if (!monoriseMark?.icons?.dark || !monoriseMark.icons.light || !monoriseMark.icons.mark) {
    throw new Error("manifest.json is missing marks[slug=monorise].icons (dark, light, mark)");
  }

  if (!Array.isArray(manifest.products) || manifest.products.length === 0) {
    throw new Error("manifest.json is missing products");
  }

  // Read all assets into memory before modifying public/icons/ so a read failure leaves disk untouched.
  const [monoriseDarkSvg, monoriseLightSvg, monoriseMarkSvg] = await Promise.all([
    loadText(monoriseMark.icons.dark),
    loadText(monoriseMark.icons.light),
    loadText(monoriseMark.icons.mark),
  ]);

  const productEntries = await Promise.all(
    manifest.products.map(async (product) => {
      if (!product.slug || !product.name || !product.defaultTheme || !product.icons?.brand) {
        throw new Error(`Invalid product entry in manifest.json: ${JSON.stringify(product)}`);
      }
      const svg = await loadText(product.icons.brand);
      const relativeTarget = `products/${product.slug}/${product.slug}-brand.svg`;
      return {
        slug: product.slug,
        name: product.name,
        defaultTheme: product.defaultTheme,
        iconPath: `/icons/${relativeTarget}`,
        targetFile: path.join(outDir, relativeTarget),
        svg,
      };
    }),
  );

  const siteManifest = {
    schema: manifest.schema ?? 1,
    monorise: {
      dark: "/icons/monorise/monorise.svg",
      light: "/icons/monorise/monorise-light.svg",
      mark: "/icons/monorise/monorise-mark.svg",
    },
    products: productEntries.map(({ slug, name, defaultTheme, iconPath }) => ({
      slug,
      name,
      defaultTheme,
      icon: iconPath,
    })),
  };

  await rm(outDir, { recursive: true, force: true });

  const filesToWrite = [
    { filePath: path.join(outDir, "monorise", "monorise.svg"), content: monoriseDarkSvg },
    { filePath: path.join(outDir, "monorise", "monorise-light.svg"), content: monoriseLightSvg },
    { filePath: path.join(outDir, "monorise", "monorise-mark.svg"), content: monoriseMarkSvg },
    ...productEntries.map((entry) => ({ filePath: entry.targetFile, content: entry.svg })),
    { filePath: path.join(outDir, "manifest.json"), content: `${JSON.stringify(siteManifest, null, 2)}\n` },
    { filePath: faviconPath, content: monoriseDarkSvg },
  ];

  for (const { filePath, content } of filesToWrite) {
    await mkdir(path.dirname(filePath), { recursive: true });
    await writeFile(filePath, content, "utf8");
  }

  console.log(`Synced ${filesToWrite.length} files from ${sourceLabel}:`);
  for (const { filePath } of filesToWrite) {
    console.log(`- ${path.relative(repoRoot, filePath)}`);
  }
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
