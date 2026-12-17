import { describe, expect, it } from "vitest";
import type { WikilinkReference } from "./wikilinkGraph";
import { withBase } from "./withBase";
import {
  navigationLinkTitle,
  prepareWikilinkReferences,
  safeWikilinkHref,
} from "./wikilinkReferences";

function reference(href: string): WikilinkReference {
  return {
    id: href,
    title: "关联文章",
    slug: "related-post",
    href,
    label: "关联文章",
  };
}

describe("wikilink reference presentation", () => {
  it.each([
    ["公钥基础设施（PKI，Public Key Infrastructure）", "公钥基础设施（PKI）"],
    ["信任链（Certificate Chain / Chain of Trust）", "信任链"],
    ["数字证书（Digital Certificate）", "数字证书"],
    ["密钥（第二版）", "密钥（第二版）"],
    ["ASN.1 与 DER", "ASN.1 与 DER"],
  ])("shortens only Wiki translations in %s", (title, expected) => {
    expect(
      navigationLinkTitle({ ...reference("/wiki/concepts/example"), title })
    ).toBe(expected);
    expect(navigationLinkTitle({ ...reference("/posts/example"), title })).toBe(
      title
    );
  });

  it("accepts site-relative routes and preserves fragments", () => {
    expect(safeWikilinkHref(" /posts/example#section ")).toBe(
      withBase("/posts/example#section")
    );
  });

  it.each([
    "https://example.com/posts/example",
    "//example.com/posts/example",
    "javascript:alert(1)",
    "/posts\\example",
    "/posts/example\nunsafe",
  ])("rejects unsafe href %s", href => {
    expect(safeWikilinkHref(href)).toBeUndefined();
  });

  it("filters unsafe graph references before rendering", () => {
    const safe = reference("/posts/example");
    const prepared = prepareWikilinkReferences([
      safe,
      reference("https://example.com"),
    ]);

    expect(prepared).toEqual([
      { reference: safe, href: withBase("/posts/example") },
    ]);
  });
});
