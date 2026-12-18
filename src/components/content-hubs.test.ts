import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const read = (path: string) => readFileSync(path, "utf-8");

describe("content hub presentation contracts", () => {
  it("keeps the tag index concise with separate popular and complete lists", () => {
    const source = read("src/pages/tags/index.astro");

    expect(source).toContain("const allTags =");
    expect(source).toContain('a.tagName.localeCompare(b.tagName, "zh-CN")');
    expect(source).toContain("const popularTags =");
    expect(source).toContain("tagCountMap.get(b.tag)");
    expect(source).toContain(".slice(0, 12)");
    expect(source).toContain('id="popular-tags-title"');
    expect(source).toContain('id="all-tags-title"');
    expect(source).toContain("常用标签");
    expect(source).toContain("全部标签");
    expect(source).toContain("allTags.length === 0");
    expect(source).not.toContain('type="search"');
  });

  it("keeps the wiki browse-first without repeating concept descriptions", () => {
    const source = read("src/pages/wiki/index.astro");

    expect(source.indexOf('class="wiki-domains section-nav"')).toBeLessThan(
      source.indexOf('class="wiki-explorer"')
    );
    expect(source).toContain("wiki-directory-list");
    expect(source).toContain('id="wiki-search-input"');
    expect(source).toContain('data-wiki-filter="all"');
    expect(source).toContain("data-wiki-filter={domain.key}");
    expect(source).toContain('aria-pressed="false"');
    expect(source).toContain("data-wiki-entry");
    // Descriptions remain searchable, but no longer fill the browse surface.
    expect(source).toContain("${item.title} ${item.description}");
    expect(source).not.toContain("<span>{item.description}</span>");
    expect(source).not.toContain("wiki-recommendations");
    expect(source).not.toContain("domain.description");
    expect(source).toContain("publication-shell");
  });

  it("lets short home fragments keep their natural height", () => {
    const fragmentCard = read("src/components/home/FragmentPreviewCard.astro");
    const homeEditorial = read("src/components/home/HomeEditorial.astro");

    expect(fragmentCard).not.toContain("sm:mt-8");
    expect(fragmentCard).not.toContain("sm:mb-8");
    expect(fragmentCard).not.toMatch(/min-h-|h-full.*flex-col|mt-auto/);
    expect(homeEditorial).toMatch(
      /\.home-notes-grid\s*\{[^}]*align-items: start/s
    );
    expect(fragmentCard).toContain("note-excerpt truncate");
    expect(fragmentCard).toContain("focus-visible:outline-2");
    expect(fragmentCard).toContain("note-date");
    expect(fragmentCard).not.toContain("note-thumbnail");
    expect(fragmentCard).not.toContain("hover:border-accent/55");
    expect(fragmentCard).not.toContain("shadow-sm");
    expect(fragmentCard.split("---")[1]).not.toMatch(/\bindex\??\s*:/);
    expect(homeEditorial).toContain('variant="lead"');
    expect(homeEditorial).toContain('href={withBase("/notes")}');
    expect(homeEditorial).toContain("日常手记");
    expect(homeEditorial).not.toContain("fragments.map((preview, index)");
  });

  it("uses the same reading measure for the main content and footer", () => {
    for (const file of [
      "src/components/Footer.astro",
      "src/layouts/Main.astro",
      "src/pages/wiki/index.astro",
      "src/pages/index.astro",
    ]) {
      expect(read(file)).toContain("publication-shell");
    }
    for (const file of [
      "src/layouts/PostDetails.astro",
      "src/pages/notes/index.astro",
      "src/pages/notes/[...page].astro",
      "src/layouts/WikiDetails.astro",
      "src/pages/comments.astro",
      "src/pages/feeds/index.astro",
    ]) {
      const main = read(file).split("<main")[1].split(">")[0];
      expect(main).toContain("reading-shell");
      expect(main).not.toContain("publication-shell");
      expect(read(file)).toContain("<Footer reading />");
    }
    expect(read("src/components/Footer.astro")).toContain(
      'reading ? "reading-shell" : "publication-shell"'
    );
    expect(read("src/styles/global.css")).toMatch(
      /@utility reading-shell\s*\{[^}]*max-width: calc\(var\(--reading-measure\) \+ 2 \* var\(--page-gutter\)\);/s
    );
  });

  it("shares the page heading and one tab layout across sections", () => {
    const blog = read("src/layouts/BlogIndex.astro");
    for (const file of [
      "src/layouts/Main.astro",
      "src/pages/notes/index.astro",
      "src/pages/notes/[...page].astro",
      "src/pages/wiki/index.astro",
    ]) {
      expect(read(file)).toContain("<ArchiveHero");
    }
    expect(blog).toContain("<BlogSectionNav");
    expect(read("src/components/post-list/BlogSectionNav.astro")).toContain(
      'class="section-links"'
    );
    expect(blog).not.toContain("blog-section-nav--gallery");
    expect(read("src/pages/index.astro")).not.toContain("padding-inline:");
  });

  it("uses quiet, readable accents for titles and dates", () => {
    const tokens = read("src/styles/design-tokens.css");
    expect(tokens).toContain("--accent: #3d6b7f");
    expect(tokens).toContain("color: var(--heading)");
    expect(tokens).not.toContain("--vibrant-");
    expect(tokens).not.toContain(".page-intro::before");
  });

  it("keeps latest-article feedback quiet and avoids claiming editorial selection", () => {
    const card = read("src/components/Card.astro");

    expect(card).toContain("home-featured-card");
    expect(card).not.toContain("home-lift-card");
    expect(card).not.toContain("blur-3xl");
    expect(card).not.toContain('featured: "精选"');
    expect(card).toContain("background: var(--interactive-hover)");
    expect(card).toContain("focus-visible:outline-accent");
  });
});
