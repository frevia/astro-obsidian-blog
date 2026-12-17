import type { CollectionEntry } from "astro:content";
import { expect, it } from "vitest";
import type { BlogSection } from "@/utils/blogSection";
import { selectHomePosts } from "./selectHomePosts";

function post(
  id: string,
  section: BlogSection,
  homeLead = false
): CollectionEntry<"blog"> {
  return {
    id,
    collection: "blog",
    data: {
      section,
      homeLead,
      tags: [],
      title: id,
      author: "Frevia",
      description: id,
      published: new Date("2026-10-01"),
      album: false,
      cover: { src: "/photo.webp", format: "webp", width: 960, height: 480 },
    },
  };
}

it("reserves the latest five before choosing older highlights and locations", () => {
  const lead = post("photo", "travel");
  const newest = [
    post("new-book", "books"),
    post("essay", "articles"),
    post("film", "media"),
    post("newer", "books"),
    post("older", "books"),
  ];
  const book = post("book", "books");
  const place = post("village", "travel");
  const selection = selectHomePosts([...newest, lead, book, place]);
  expect(selection.featuredPost).toBe(lead);
  expect(selection.recentPosts).toEqual(newest);
  expect(selection.highlightedPosts).toEqual([
    { post: book, section: "books" },
  ]);
  expect(selection.footprintCandidates).toEqual([place]);
});

it("honors the most recent explicit lead, including on a short homepage", () => {
  const photo = post("photo", "travel");
  const chosen = post("chosen", "articles", true);
  const old = post("old", "books", true);
  const selection = selectHomePosts([photo, chosen, old]);
  expect(selection.featuredPost).toBe(chosen);
  expect(selection.recentPosts).toEqual([photo, old]);
  expect(selection.highlightedPosts).toEqual([]);
  expect(selection.footprintCandidates).toEqual([]);
  expect(selectHomePosts([]).featuredPost).toBeUndefined();
  expect(selectHomePosts([old, photo]).featuredPost).toBe(old);
});
