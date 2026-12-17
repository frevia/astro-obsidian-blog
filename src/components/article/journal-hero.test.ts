import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

describe("journal header", () => {
  it("keeps the chapter index beside the article and dates with their headings", () => {
    const layout = readFileSync("src/layouts/PostDetails.astro", "utf8");
    const styles = readFileSync("src/styles/journal.css", "utf8");
    expect(layout).not.toContain("<JournalChapterNav");
    expect(layout.match(/<ReadingNavigation\b/g)).toHaveLength(1);
    expect(layout).toContain("isJournal ? 2 : 4");
    expect(layout).toContain("t.post.journalContents");
    expect(styles).toMatch(
      /\.journal-timeline-date\s*\{[^}]*position: relative/
    );
    expect(styles).not.toContain("position: sticky");
  });

  it("bounds wide photo groups by their chapter rather than the viewport", () => {
    const styles = readFileSync("src/styles/journal.css", "utf8");
    expect(styles).toMatch(
      /\.journal-photos\[data-photo-layout="wide"\]\s*\{[^}]*max-width: 100%;[^}]*margin-inline: 0;/
    );
    expect(styles).not.toContain("margin-inline: calc((100% - min(");
  });

  it("uses the framed article header without duplicating its cover", () => {
    const hero = readFileSync(
      "src/components/article/JournalHero.astro",
      "utf8"
    );
    const layout = readFileSync("src/layouts/PostDetails.astro", "utf8");
    expect(hero).toContain("<ArticleHero");
    expect(hero).toContain("{...Astro.props}");
    expect(hero).toMatch(
      /<ArticleHero\s+\{\.\.\.Astro\.props\}\s+journal\s+framed\b/
    );
    expect(hero).toContain("showMedia={false}");
    expect(hero).toContain('<slot name="places" slot="places"');
    const journalProps = layout.split("<JournalHero")[1].split(">")[0];
    for (const prop of [
      "{eventDate}",
      "{eventEndDate}",
      "{published}",
      "{readingMinutes}",
    ]) {
      expect(journalProps).toContain(prop);
    }
    expect(layout).toContain("cover: socialCover");
    expect(layout).toContain("showMedia={false}");
  });
});
