import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import DiaryHeading from "./DiaryHeading";
import { diaryQuarters, relativeDay } from "./diaryDates";
import DiaryImageGallery from "./DiaryImageGallery";
import RelatedPostLink from "./RelatedPostLink";

const source = (file: string) =>
  readFileSync(resolve(import.meta.dirname, file), "utf-8");

describe("Astro diary rendering contracts", () => {
  it("renders image anchors and img elements before gallery hydration", () => {
    const html = renderToStaticMarkup(
      React.createElement(DiaryImageGallery, {
        images: [
          {
            alt: "湖边",
            src: "/blog/_astro/lake-thumb.webp",
            title: "湖边",
            original: "/blog/attachments/lake.webp",
            width: 1200,
            height: 800,
          },
        ],
      })
    );

    expect(html).toContain('href="/blog/attachments/lake.webp"');
    expect(html).toContain('src="/blog/_astro/lake-thumb.webp"');
    expect(html).toContain('alt="湖边"');
    expect(html).toContain("<dialog");
    expect(html).toContain('aria-label="关闭图片预览"');
    expect(html).not.toMatch(/<dialog[^>]* open(?:=|\s|>)/);
    expect(html).not.toContain("isImagesLoaded");
    expect(html).not.toContain("等待 effect");
  });

  it("keeps the Astro time item static except for local enhancements", () => {
    const item = source("DiaryTimelineItem.astro");

    expect(item).toContain('MediaCard from "@/components/MediaCard.astro"');
    expect(item).toContain("DiaryImageGallery");
    expect(item).toContain('client:visible={{ rootMargin: "300px" }}');
    expect(item).not.toContain("hasGalleryEnhancement");
    expect(item).toContain("set:html={text}");
    expect(item).toContain("set:html={postText}");
    expect(item).toContain("<RelatedPostLink {...relatedPostLink} />");
    expect(item).toContain("withBase(path)");
    expect(item).toContain("border-dashed border-border/40");
  });

  it("renders related post links as a compact, borderless action", () => {
    const html = renderToStaticMarkup(
      React.createElement(RelatedPostLink, {
        href: "/posts/example",
        title: "山里的来信",
      })
    );

    expect(html).toContain('aria-label="关联文章"');
    expect(html).toContain('href="/posts/example"');
    expect(html).toContain("关联文章");
    expect(html).toContain("山里的来信");
    expect(html).toContain("no-underline");
    expect(html).toContain("mb-1");
    expect(html).not.toContain("shadow");
    expect(html).not.toContain("border-");
  });

  it("shows the day, weekday and first timestamp without an author column", () => {
    for (const hideYear of [false, true]) {
      const markup = renderToStaticMarkup(
        React.createElement(DiaryHeading, {
          date: "2026-10-24",
          time: "20:00",
          hideYear,
        })
      );
      expect(markup).toContain('id="date-2026-10-24"');
      expect(markup).toContain('dateTime="2026-10-24T20:00"');
      expect(markup).toContain("周六");
      expect(markup).toContain(
        hideYear ? ">10 月 24 日<" : ">2026 年 10 月 24 日<"
      );
    }
    expect(relativeDay("2026-12-31", "2027-01-01")).toBe("昨天");
    expect(relativeDay("2026-12-29", "2027-01-01")).toBe("");
  });

  it("links only populated quarters in reverse order across years", () => {
    expect(
      diaryQuarters([
        { id: "2025/2025-12-31.md" },
        { id: "2026-03-31" },
        { id: "2026-04-01" },
        { id: "2026-01-01" },
      ])
    ).toEqual(["2026-Q2", "2026-Q1", "2025-Q4"]);
  });

  it("keeps every image link accessible without JavaScript, including beyond nine", () => {
    for (const count of [1, 2, 3, 4, 5, 10]) {
      const images = Array.from({ length: count }, (_, i) => ({
        src: `/thumb-${i}`,
        original: `/full-${i}`,
        alt: "图片",
        title: "",
        width: 600,
        height: 400,
      }));
      const html = renderToStaticMarkup(
        React.createElement(DiaryImageGallery, { images })
      );
      expect(html).toContain(
        `grid-cols-${count === 1 ? 1 : [2, 4].includes(count) ? 2 : 3}`
      );
      expect(html.match(/href="\/full-/g)).toHaveLength(count);
      expect(html).not.toContain(' hidden=""');
      if (count === 1) expect(html).toContain("object-contain");
    }
  });

  it("hydrates comments only when their static entry reaches the viewport", () => {
    const entry = source("DiaryEntry.astro");

    expect(entry).toContain('client:visible={{ rootMargin: "300px" }}');
    expect(entry).toContain('mode="inline"');
    for (const renderer of [entry, source("../DiaryEntryReact.tsx")]) {
      expect(renderer).not.toContain("sm:-mt-10");
      expect(renderer).not.toContain("notes-author-avatar");
      expect(renderer).toContain("<DiaryHeading");
      expect(renderer).toContain('mode="inline"');
      expect(renderer).toContain(
        'timestamp={`${date} ${timeBlocks[0]?.time ?? ""}`}'
      );
      expect(renderer).toContain("withBase(`/diary/${date}`)");
      expect(renderer.match(/<TwikooThread/g)).toHaveLength(1);
    }
    expect(entry).toContain('class="date-group notes-conversation"');
    expect(entry).not.toContain("date-group mb-4 border-b");
    expect(entry).not.toContain("font-bold text-skin-accent");
    expect(entry).not.toContain("<script");

    const feed = source("DiaryFeed.astro");
    expect(feed).toContain("relativeDay");
    expect(feed).toContain('"astro:page-load"');
    expect(feed.match(/<script>/g)).toHaveLength(1);
  });

  it("does not pass the static first page into the load-more island", () => {
    const loadMore = source("DiaryLoadMore.tsx");

    expect(loadMore).toContain("additionalEntries");
    expect(loadMore).toContain("initialCount");
    expect(loadMore).toContain("DiaryFeedList");
    expect(loadMore).toContain("DiaryLoadState");
    expect(loadMore).toContain("loadingRequestRef");
    expect(loadMore).not.toContain("initialEntries");
  });

  it("renders static feed wrappers without a React boundary", () => {
    const feed = source("DiaryFeed.astro");

    expect(feed).toContain("<DiaryEntry");
    expect(feed).toContain("entries.map");
    expect(feed).toContain("diary-entry-reveal");
    expect(feed).not.toMatch(/client:(?:load|idle|visible|media|only)/);
  });
});
