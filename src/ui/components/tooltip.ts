/**
 * One floating tooltip for every element with data-tip. A single positioned element avoids
 * clipping by scrolling panels, which CSS-only tooltips suffer from.
 */
export function installTooltips(): void {
  const tip = document.createElement("div");
  tip.className = "tooltip";
  tip.setAttribute("role", "tooltip");
  document.body.append(tip);
  let current: HTMLElement | null = null;

  const show = (el: HTMLElement) => {
    const text = el.dataset.tip;
    if (!text) return;
    current = el;
    tip.textContent = text;
    tip.classList.add("visible");
    const r = el.getBoundingClientRect();
    const tr = tip.getBoundingClientRect();
    let left = r.left + r.width / 2 - tr.width / 2;
    left = Math.max(8, Math.min(window.innerWidth - tr.width - 8, left));
    let top = r.top - tr.height - 8;
    if (top < 8) top = r.bottom + 8;
    tip.style.left = `${left}px`;
    tip.style.top = `${top}px`;
  };
  const hide = () => {
    current = null;
    tip.classList.remove("visible");
  };
  const find = (t: EventTarget | null) =>
    t instanceof Element
      ? (t.closest("[data-tip]") as HTMLElement | null)
      : null;

  document.addEventListener("pointerover", (e) => {
    const el = find(e.target);
    if (el && el !== current) show(el);
    else if (!el) hide();
  });
  document.addEventListener("focusin", (e) => {
    const el = find(e.target);
    // Only keyboard focus shows a tooltip; a mouse click should not leave one behind.
    if (el && (e.target as Element).matches(":focus-visible")) show(el);
  });
  document.addEventListener("focusout", hide);
  document.addEventListener("scroll", hide, true);
  document.addEventListener("pointerdown", hide);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") hide();
  });
}
