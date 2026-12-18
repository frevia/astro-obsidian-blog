import type { CollectionEntry } from "astro:content";
import { getBlogSection } from "./blogSection";

type Post = Pick<CollectionEntry<"blog">, "id" | "body"> & {
  data: Pick<
    CollectionEntry<"blog">["data"],
    "title" | "tags" | "section" | "pageLayout"
  >;
};

export type PostFollowup<T> =
  | { kind: "series"; name: string; previous?: T; next?: T }
  | { kind: "related"; posts: T[] };

const chineseDigits = "一二三四五六七八九";
const broadTags = new Set([
  "其他",
  "生活",
  "随笔",
  "技术",
  "编程",
  "阅读",
  "读书",
  "读书笔记",
  "书籍",
  "书评",
  "听书",
  "每周一书",
  "旅行",
  "旅记",
  "游记",
  "徒步",
  "影音",
  "影视",
  "电影",
  "影评",
  "动画电影",
  "电视",
  "电视剧",
  "剧集",
  "纪录片",
  "音乐",
  "播客",
  "思考",
  "个人成长",
]);

function numberedTitle(title: string) {
  const match =
    /^(.+?)\(([1-9]\d?|[一二三四五六七八九]?十[一二三四五六七八九]?|[一二三四五六七八九])\)\s*:/u.exec(
      title.trim().normalize("NFKC")
    );
  if (!match) return;
  const [, name, numeral] = match;
  const digit = (value: string) =>
    value ? chineseDigits.indexOf(value) + 1 : 0;
  const [tens, ones] = numeral.split("十");
  const order = /^\d/.test(numeral)
    ? Number(numeral)
    : ones !== undefined
      ? (digit(tens) || 1) * 10 + digit(ones)
      : digit(numeral);
  if (order) return { name: name.trim(), order };
}

function specificTags(post: Post) {
  return new Set(
    post.data.tags
      .map(tag => tag.trim().normalize("NFKC").toLowerCase())
      .filter(tag => tag && !broadTags.has(tag))
  );
}

export function selectPostFollowup<T extends Post>(
  post: T,
  posts: readonly T[],
  linkedIds: readonly string[] = []
): PostFollowup<T> | undefined {
  const chapter = numberedTitle(post.data.title);
  if (chapter) {
    const chapters = posts
      .flatMap(candidate => {
        const numbered = numberedTitle(candidate.data.title);
        return numbered?.name === chapter.name
          ? [{ order: numbered.order, post: candidate }]
          : [];
      })
      .sort((a, b) => a.order - b.order);
    const index = chapters.findIndex(item => item.post.id === post.id);
    if (
      index >= 0 &&
      chapters.length > 1 &&
      new Set(chapters.map(item => item.order)).size === chapters.length
    ) {
      return {
        kind: "series",
        name: chapter.name,
        previous: chapters[index - 1]?.post,
        next: chapters[index + 1]?.post,
      };
    }
  }

  const section = getBlogSection(post);
  const tags = specificTags(post);
  const candidates = posts.filter(candidate => candidate.id !== post.id);
  const links = [...new Set(linkedIds)].flatMap(id => {
    const target = candidates.find(candidate => candidate.id === id);
    return target ? [target] : [];
  });
  if (links.length >= 2) return { kind: "related", posts: links.slice(0, 2) };

  // The incoming collection is newest-first, which breaks ties between peers.
  const matches = candidates
    .filter(
      candidate =>
        getBlogSection(candidate) === section &&
        !linkedIds.includes(candidate.id)
    )
    .map(candidate => ({
      post: candidate,
      overlap: [...specificTags(candidate)].filter(tag => tags.has(tag)).length,
    }))
    .filter(candidate => candidate.overlap > 0)
    .sort((a, b) => b.overlap - a.overlap);
  const related = [...links, ...matches.map(candidate => candidate.post)].slice(
    0,
    2
  );
  return related.length ? { kind: "related", posts: related } : undefined;
}
