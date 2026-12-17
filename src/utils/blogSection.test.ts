import { describe, expect, it } from "vitest";
import { getBlogSection } from "./blogSection";

describe("blog sections", () => {
  it("lets the author choose the section for mixed subjects", () => {
    expect(
      getBlogSection({
        body: "```card-book\ntitle: 某本书\n```",
        data: { section: "articles", pageLayout: "journal", tags: ["阅读"] },
      })
    ).toBe("articles");
  });

  it("recognizes book notes even when the book is about travel", () => {
    expect(getBlogSection({ data: { tags: ["阅读", "旅行"] } })).toBe("books");
    expect(
      getBlogSection({
        body: "```card-book\ntitle: 某本书\n```",
        data: { tags: ["摄影"] },
      })
    ).toBe("books");
  });

  it("finds film reviews filed under life and albums tagged as music", () => {
    expect(
      getBlogSection({
        body: "# 观后感\n\n```card-movie\ntitle: 某部电影\n```",
        data: { tags: ["生活"] },
      })
    ).toBe("media");
    expect(getBlogSection({ data: { tags: ["许巍", "音乐"] } })).toBe("media");
  });

  it("finds journal layouts regardless of topic tags", () => {
    expect(
      getBlogSection({
        data: { pageLayout: "journal", tags: ["生活", "摄影"] },
      })
    ).toBe("travel");
    expect(getBlogSection({ data: { tags: ["徒步"] } })).toBe("travel");
  });

  it("leaves technical and personal writing in articles", () => {
    expect(
      getBlogSection({
        body: "这个例子使用 `card-book`。",
        data: { tags: ["技术", "博客阅读器"] },
      })
    ).toBe("articles");
    expect(getBlogSection({ data: { tags: ["生活"] } })).toBe("articles");
  });
});
