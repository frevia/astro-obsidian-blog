import { describe, expect, it } from "vitest";
import { buildFragmentPreviews } from "./fragmentPreviews";

describe("buildFragmentPreviews", () => {
  it("keeps the date visible for the first block and targets later blocks precisely", () => {
    const previews = buildFragmentPreviews([
      {
        date: "2026-10-10",
        timeBlocks: [
          { time: "13:52", text: "第一条记录" },
          { time: "10:30", text: "另一条记录" },
        ],
      },
    ]);

    expect(previews.map(item => item.href)).toEqual([
      "/notes#date-2026-10-10",
      "/notes#diary-2026-10-10-10-30",
    ]);
  });

  it("shows one short sentence or a capped excerpt on the homepage", () => {
    const longText = "字".repeat(39) + "🌱后续内容";
    const previews = buildFragmentPreviews([
      {
        date: "2026-10-10",
        timeBlocks: [
          { time: "14:00", text: "<p>雨停了。</p><p>下午出门。</p>" },
          { time: "13:00", text: longText },
          { time: "12:00", text: "随手记" },
        ],
      },
    ]);
    expect(previews.map(item => item.excerpt)).toEqual([
      "雨停了。",
      "字".repeat(39) + "🌱…",
      "随手记",
    ]);
  });

  it("selects content-aware previews in source order", () => {
    const previews = buildFragmentPreviews(
      [
        {
          date: "2026-04-25",
          timeBlocks: [
            { time: "23:59", text: "divider" },
            {
              time: "21:30",
              text: "<p>有图片的 Notes</p>",
              images: [{ src: "/photo.webp", alt: "湖边" }],
            },
            {
              time: "20:10",
              bookData: { title: "一本书", poster: "/book.webp" },
            },
            { time: "19:00", text: "<strong>纯文字</strong> 记录" },
          ],
        },
      ],
      3
    );

    expect(previews.map(item => item.kind)).toEqual(["image", "media", "text"]);
    expect(previews[0].href).toBe("/notes#diary-2026-04-25-21-30");
    expect(previews[0].excerpt).toBe("有图片的 Notes");
    expect(previews[1].mediaLabel).toBe("阅读");
  });
});
