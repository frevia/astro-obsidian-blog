import type { AMapInstance } from "./amap";

// Normalize pixel, line and page wheel deltas; trackpad pinch uses ctrlKey.
export function wheelZoomDelta(
  event: Pick<WheelEvent, "deltaY" | "deltaMode" | "ctrlKey">
): number {
  const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? 400 : 1;
  const delta = -event.deltaY * unit * (event.ctrlKey ? 0.025 : 0.005);
  return Number.isFinite(delta) ? Math.max(-1, Math.min(1, delta)) : 0;
}

type WheelMap = Pick<AMapInstance, "getZoom" | "setZoom">;

export function bindMapWheelZoom(
  element: HTMLElement,
  getMap: () => WheelMap | undefined
) {
  let frame: number | undefined;
  let delta = 0;
  let lastZoom: number | undefined;
  let remainder = 0;

  function onWheel(event: WheelEvent) {
    const step = wheelZoomDelta(event);
    if (!getMap() || !step) return;

    event.preventDefault();
    // Let the map use this wheel handler exclusively.
    event.stopImmediatePropagation();
    delta = Math.max(-1, Math.min(1, delta + step));
    if (frame !== undefined) return;

    frame = requestAnimationFrame(() => {
      frame = undefined;
      const map = getMap();
      if (map) {
        const current = map.getZoom();
        const exact = Math.max(
          2,
          Math.min(20, current + delta + (current === lastZoom ? remainder : 0))
        );
        // AMap rounds to hundredths. Carry smaller changes into the next frame.
        const zoom = Math.round(exact * 100) / 100;
        if (zoom !== current) map.setZoom(zoom, true);
        lastZoom = map.getZoom();
        remainder = exact - lastZoom;
      }
      delta = 0;
    });
  }

  const options = { passive: false, capture: true };
  element.addEventListener("wheel", onWheel, options);
  return () => {
    element.removeEventListener("wheel", onWheel, options);
    if (frame !== undefined) cancelAnimationFrame(frame);
  };
}
