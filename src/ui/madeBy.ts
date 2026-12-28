import { h } from "./components/dom";

export function madeBy(): HTMLElement {
  return h(
    "footer",
    { class: "made", lang: "en" },
    "made by levent berk in dresden · ",
    h(
      "a",
      { href: "https://github.com/exchangel/k-SAT-local-search-visualizer" },
      "code",
    ),
  );
}
