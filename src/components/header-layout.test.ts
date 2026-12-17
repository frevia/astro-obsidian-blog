import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

describe("header navigation layout", () => {
  it("groups desktop navigation with the brand and keeps actions on the right", () => {
    const source = readFileSync("src/components/Header.astro", "utf-8");
    const bar = source.split('id="top-nav-wrap"')[1].split(">")[0];
    expect(bar).not.toContain("publication-shell");
    expect(bar).toContain("max-w-[76rem]");
    expect(bar).toContain("lg:grid-cols-[auto_auto_1fr]");
    expect(bar).toContain("lg:gap-x-12");
    expect(source).toContain("lg:justify-self-start");
    expect(source).toContain("lg:justify-self-end");
  });

  it("exposes direct links after the footprint menu with site flags intact", () => {
    const source = readFileSync("src/components/Header.astro", "utf-8");
    const items = source
      .split("const navItems = [")[1]
      .split("const headerLabels")[0];
    expect(items.match(/items: \[/g)).toHaveLength(1);
    expect(items).toContain("label: t.nav.footprint");
    expect(items).not.toContain("t.nav.more");
    expect(items).not.toContain("/archives");
    expect(items).toMatch(
      /"\/feeds".*SITE.comments.enabled.*"\/comments".*"\/about"/s
    );
    const actions = source
      .split('id="header-actions"')[1]
      .split('id="menu-btn"')[0];
    expect(actions).toMatch(
      /SITE.showArchives.*data-nav-path="\/archives".*<IconArchive/s
    );
    expect(actions).toContain("aria-label={t.pages.archivesTooltip}");
    expect(source.match(/navItems\.map/g)).toHaveLength(2);
  });

  it("keeps desktop navigation labels on one line during font/view transitions", () => {
    const source = readFileSync("src/components/Header.astro", "utf-8");

    expect(source).toContain("whitespace-nowrap text-foreground/85");
    expect(source).toContain("transition:persist={useClientRouterTransitions}");
    expect(source).not.toContain('transition:name="site-brand"');
    expect(source).not.toContain("brandTransitionName");
    expect(source).toContain('alt=""');
    expect(source).toContain("data-nav-path={item.href}");
    expect(source).toContain("function syncActiveNavigation()");
    expect(source).toContain(
      'document.addEventListener("astro:after-swap", syncActiveNavigation)'
    );
    expect(source).toContain('class="hidden lg:flex lg:items-center"');
    expect(source).toContain("syncMenuState(false)");
    expect(source).toContain('class="nav-disclosure relative"');
    expect(source).toContain("closeDisclosures(true)");
    expect(source).toContain("group.querySelector('a[aria-current=\"page\"]')");
    expect(source).toContain(
      'document.addEventListener("astro:after-swap", () => closeDisclosures())'
    );
    expect(source).toContain(
      "max-h-[calc(100dvh-var(--header-top-height,5rem)-2rem)]"
    );
  });
});
