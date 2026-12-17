import { describe, expect, it } from "vitest";
import { buildShelf, describeWork, shelfCredit } from "./shelf";

function post(title: string, body = "", tags: string[] = []) {
  return { id: title, body, data: { title, tags, cover: undefined } };
}

describe("work shelves", () => {
  const book =
    "~~~card-book\ntitle: 新摄影笔记\nauthor: 宁思潇潇\nrelease_date: 2021-01\n~~~";

  it("finds the book after an introduction and distinguishes its year from the post date", () => {
    expect(
      describeWork(post("【每周一书】新摄影笔记", "引言。\n\n" + book), "books")
    ).toMatchObject({
      kind: "book",
      title: "新摄影笔记",
      byline: "宁思潇潇",
      year: "2021",
    });
  });

  it("does not guess missing author credits or assign one work to a roundup", () => {
    expect(describeWork(post("【每周一书】童年的秘密"), "books")).toMatchObject(
      {
        title: "童年的秘密",
        byline: undefined,
        year: undefined,
      }
    );
    expect(
      describeWork(post("本月书单", book + "\n\n" + book), "books").title
    ).toBe("本月书单");
  });

  it("uses a short credit for narrow shelves without altering author names", () => {
    expect(shelfCredit("[美] 简·尼尔森 (Jane Nelsen) / 玉冰")).toBe(
      "简·尼尔森"
    );
    expect(shelfCredit("詹姆斯·克利尔 / 迩东晨")).toBe("詹姆斯·克利尔");
    expect(shelfCredit("朱永新")).toBe("朱永新");
  });

  it("keeps the essay title alongside the film name", () => {
    const film = post(
      "【电影】山里的来信",
      "开头。\n\n~~~card-movie\ntitle: 阿弥陀堂讯息\nregion: 日本\nrelease_date: 2002\n~~~"
    );
    expect(describeWork(film, "media")).toMatchObject({
      kind: "screen",
      title: "阿弥陀堂讯息",
      byline: "日本",
      year: "2002",
      review: "山里的来信",
    });
  });

  it("groups album notes by artist and album, retaining the original links in order", () => {
    const posts = [
      "许巍《此时此刻》——专辑介绍",
      "许巍《此时此刻》——《空谷幽兰》",
      "另一位歌手《此时此刻》——专辑介绍",
      "音乐随笔",
    ].map(title => post(title, "", ["音乐"]));
    const items = buildShelf(posts, "media");
    expect(items).toHaveLength(3);
    expect(items[0].work).toMatchObject({
      kind: "audio",
      title: "此时此刻",
      byline: "许巍",
    });
    expect(items[0].entries.map(e => e.label)).toEqual([
      "专辑介绍",
      "《空谷幽兰》",
    ]);
    expect(items.flatMap(item => item.entries.map(e => e.post))).toEqual(posts);
  });
});
