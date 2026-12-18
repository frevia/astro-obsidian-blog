import { describe, expect, it } from "vitest";
import { isHeaderPathActive } from "./headerNavigation";

describe("header section state", () => {
  it("keeps 足迹 selected on both the map and album routes", () => {
    expect(isHeaderPathActive("/footprint/", "/footprint")).toBe(true);
    expect(isHeaderPathActive("/album/", "/footprint")).toBe(true);
    expect(isHeaderPathActive("/albums/", "/footprint")).toBe(false);
    expect(isHeaderPathActive("/posts/sections/travel/", "/footprint")).toBe(
      false
    );
  });

  it("preserves the blog highlight on posts and tags", () => {
    expect(isHeaderPathActive("/posts/sections/travel/", "/posts")).toBe(true);
    expect(isHeaderPathActive("/tags/", "/posts")).toBe(true);
    expect(isHeaderPathActive("/", "/posts")).toBe(false);
  });
});
