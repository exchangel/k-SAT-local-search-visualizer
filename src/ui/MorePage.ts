import { getLang, setLang, t, type Key, type Lang } from "../i18n";
import { h } from "./components/dom";
import { openHelp } from "./help/help";
import { madeBy } from "./madeBy";
import { HASH } from "./route";

const LANGS: [Lang, string][] = [
  ["de", "Deutsch"],
  ["en", "English"],
];

export function morePage(): HTMLElement {
  const row = (title: Key, text: Key, href: string) =>
    h(
      "li",
      { class: "row" },
      h(
        "a",
        { href },
        h("h3", {}, t(title)),
        h("span", { class: "muted" }, t(text)),
      ),
    );
  return h(
    "main",
    { class: "more", id: "main" },
    h("h1", {}, t("menu.more")),
    h(
      "ul",
      { class: "list" },
      row("algo.theory", "th.lead", `#${HASH.theory}`),
      row("mode.compare", "cmp.lead", `#${HASH.compare}`),
    ),
    h(
      "div",
      { class: "btn-row" },
      h(
        "button",
        {
          type: "button",
          class: "btn ghost",
          onclick: () => openHelp("start"),
        },
        t("help.start.button"),
      ),
    ),
    h("h2", {}, t("app.language")),
    h(
      "div",
      { class: "seg", role: "group", "aria-label": t("app.language") },
      LANGS.map(([id, name]) =>
        h(
          "button",
          {
            type: "button",
            lang: id,
            "aria-pressed": String(getLang() === id),
            onclick: () => setLang(id),
          },
          name,
        ),
      ),
    ),
    h("h2", {}, t("more.book")),
    h("p", {}, t("more.book.text")),
    madeBy(),
  );
}
