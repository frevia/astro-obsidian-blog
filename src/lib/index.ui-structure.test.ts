import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";

describe("home page UI structure", () => {
  it("does not include quick entry section", () => {
    const source = readFileSync("src/pages/index.astro", "utf-8");

    expect(source).not.toContain('id="home-entry-points"');
    expect(source).not.toContain('aria-labelledby="home-entry-heading"');
    expect(source).not.toContain('<h2 id="home-entry-heading"');
    expect(source).not.toContain("快速入口");
  });
});

describe("typography readability baseline", () => {
  it("avoids excessive text-xs in core content blocks", () => {
    const feeds = readFileSync("src/pages/feeds/index.astro", "utf-8");
    const archives = readFileSync("src/pages/archives/index.astro", "utf-8");

    expect(feeds).not.toContain("text-xs");
    expect(archives).not.toContain("text-xs");
  });
});

describe("empty-state visual consistency", () => {
  it("uses consistent empty-state container class", () => {
    const feeds = readFileSync("src/pages/feeds/index.astro", "utf-8");
    const notes = readFileSync("src/pages/notes/[...page].astro", "utf-8");
    const diaryLoadState = readFileSync(
      "src/components/diary/DiaryLoadState.tsx",
      "utf-8"
    );
    const globalCss = readFileSync("src/styles/global.css", "utf-8");

    expect(feeds).toContain("empty-state-card");
    expect(notes).toContain("empty-state-card");
    expect(diaryLoadState).toContain("empty-state-card");
    expect(globalCss).toContain(".empty-state-card");
  });
});

describe("neighbor and about page presentation", () => {
  it("keeps the neighbor feed interactive on first load", () => {
    const feeds = readFileSync("src/pages/feeds/index.astro", "utf-8");
    const feedsClient = readFileSync("public/feeds.js", "utf-8");

    expect(feeds).toContain("feeds-overview");
    expect(feeds).toContain('id="feeds-latest"');
    expect(feeds).toContain("document.readyState");
    expect(feeds).toContain("DOMContentLoaded");
    expect(feedsClient).toContain("data-feed-item");
    expect(feedsClient).toContain("feeds-card-site-link");
    expect(feedsClient).toContain("feeds-card-article-link");
  });

  it("renders a structured about hero and metrics section", () => {
    const about = readFileSync("src/layouts/AboutLayout.astro", "utf-8");
    const aboutPage = readFileSync("src/pages/about.mdx", "utf-8");
    const aboutCss = readFileSync("src/styles/about-page.css", "utf-8");

    expect(about).toContain('class="about-page');
    expect(aboutPage).toContain('<h1 id="about-story-title">');
    expect(about).toContain('href="#about-comments"');
    expect(about).toContain('id="about-comments"');
    expect(about).toContain("about-hero");
    expect(about).toContain('class="about-hero-image"');
    expect(about).toContain('from "astro:assets"');
    expect(about).toContain("about-stat-grid");
    expect(aboutPage).toContain('class="about-story"');
    expect(aboutPage).toContain('class="about-story-copy"');
    expect(about).toContain('class="about-signature"');
    expect(about.indexOf("<slot />")).toBeLessThan(
      about.indexOf('class="about-stats"')
    );
    expect(about.indexOf('class="about-stats"')).toBeLessThan(
      about.indexOf('class="about-signature"')
    );
    expect(aboutPage).not.toContain("DisintegrationImg");
    expect(aboutPage).not.toContain('class="about-portrait');
    expect(about).toContain('id="running-days"');
    expect(aboutPage).toContain("description:");
    expect(aboutCss).toContain(".about-hero");
    expect(aboutCss).toContain(".about-stat-grid");
    expect(aboutCss).toContain(".about-story");
    expect(aboutCss).toContain(".about-hero-image");
    expect(aboutCss).toContain("object-fit: cover");
    expect(aboutCss).toContain("text-wrap: balance");
    expect(aboutCss).toContain("repeat(3, minmax(0, 1fr))");
  });
});
