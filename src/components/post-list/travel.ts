import type { AlbumPhoto } from "@/utils/album";
import type { EventPeriod } from "@/utils/contentDates";
import { classifyCoverOrientation } from "./coverPresentation";

type Photo = Pick<AlbumPhoto, "src" | "width" | "height" | "alt">;
export const spreadRatio = 2.35;

export function travelPhotos(photos: Photo[], cover: unknown) {
  const portrait = photos.find(p => classifyCoverOrientation(p) === "portrait");
  const landscapes = photos.filter(
    p => classifyCoverOrientation(p) === "landscape"
  );
  if (!portrait || !landscapes.length) {
    const single = landscapes[0] ?? photos[0];
    return !cover && single ? [single] : [];
  }

  // Prefer scenery to signs and route diagrams, then minimize the desktop crop.
  const scenes = landscapes.filter(
    p => !/导览|路线图|轨迹|路牌|木牌/.test(p.alt)
  );
  const target = spreadRatio - portrait.width / portrait.height;
  const crop = (p: Photo) => Math.abs(p.width / p.height - target);
  const landscape = (scenes.length ? scenes : landscapes).reduce((a, b) =>
    crop(b) < crop(a) ? b : a
  );
  return classifyCoverOrientation(cover) === "portrait"
    ? [portrait, landscape]
    : [landscape, portrait];
}

export function travelDate({ start, end }: EventPeriod) {
  const finish =
    end && end.startsWith(start.slice(0, 4) + "-") ? end.slice(5) : end;
  return [start, finish].filter(Boolean).join(" — ").replaceAll("-", ".");
}
