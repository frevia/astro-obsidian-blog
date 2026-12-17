import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

import {
  formatCardPublishedDate,
  formatFeedUpdatedStatus,
} from "../../public/feeds.js";

describe("feeds page presentation", () => {
  it("turns the feed timestamp into a readable freshness status", () => {
    const now = new Date(2026, 8, 3, 12);

    expect(
      formatFeedUpdatedStatus("2026年09月03日 09:00:00", now)
    ).toMatchObject({ label: "今日同步", stale: false });
    expect(
      formatFeedUpdatedStatus("2026年08月24日 09:00:00", now)
    ).toMatchObject({ label: "10 天前同步", stale: false });
    expect(
      formatFeedUpdatedStatus("2026年04月21日 09:55:09", now)
    ).toMatchObject({ label: "4 个月前同步", stale: true });
  });

  it("shortens dates from the current year without losing older years", () => {
    const now = new Date(2026, 8, 3, 12);

    expect(formatCardPublishedDate("2026-04-17", undefined, now)).toBe("04.17");
    expect(formatCardPublishedDate("2025-04-17", undefined, now)).toBe(
      "2025.04.17"
    );
  });

  it("keeps the overview above a list with separate blog and article links", () => {
    const page = readFileSync("src/pages/feeds/index.astro", "utf-8");

    expect(page).toContain('aria-label="邻居动态概览"');
    expect(page).toContain('id="feeds-count"');
    expect(page).toContain('id="feeds-updated"');
    expect(page.indexOf('class="feeds-overview"')).toBeLessThan(
      page.indexOf('id="feeds-list"')
    );
    expect(page).toContain("留言");
    expect(page).not.toContain("推荐新邻居");
    const client = readFileSync("public/feeds.js", "utf-8");
    expect(client).toContain("feeds-card-site-link");
    expect(client).toContain("feeds-card-article-link");
    expect(client).toContain("feeds-card-date");
    expect(client).toContain("item.site_link");
    expect(client).not.toContain("feeds-card-latest-label");
    expect(page).toMatch(/\.feeds-comments\s*\{[^}]*overflow-x:\s*clip;/s);
    expect(page).toMatch(
      /\.feeds-row\s*\{[^}]*border-bottom: 1px solid var\(--border\);/s
    );
  });
});
