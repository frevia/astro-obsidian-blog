import { readFileSync } from "node:fs";
import { expect, it } from "vitest";

const source = readFileSync("src/components/home/HomeEditorial.astro", "utf-8");
const home = readFileSync("src/pages/index.astro", "utf-8");

it("keeps the homepage reading order on desktop and mobile", () => {
  const feature = source.indexOf('class="home-section home-feature"');
  const highlights = source.indexOf('id="home-highlights-heading"');
  const recent = source.indexOf('id="home-recent-heading"');
  const notes = source.indexOf('id="home-notes-heading"');
  const sections = source.indexOf('class="home-section-index"');
  const footprint = source.indexOf('<slot name="footprint"');

  expect(feature).toBeGreaterThan(-1);
  expect(feature).toBeLessThan(recent);
  expect(recent).toBeLessThan(highlights);
  expect(highlights).toBeLessThan(sections);
  expect(sections).toBeLessThan(notes);
  expect(notes).toBeLessThan(footprint);
  expect(source).toContain('variant="update"');
  expect(source).toContain("栏目选读");
  expect(source).toContain("最近更新");
});

it("leaves knowledge browsing in the site navigation", () => {
  expect(home).not.toContain('getCollection("wiki")');
  expect(source).not.toContain("wikiHighlights");
  expect(readFileSync("src/components/Header.astro", "utf-8")).toContain(
    "/wiki"
  );
});
