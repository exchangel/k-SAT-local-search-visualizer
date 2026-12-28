import { h, type Child } from "./dom";

const wide = window.matchMedia("(min-width: 1100px)");
const chosen = new Map<string, boolean>();

/**
 * a panel that folds to its title. open on a wide screen, closed on a phone unless
 * `open` is set. once it was clicked it stays the way the user left it.
 */
export function fold(
  id: string,
  title: string,
  open: boolean,
  ...children: Child[]
): HTMLElement {
  const el = h(
    "details",
    {
      class: `panel panel-${id}`,
      open: chosen.get(id) ?? (open || wide.matches),
    },
    h(
      "summary",
      { onclick: () => chosen.set(id, !el.open) },
      h("h2", {}, title),
    ),
    ...children,
  );
  return el;
}
