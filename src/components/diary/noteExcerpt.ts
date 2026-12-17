// Both the static feed and the entries appended by React use this element.
// Without JavaScript the full prose, including links and footnotes, stays visible.
class NoteExcerpt extends HTMLElement {
  private observer?: ResizeObserver;
  private toggle = document.createElement("button");
  private expanded = false;

  private revealFocus = () => {
    if (!this.expanded && !this.toggle.hidden) {
      this.expanded = true;
      this.render();
    }
  };

  connectedCallback() {
    const prose = this.querySelector<HTMLElement>(".note-prose");
    if (!prose) return;

    this.toggle.type = "button";
    this.toggle.className = "note-toggle";
    this.toggle.hidden = true;
    this.append(this.toggle);
    this.toggle.onclick = () => {
      this.expanded = !this.expanded;
      this.render();
      if (!this.expanded && this.toggle.getBoundingClientRect().top < 64) {
        this.scrollIntoView({ block: "start" });
      }
    };

    prose.addEventListener("focusin", this.revealFocus);

    let lastWidth = 0;
    const measure = () => {
      const width = this.clientWidth;
      if (!width) return;
      lastWidth = width;
      this.removeAttribute("data-collapsed");
      prose
        .querySelector("[data-preview-end]")
        ?.removeAttribute("data-preview-end");
      const style = getComputedStyle(prose);
      const lines = Number(style.getPropertyValue("--preview-lines"));
      const lineHeight = parseFloat(style.lineHeight);
      this.toggle.hidden = prose.offsetHeight <= (lines + 2) * lineHeight;

      // Ignore spacing between paragraphs when counting preview lines.
      if (!this.toggle.hidden) {
        let used = 0;
        let last: Element | undefined;
        for (const block of prose.children) {
          used += Math.round(block.getBoundingClientRect().height / lineHeight);
          if (used > lines) break;
          last = block;
        }
        if (last === prose.lastElementChild) this.toggle.hidden = true;
        else last?.setAttribute("data-preview-end", "");
      }
      this.render();
    };
    this.observer = new ResizeObserver(() => {
      if (lastWidth !== this.clientWidth) measure();
    });
    this.observer.observe(this);
    document.fonts.ready.then(() => {
      if (this.isConnected) measure();
    });
  }

  private render() {
    this.toggleAttribute(
      "data-collapsed",
      !this.toggle.hidden && !this.expanded
    );
    this.toggle.setAttribute("aria-expanded", String(this.expanded));
    this.toggle.textContent = this.expanded ? "收起" : "展开全文";
  }

  disconnectedCallback() {
    this.observer?.disconnect();
    this.querySelector(".note-prose")?.removeEventListener(
      "focusin",
      this.revealFocus
    );
  }
}

if (!customElements.get("note-excerpt")) {
  customElements.define("note-excerpt", NoteExcerpt);
}
