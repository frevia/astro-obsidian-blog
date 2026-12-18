import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { transpile } from "typescript";
import { describe, expect, it, vi } from "vitest";

describe("header menu interactions", () => {
  it("closes the mobile menu when resizing into the desktop layout", () => {
    const source = readFileSync("src/components/Header.astro", "utf8");
    const resize = source.slice(
      source.indexOf('  window.addEventListener("resize",'),
      source.indexOf("</script>")
    );
    let desktop = false;
    let handler!: () => void;
    const click = vi.fn();
    const syncHeaderOffset = vi.fn();
    runInNewContext(transpile(resize), {
      window: {
        matchMedia: () => ({ matches: desktop }),
        addEventListener: (_name: string, fn: () => void) => (handler = fn),
      },
      document: { querySelector: () => ({ click }) },
      syncHeaderOffset,
    });
    handler();
    expect(click).not.toHaveBeenCalled();
    desktop = true;
    handler();
    expect(click).toHaveBeenCalledOnce();
    expect(syncHeaderOffset).toHaveBeenCalledTimes(2);
  });

  it("closes an open mobile menu on Escape", () => {
    const source = readFileSync("src/components/Header.astro", "utf8");
    const keyboardListener = source.slice(
      source.indexOf('  document.addEventListener("keydown",'),
      source.indexOf("  // Runs on view transitions navigation")
    );
    let handler!: (event: { key: string }) => void;
    let menuOpen = false;
    const click = vi.fn();
    runInNewContext(transpile(keyboardListener), {
      document: {
        addEventListener: (_name: string, fn: typeof handler) => (handler = fn),
        querySelector: () => (menuOpen ? { click } : null),
      },
    });
    handler({ key: "Escape" });
    menuOpen = true;
    handler({ key: "Tab" });
    expect(click).not.toHaveBeenCalled();
    handler({ key: "Escape" });
    expect(click).toHaveBeenCalledOnce();
  });
});
