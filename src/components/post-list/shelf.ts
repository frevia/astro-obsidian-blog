import type { CollectionEntry } from "astro:content";
import { parseCardContent } from "@/markdown/plugins/mediaCards";

type Post = CollectionEntry<"blog">;
type ShelfPost = Pick<Post, "body" | "id"> & {
  data: Pick<Post["data"], "title" | "tags" | "cover">;
};

// Older reviews often start with a few paragraphs before the work card.
// A roundup with multiple cards should keep its own title and attribution.
function workCard(body: string, kind: "books" | "media") {
  const cards = body.matchAll(
    /^ {0,3}(`{3,}|~{3,})[ \t]*card-(book|movie|tv|music)[ \t]*\r?\n([\s\S]*?)\r?\n {0,3}\1[ \t]*\r?$/gm
  );
  const matches = [...cards].filter(
    m => (m[2] === "book") === (kind === "books")
  );
  if (matches.length !== 1) return;
  const work = parseCardContent(matches[0][3]);
  if (work) return { ...work, type: matches[0][2] };
}

// The complete credit (including translators) stays available on the entry.
export function shelfCredit(value: string) {
  const name = value
    .split(/\s+\/\s+|\/著|，/u)[0]
    .replace(/^(?:\[[^\]]+\]|【[^】]+】)\s*/u, "")
    .replace(/\s*\([A-Za-z .-]+\)$/u, "")
    .trim();
  return name || value;
}

export function describeWork(post: ShelfPost, section: "books" | "media") {
  const { title, tags } = post.data;
  const work = workCard(post.body ?? "", section);
  const year = work?.release_date?.match(/^\d{4}/)?.[0];
  const label = title.replace(
    /^(?:【(?:每周一书|听书|电影|电视剧|音乐)】|《电影》)\s*(?=.)/,
    ""
  );
  if (section === "books") {
    const name = work?.title ?? label;
    return {
      kind: "book",
      title: name.startsWith(label + "：") ? label : name,
      byline: work?.author,
      year,
    } as const;
  }

  const audio = work
    ? work.type === "music"
    : tags.some(tag => /^(音乐|专辑|播客)$/.test(tag));
  if (!audio) {
    return {
      kind: "screen",
      title: work?.title ?? label,
      byline: work?.region,
      year,
      review: work && label !== work.title ? label : undefined,
    } as const;
  }

  // Legacy album notes use “artist《album》——entry” without a card.
  const parts = label.match(/^(.+?)《([^》]+)》\s*——\s*(.+)$/);
  const album = work?.album ?? parts?.[2];
  const artist = work?.author ?? parts?.[1];
  return {
    kind: "audio",
    title: album ?? work?.title ?? label,
    byline: artist,
    year,
    review: parts?.[3] ?? (album ? label : undefined),
    albumKey: album && artist ? JSON.stringify([artist, album]) : undefined,
  } as const;
}

export function buildShelf<T extends ShelfPost>(
  posts: T[],
  section: "books" | "media"
) {
  type Item = {
    work: ReturnType<typeof describeWork>;
    entries: { post: T; label: string }[];
    cover: T["data"]["cover"];
  };
  const items = new Map<string, Item>();
  for (const post of posts) {
    const work = describeWork(post, section);
    const key =
      work.kind === "audio" && work.albumKey
        ? "album:" + work.albumKey
        : post.id;
    const item: Item = items.get(key) ?? {
      work,
      entries: [],
      cover: post.data.cover,
    };
    item.cover ??= post.data.cover;
    item.entries.push({
      post,
      label: (work.kind !== "book" && work.review) || post.data.title,
    });
    items.set(key, item);
  }
  return [...items.values()];
}
