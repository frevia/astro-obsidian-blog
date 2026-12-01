import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { transpile } from "typescript";
import { describe, expect, it } from "vitest";

function setup() {
  const source = readFileSync(
    "src/components/article/JournalChapterNav.astro",
    "utf8"
  );
  const script = source.split("<script>")[1].split("</script>")[0];
  let click!: (event: { target: unknown }) => void;
  class Menu {
    open = true;
    summary = {
      focused: false,
      focus: () => {
        this.summary.focused = true;
      },
    };
    querySelector() {
      return this.summary;
    }
  }
  class Target {
    constructor(
      private menu?: Menu,
      private kind = "link"
    ) {}
    closest(selector: string): Target | Menu | null {
      if (selector === "details") return this.menu ?? null;
      if (!this.menu) return null;
      if (selector === "[data-chapter-collapse]")
        return this.kind === "collapse" ? this : null;
      if (selector.includes("summary"))
        return this.kind === "summary" ? this : null;
      return this.kind === "link" ? this : null;
    }
  }
  const getDockPosition = runInNewContext(
    `${transpile(script)};getDockPosition`,
    {
      Element: Target,
      HTMLDetailsElement: Menu,
      document: {
        addEventListener: (type: string, listener: typeof click) => {
          if (type === "click") click = listener;
        },
        querySelectorAll: () => [],
      },
      window: { innerWidth: 390, addEventListener: () => {} },
    }
  );
  return { click, Menu, Target, getDockPosition };
}

describe("journal chapter menu", () => {
  it("collapses after selecting a chapter, including clicks on nested text", () => {
    const { click, Menu, Target } = setup();
    const menu = new Menu();
    click({ target: new Target(menu) });
    expect(menu.open).toBe(false);
  });

  it("ignores unrelated clicks and non-element targets", () => {
    const { click, Menu, Target } = setup();
    const menu = new Menu();
    click({ target: new Target() });
    click({ target: null });
    expect(menu.open).toBe(true);
  });

  it("closes the directory and returns focus to the edge control", () => {
    const { click, Menu, Target } = setup();
    const menu = new Menu();
    click({ target: new Target(menu, "collapse") });
    expect(menu.open).toBe(false);
    expect(menu.summary.focused).toBe(true);
  });

  it("snaps to the closest horizontal edge and preserves the dragged height", () => {
    const { getDockPosition } = setup();
    const viewport = { width: 390, height: 844, headerBottom: 68 };
    const bounds = { left: 50, top: 250, width: 56, height: 44 };
    expect(getDockPosition(bounds, viewport)).toEqual({
      left: 0,
      top: 250,
      edge: "left",
    });
    expect(getDockPosition({ ...bounds, left: 220 }, viewport)).toEqual({
      left: 334,
      top: 250,
      edge: "right",
    });
  });

  it("keeps the control below the header and above the back-to-top control", () => {
    const { getDockPosition } = setup();
    const viewport = { width: 320, height: 700, headerBottom: 68 };
    expect(
      getDockPosition(
        { left: -100, top: -500, width: 56, height: 44 },
        viewport
      )
    ).toEqual({ left: 0, top: 76, edge: "left" });
    expect(
      getDockPosition({ left: 800, top: 900, width: 56, height: 44 }, viewport)
    ).toEqual({ left: 264, top: 552, edge: "right" });
  });
});
