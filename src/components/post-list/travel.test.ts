import { describe, expect, it } from "vitest";
import { travelDate, travelPhotos } from "./travel";

const photograph = (width: number, alt: string) => ({
  width,
  height: 1000,
  alt,
  src: alt + ".webp",
});
const portrait = photograph(670, "村庄");
const scene = photograph(1650, "茶园");

describe("travel spreads", () => {
  it("pairs opposite orientations with the least cropping and follows the cover direction", () => {
    const photos = [
      portrait,
      photograph(2100, "远山"),
      photograph(1680, "导览牌"),
      scene,
    ];
    expect(travelPhotos(photos, scene)).toEqual([scene, portrait]);
    expect(travelPhotos(photos, portrait)).toEqual([portrait, scene]);
  });

  it("keeps a single cover when the story has no suitable pair", () => {
    expect(travelPhotos([scene], scene)).toEqual([]);
    expect(travelPhotos([], "https://example.org/image.jpg")).toEqual([]);
    expect(travelPhotos([portrait], undefined)).toEqual([portrait]);
    expect(travelPhotos([], undefined)).toEqual([]);
  });

  it("preserves date precision and only elides the same year", () => {
    expect(travelDate({ start: "2024-07-20", end: "2024-07-21" })).toBe(
      "2024.07.20 — 07.21"
    );
    expect(travelDate({ start: "2024-12", end: "2025-01" })).toBe(
      "2024.12 — 2025.01"
    );
    expect(travelDate({ start: "2024" })).toBe("2024");
  });
});
