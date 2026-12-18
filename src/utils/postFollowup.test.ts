import { describe, expect, it } from "vitest";
import { selectPostFollowup } from "./postFollowup";

const post = (id: string, title: string, tags: string[] = []) => ({
  id,
  data: { title, tags },
});

describe("post follow-up", () => {
  it("follows chapter numbers rather than publication order", () => {
    const first = post("first", "理解PKI（一）：起点");
    const second = post("second", "理解PKI（2）：第二篇");
    const tenth = post("tenth", "理解PKI（十）：第十篇");
    const eleventh = post("eleventh", "理解PKI（十一）：最后一篇");
    const unrelated = post("other", "其他主题（二）：插曲");
    const published = [eleventh, second, unrelated, tenth, first];
    expect(selectPostFollowup(first, published)).toMatchObject({
      kind: "series",
      previous: undefined,
      next: second,
    });
    expect(selectPostFollowup(tenth, published)).toMatchObject({
      kind: "series",
      previous: second,
      next: eleventh,
    });
    expect(selectPostFollowup(eleventh, published)).toMatchObject({
      kind: "series",
      previous: tenth,
      next: undefined,
    });
  });

  it("uses references first and ranks matching subjects without treating a recurring book label as a series", () => {
    const current = post("current", "【每周一书】教育的减法", [
      "阅读",
      "教育",
      "家庭教育",
    ]);
    const reference = post("link", "在学校里的思考");
    const best = post("best", "【每周一书】正面管教", [
      "阅读",
      "教育",
      "家庭教育",
    ]);
    const match = post("match", "【每周一书】少年发声", ["阅读", "教育"]);
    const other = post("other", "【每周一书】戒糖", ["阅读"]);
    const posts = [current, match, other, reference, best];
    expect(
      selectPostFollowup(current, posts, ["current", "missing", "link", "link"])
    ).toEqual({ kind: "related", posts: [reference, best] });
    expect(selectPostFollowup(current, [current, other])).toBeUndefined();
  });

  it("does not fill a standalone travel note with generic travel posts", () => {
    const current = post("current", "出凡尘，入慢乡", ["旅行"]);
    expect(
      selectPostFollowup(current, [
        current,
        post("other", "城中游记", ["旅行"]),
      ])
    ).toBeUndefined();
  });
});
