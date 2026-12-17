import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const OWNED_SOURCE_FILES = [
  "astro.config.ts",
  "src/layouts/Layout.astro",
  "src/styles/global.css",
  "src/utils/generateOgImages.ts",
  "src/utils/loadLocalFont.ts",
  "src/utils/og-templates/post.js",
  "src/utils/og-templates/site.js",
  "src/pages/og.png.ts",
  "src/pages/posts/[...slug]/cover.png.ts",
  "src/pages/posts/[...slug]/index.png.ts",
];

describe("owned font sources", () => {
  it("do not reference remote font CDNs", () => {
    const source = OWNED_SOURCE_FILES.map(file =>
      readFileSync(file, "utf8")
    ).join("\n");

    expect(source).not.toMatch(
      /fonts\.googleapis\.com|fonts\.gstatic\.com|api\.fontsource\.org|cdn\.jsdelivr\.net/
    );
  });

  it("uses the same local font for navigation, search and reading", () => {
    const styles = readFileSync("src/styles/global.css", "utf8");
    expect(styles).toMatch(/--font-site:\s*"LXGW WenKai"/);
    expect(styles).toContain("--font-sans: var(--font-site)");
    expect(styles).toContain("--font-serif: var(--font-site)");
    expect(readFileSync("src/pages/search.astro", "utf8")).toContain(
      "--pf-font: var(--font-site)"
    );
    for (const file of ["global", "article-reading", "reading-navigation"]) {
      expect(readFileSync(`src/styles/${file}.css`, "utf8")).not.toMatch(
        /font-family:\s*var\(--font-(noto|mono)/
      );
    }
  });

  it("does not preload all Astro page font shards from Layout", () => {
    const layout = readFileSync("src/layouts/Layout.astro", "utf8");

    const styles = readFileSync("src/styles/global.css", "utf8");
    expect(layout).not.toContain("<Font ");
    expect(styles).toContain(
      '@import "@fontsource-variable/noto-sans-sc/wght.css"'
    );
    expect(styles).toContain(
      '@import "@fontsource-variable/noto-serif-sc/wght.css"'
    );
    expect(layout).not.toMatch(/<Font[^>]+preload/);
  });
});
