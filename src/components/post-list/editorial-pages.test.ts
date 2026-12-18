import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const root = resolve(import.meta.dirname, "../..");
const source = (path: string) => readFileSync(resolve(root, path), "utf-8");

describe("editorial home and post list contracts", () => {
  it("keeps the home page focused on the SSR editorial selection", () => {
    const index = source("pages/index.astro");

    expect(index).toContain("<HomeEditorial");
    expect(index).toContain("buildFragmentPreviews(initialParsedEntries, 2)");
    expect(index).not.toContain("<DiaryFeed");
    expect(index).not.toContain("<DiaryLoadMore");
    expect(index).not.toContain("client:");
    expect(index).not.toContain("<DiaryTimeline");
  });

  it("uses the shared selection for the lead, updates, picks and footprint", () => {
    const index = source("pages/index.astro");
    const editorialHome = source("components/home/HomeEditorial.astro");
    expect(index).toContain("selectHomePosts(publishedPosts)");
    expect(index).toContain("posts={footprintCandidates}");
    expect(editorialHome).toContain('variant="lead"');
    expect(editorialHome).toContain('variant="recent"');
  });

  it("moves the full Notes feed and pagination island to /notes", () => {
    const notes = source("pages/notes/index.astro");

    expect(notes).toContain("<ArchiveHero");
    expect(notes).toContain("<DiaryFeed");
    expect(notes).toContain("<DiaryLoadMore");
    expect(notes.match(/client:(?:load|idle|visible|media|only)/g)).toEqual([
      "client:visible",
    ]);
    expect(notes).toContain('rootMargin: "800px"');
    expect(notes).toContain('aria-label="Notes 时间线"');
    expect(notes).not.toContain("<HomeEditorial");
  });

  it("keeps quarterly Notes pages static and preserves old diary redirects", () => {
    const notesQuarter = source("pages/notes/[...page].astro");
    const legacyQuarter = source("pages/diary/[...page].astro");

    expect(notesQuarter).toContain("<DiaryFeed");
    expect(notesQuarter).toContain("/notes/");
    expect(notesQuarter).toContain("newerQuarter");
    expect(notesQuarter).toContain("olderQuarter");
    expect(notesQuarter).not.toMatch(/client:(?:load|idle|visible|media|only)/);
    expect(legacyQuarter).toContain("Astro.redirect");
    expect(legacyQuarter).toContain("import.meta.env.BASE_URL");
    expect(legacyQuarter).toContain("/notes/");
    expect(legacyQuarter).not.toContain("<DiaryFeed");
  });

  it("keeps post sorting, pagination and a zero-JS editorial list", () => {
    const posts = source("pages/posts/[...page].astro");

    const sections = source("pages/posts/sections/[section]/[...page].astro");
    const blogIndex = source("layouts/BlogIndex.astro");

    expect(posts).toContain("paginate(getSortedPosts(posts)");
    expect(sections).toContain('getSortedPosts(await getCollection("blog"))');
    for (const route of [posts, sections]) {
      expect(route).toContain("pageSize: SITE.postPerPage");
      expect(route).toContain("<BlogIndex");
    }
    expect(blogIndex).toContain("<EditorialYear");
    expect(blogIndex).toContain("<Pagination {page} />");
    expect(blogIndex).toContain("<BlogSectionNav");
    expect(source("components/post-list/BlogSectionNav.astro")).toContain(
      'href={withBase("/tags")}'
    );
    expect(blogIndex).not.toMatch(/client:(?:load|idle|visible|media|only)/);
  });

  it("groups all posts by publication year with section labels and optional covers", () => {
    const index = source("layouts/BlogIndex.astro");
    const feed = index
      .split("!section && !tag ? (")[1]
      .split('section === "books"')[0];
    expect(feed).toContain("years.map(year");
    expect(feed).toContain("postsByYear[year].map(post");
    expect(index).toContain("writing-mode: vertical-rl");
    expect(feed).toContain('variant="feed"');
    expect(feed).toContain("blogSections[getBlogSection(post)]");
    expect(feed).not.toContain("EditorialYear");
    const item = source("components/post-list/PostBrowseItem.astro");
    expect(item).toMatch(
      /const useCover =[^;]*variant === "feed"[^;]*Boolean\(cover\)/
    );
    const coverStart = item.search(/useCover\s*&&\s*cover\s*&&/);
    expect(coverStart).toBeGreaterThan(-1);
    expect(coverStart).toBeLessThan(item.indexOf('class="browse-copy"'));
    const styles = item.slice(
      item.indexOf(".browse-item--feed + .browse-item--feed"),
      item.indexOf(".browse-item--text {")
    );
    expect(styles).toContain("8.5rem minmax(0, 1fr)");
    expect(styles).toContain("4.5rem minmax(0, 1fr)");
    expect(styles).not.toContain("grid-area:");
    expect(styles).not.toContain("order: -1");
    expect(styles).toContain(".browse-item--feed + .browse-item--feed");
    expect(styles).toContain("border-top: 1px solid var(--border)");
    expect(styles).not.toContain("border-radius: var(--radius-card)");
    expect(styles).toContain(".browse-link:is(:hover, :focus-visible)");
    const copy = item.split('class="browse-copy"')[1].split("</div>")[0];
    expect(copy.indexOf("<Heading>")).toBeLessThan(
      copy.indexOf("browse-description")
    );
    expect(copy.indexOf("browse-description")).toBeLessThan(
      copy.indexOf("browse-meta")
    );
    const meta = copy.split('class="browse-meta"')[1];
    expect(meta.indexOf("<time")).toBeLessThan(meta.indexOf("<span>{topic}"));
  });

  it("uses one cover frame across book and media lists, including albums", () => {
    const item = source("components/post-list/PostBrowseItem.astro");
    const shelf = source("components/post-list/WorkShelf.astro");
    const frame = source("components/post-list/WorkCover.astro");

    expect(item).toContain('section === "books" || section === "media"');
    expect(item).toContain("<WorkCover");
    expect(shelf).toContain("<WorkCover");
    expect(shelf).toContain('album={work.kind === "audio"}');
    expect(shelf).toContain("grid-template-columns: subgrid");
    expect(frame).toContain("aspect-ratio: 7 / 10");
    expect(frame).toMatch(
      /\.work-cover :global\(\.work-art\)[^}]*width: 100%;[^}]*height: 100%;[^}]*object-fit: cover;/
    );
    expect(frame).toMatch(
      /\.album :global\(\.work-art\)[^}]*object-fit: contain;/
    );
  });

  it("uses a text list for articles and cover grids for the visual sections", () => {
    const editorialYear = source("components/post-list/EditorialYear.astro");
    const blogIndex = source("layouts/BlogIndex.astro");
    const item = source("components/post-list/PostBrowseItem.astro");

    expect(editorialYear).toContain('variant="text"');
    const coverCondition = item.split("const useCover =")[1].split(";")[0];
    expect(coverCondition).toContain('variant === "lead"');
    expect(coverCondition).toContain('variant === "recent"');
    expect(coverCondition).not.toContain('variant === "text"');
    expect(blogIndex).toMatch(
      /<WorkShelf\s+posts=\{postsByYear\[year\]\}\s+section="books"/
    );
    expect(blogIndex).toContain('<WorkShelf posts={page.data} section="media"');
    expect(blogIndex).toContain('<PostBrowseItem {post} variant="travel"');
    expect(blogIndex).toContain('href={withBase("/footprint")}');
    expect(blogIndex).toContain("<TravelPhotos {post} />");
    expect(item).not.toContain("browse-link--vertical-photo");
    expect(item).toContain("travelDate(event)");
    expect(item).toContain("formatEventPeriod(event)");
  });

  it("keeps tag results on the same compact presentation", () => {
    const tagPage = source("pages/posts/[tag]/[...page].astro");
    expect(source("pages/tags/index.astro")).toContain(
      '<BlogSectionNav active="tags"'
    );
    expect(tagPage).toContain("pageSize: SITE.postPerPage");
    expect(tagPage).toContain("<BlogIndex {page}");
  });

  it("publishes content and view-transition hooks on shared cards", () => {
    const card = source("components/Card.astro");

    expect(card).toContain("data-content-kind={contentKind}");
    expect(card).toContain("data-cover-orientation={!isStandard");
    expect(card).toContain("data-transition-title={titleTransitionName}");
    expect(card).toContain("data-transition-cover={coverTransitionName}");
    expect(card).toContain("transition:name={titleTransitionName}");
    expect(card).toContain("transition:name={coverTransitionName}");
    expect(card).toContain("post-card-editorial");
    expect(card).toContain("classifyCoverOrientation(data.cover)");
    expect(card).toContain('coverOrientation === "portrait"');
    expect(card).toContain('coverOrientation === "landscape"');
    expect(card).toContain("const editorialCoverSizes =");
    expect(card).toContain("max-height: 150px");
    expect(card).toContain("max-height: 100px");
    expect(card).toContain("toYMDInTimeZone(published, timezone)");
    expect(card).toContain("post-card-excerpt line-clamp-2");
    expect(card).toContain("const hasAuthoredCover = Boolean(data.cover);");
    expect(card).toContain("const cardCover = isStandard");
    expect(card).toContain("data.cover ?? fallbackCover");
    expect(card).not.toContain('"aspect-[4/3] w-24 rounded-xl sm:w-48"');
    expect(card).toContain('"aspect-video w-full rounded-xl sm:w-[52%]"');
    expect(card).toContain(
      'isFeatured && Boolean(cardCover) && mediaAlign === "start"'
    );
    expect(card).toContain(
      'isFeatured && Boolean(cardCover) && mediaAlign === "end"'
    );
    expect(card).toContain("width: 100%");
    expect(card).toContain("height: auto");
    expect(card).toContain("margin: 0");
    expect(card).toContain("object-cover");
    expect(card).toContain("object-contain");
    expect(card).not.toContain("decorative");
    expect(card).not.toContain("ariaHidden");
    expect(card).toContain("preserveAspect={hasAuthoredCover}");
    expect(card).toContain('fit="contain"');
    expect(card.match(/fit="cover"/g)).toHaveLength(1);
    expect(card.match(/style="height: 100%;"/g)).toHaveLength(1);
    expect(card).toMatch(
      /style=\{\s*isEditorial \|\| isCompactCover\s*\? undefined\s*: "height: 100%;"/
    );
    expect(card).not.toContain("blur-md");
    expect(card).toContain("post-card-cover-frame");
    expect(card).not.toContain("!isEditorial && (");
    expect(card).not.toContain("post-card-cover-backdrop");
    expect(card).toContain("post-card-cover-image");
    expect(card).not.toContain(".post-card-cover-frame::before");
    expect(card).not.toContain(".post-card-cover-frame::after");
    expect(card).toContain('"border border-border/60 bg-muted/15": isStandard');
    expect(card).toContain(":global(.post-card-cover-image)");
    expect(card).toContain("animation: none");
    expect(card).not.toContain("transform: translateY(-2px)");
    expect(card).toContain("background: var(--interactive-hover)");
    expect(card).not.toContain("translateY(-2px) scale(1.025)");
    expect(card).toContain("cardCover && (");
    expect(card).not.toContain("aspect-[16/10]");
  });

  it("keeps coverless editorial cards text-only without generated OG artwork", () => {
    const card = source("components/Card.astro");
    expect(card).toMatch(/: isEditorial\s*\? data.cover\s*:/);
  });

  it("centralizes string and local image rendering in the card cover component", () => {
    const coverImage = source("components/CardCoverImage.astro");
    const remotePreservingBranch = coverImage.match(
      /typeof src === "string" && preserveAspect \? \(\s*(<Image[\s\S]*?)\s*\) : typeof src/
    )?.[1];
    const localPreservingBranch = coverImage.match(
      /\) : preserveAspect \? \(\s*(<Image[\s\S]*?)\s*\) : \(/
    )?.[1];

    expect(coverImage).toContain("src: string | ImageMetadata");
    expect(coverImage).toContain('typeof src === "string"');
    expect(coverImage).toContain('typeof src === "string" && preserveAspect');
    expect(coverImage).toContain("inferSize");
    expect(coverImage).toContain(") : preserveAspect ? (");
    expect(coverImage).toContain('format="webp"');
    expect(coverImage).toContain("quality={82}");
    expect(coverImage).toContain('fit?: "fill" | "contain" | "cover"');
    expect(coverImage.match(/fit=\{fit\}/g)).toHaveLength(4);
    expect(coverImage).toContain("style?: string");
    expect(coverImage.match(/style=\{style\}/g)).toHaveLength(4);
    expect(coverImage).toContain(
      'aria-hidden={hiddenFromAccessibilityTree ? "true" : undefined}'
    );
    expect(remotePreservingBranch).toContain("inferSize");
    expect(remotePreservingBranch).not.toContain("height={height}");
    expect(localPreservingBranch).toContain("width={width}");
    expect(localPreservingBranch).not.toContain("height={height}");
  });
});
