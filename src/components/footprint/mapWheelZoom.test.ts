import { afterEach, describe, expect, it, vi } from "vitest";
import { bindMapWheelZoom } from "./mapWheelZoom";

function setup() {
  let zoom = 9.12;
  let callback: FrameRequestCallback | undefined;
  const setZoom = vi.fn((level: number) => {
    zoom = Math.round(level * 100) / 100;
  });
  const cancel = vi.fn(() => {
    callback = undefined;
  });
  vi.stubGlobal("requestAnimationFrame", (next: FrameRequestCallback) => {
    callback = next;
    return 1;
  });
  vi.stubGlobal("cancelAnimationFrame", cancel);
  const map = new EventTarget() as unknown as HTMLElement;
  const unbind = bindMapWheelZoom(map, () => ({
    getZoom: () => zoom,
    setZoom,
  }));

  function queueWheel(deltaY: number, ctrlKey = false) {
    const event = Object.assign(new Event("wheel", { cancelable: true }), {
      deltaY,
      deltaMode: 0,
      ctrlKey,
    });
    map.dispatchEvent(event);
    return event;
  }

  function tick() {
    const run = callback;
    callback = undefined;
    run?.(0);
  }

  return { queueWheel, tick, setZoom, cancel, unbind };
}

afterEach(() => vi.unstubAllGlobals());

describe("interactive map wheel zoom", () => {
  it("accumulates slow trackpad scrolling and pinching across frames", () => {
    const { queueWheel, tick, setZoom, unbind } = setup();
    for (let i = 0; i < 10; i++) {
      expect(queueWheel(-0.2).defaultPrevented).toBe(true);
      tick();
    }
    expect(setZoom).toHaveBeenLastCalledWith(9.13, true);
    for (let i = 0; i < 5; i++) {
      queueWheel(0.08, true);
      tick();
    }
    expect(setZoom).toHaveBeenLastCalledWith(9.12, true);
    unbind();
  });

  it("drops fractional carry after zooming with another control", () => {
    const { queueWheel, tick, setZoom, unbind } = setup();
    queueWheel(-0.8);
    tick();
    expect(setZoom).not.toHaveBeenCalled();
    setZoom(12);
    setZoom.mockClear();
    queueWheel(-0.4);
    tick();
    expect(setZoom).not.toHaveBeenCalled();
    unbind();
  });

  it("detaches and cancels queued zoom when the map is left", () => {
    const { queueWheel, tick, setZoom, cancel, unbind } = setup();
    queueWheel(-100);
    unbind();
    expect(cancel).toHaveBeenCalledWith(1);
    expect(queueWheel(-100).defaultPrevented).toBe(false);
    tick();
    expect(setZoom).not.toHaveBeenCalled();
  });
});
