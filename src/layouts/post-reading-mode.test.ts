import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const source = () => readFileSync("src/layouts/PostDetails.astro", "utf-8");
const readingStyles = () =>
  readFileSync("src/styles/article-reading.css", "utf-8");
const navigationSource = () =>
  readFileSync("src/components/reading/reading-navigation.ts", "utf-8");
const legacyRailClass = ["article", "reading", "rail"].join("-");

describe("post reading mode", () => {
  it("renders the article hero, accent variables, and shared navigation as SSR markup", () => {
    const content = source();

    expect(content).toContain(
      'import ArticleHero from "@/components/article/ArticleHero.astro"'
    );
    expect(content).toContain(
      'import ReadingNavigation from "@/components/reading/ReadingNavigation.astro"'
    );
    expect(content).toContain('import "@/styles/article-reading.css"');
    expect(content).toContain("getArticleAccentStyle");
    expect(content).toContain('"article-page page-shell reading-shell');
    expect(content).toContain("<ArticleHero");
    expect(content).toContain('framed={section !== "articles"}');
    expect(content).toContain("<ReadingNavigation");
    expect(content).toContain("hasReadingNavigation && (");
    expect(content).toContain("outgoing={outgoingWikilinks}");
    expect(content).toContain(
      "relationsTitle={postDetailsLabels.wikilinksTitle}"
    );
    expect(content).not.toContain("<WikilinkPanel");
    expect(content).toContain('class="article-reading-body js-toc-content');
    expect(content).toContain('class="article-breadcrumbs"');
    expect(content).toContain("withBase(`/posts/sections/${section}/`)");
    expect(content).not.toContain("<BackButton");
  });

  it("keeps transition names deterministic and distinct for title and cover", () => {
    const content = source();

    expect(content).toContain(
      "const titleTransitionName = toTransitionName(title);"
    );
    expect(content).toContain(
      "const coverTransitionName = `${titleTransitionName}-cover`;"
    );
    expect(content).toContain('estimateReadingMinutes(post.body ?? "")');
    expect(content).toContain("resolveArticleCoverUrl(");
    expect(content).toContain("await optimizeImage(relativeCover");
    expect(content).toContain("showMedia={false}");
    expect(content).toContain("new URL(displayCover, Astro.site ?? Astro.url)");
  });

  it("keeps shared navigation and code-toolbar hooks in the lifecycle", () => {
    const content = source();
    const navigation = navigationSource();

    expect(navigation).toContain("[data-toc-link]");
    expect(content).toContain("<ReadingCodeCopy />");
    const copy = readFileSync(
      "src/components/article/ReadingCodeCopy.astro",
      "utf-8"
    );
    expect(copy).toContain("navigator.clipboard.writeText");
    expect(copy).toContain('"astro:page-load"');
    expect(content).toContain("window.__postDetailsCleanup?.()");
    expect(content).not.toContain("window.scrollTo");
  });

  it("lets the article body use the page container's available width", () => {
    const styles = readingStyles();

    expect(styles).toMatch(
      /@media \(min-width: 1024px\)[\s\S]*?\.article-reading-body\s*\{[\s\S]*?width:\s*100%;[\s\S]*?max-width:\s*none;/
    );
    expect(styles).toContain("line-height: 1.9");
    expect(styles).not.toContain(legacyRailClass);
  });
});
