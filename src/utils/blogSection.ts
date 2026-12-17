export const BLOG_SECTIONS = ["books", "media", "travel", "articles"] as const;

export type BlogSection = (typeof BLOG_SECTIONS)[number];

const bookTags = /^(?:阅读|读书|书籍|读书笔记|书评|听书)$/;
const mediaTags =
  /^(?:影音|影视|电影|动画电影|影评|电视|电视剧|剧集|纪录片|音乐|播客)$/;
const travelTags = /^(?:旅记|游记|旅行|徒步)$/;
const mediaCard =
  /^ {0,3}(?:`{3,}|~{3,})[ \t]*card-(book|movie|tv|music)[ \t]*\r?$/m;

export function getBlogSection({
  body,
  data,
}: {
  body?: string;
  data: { section?: BlogSection; pageLayout?: "journal"; tags: string[] };
}): BlogSection {
  if (data.section) return data.section;
  if (data.pageLayout === "journal") return "travel";

  const card = mediaCard.exec(body ?? "")?.[1];
  if (card) return card === "book" ? "books" : "media";

  if (data.tags.some(tag => bookTags.test(tag))) return "books";
  if (data.tags.some(tag => mediaTags.test(tag))) return "media";
  if (data.tags.some(tag => travelTags.test(tag))) return "travel";
  return "articles";
}
