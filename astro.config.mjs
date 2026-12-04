// VEON demo base: technical setup only. Visual design comes from design/concept.md of each client.
import { defineConfig } from "astro/config";
import { readdir, readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { join } from "node:path";

// With the default base "/", asset URLs are rewritten to relative ones after the build, so dist/index.html
// also opens straight from disk (file://) for screenshots and review. A custom --base (GitHub Pages) is left as is.
const relativeAssets = {
  name: "relative-assets",
  hooks: {
    "astro:build:done": async ({ dir }) => {
      const root = fileURLToPath(dir);
      const html = join(root, "index.html");
      let page = await readFile(html, "utf8");
      if (!page.includes('"/_astro/')) return;
      page = page.replaceAll('"/_astro/', '"./_astro/').replaceAll(", /_astro/", ", ./_astro/").replaceAll("url(/_astro/", "url(./_astro/");
      await writeFile(html, page);
      const assets = join(root, "_astro");
      for (const f of await readdir(assets)) {
        if (!f.endsWith(".css")) continue;
        const p = join(assets, f);
        const css = await readFile(p, "utf8");
        await writeFile(p, css.replaceAll("url(/_astro/", "url(./"));
      }
    },
  },
};

export default defineConfig({
  build: { inlineStylesheets: "auto" },
  compressHTML: true,
  devToolbar: { enabled: false },
  integrations: [relativeAssets],
});
