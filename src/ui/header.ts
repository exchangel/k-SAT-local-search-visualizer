import { ALGO_IDS } from "../algorithms";
import { t, type Key } from "../i18n";
import { h, s } from "./components/dom";
import { HASH, type Page } from "./route";

const LOGO =
  '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="5.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="32" cy="14" r="7"/><circle cx="13" cy="48" r="7"/><circle cx="51" cy="48" r="7" fill="#2c232e"/><path d="M28 20L17 42M36 20L47 42M20 48H44"/></svg>';

/** the section number of the book stands in for an icon. */
const MENU: Page[] = [...ALGO_IDS, "more"];

export function header(page: Page): HTMLElement {
  const logo = h("a", { class: "logo", href: "#2n" });
  logo.innerHTML = `${LOGO} k-SAT`;
  const current = MENU.includes(page) ? page : "more";
  return h(
    "header",
    { class: "top" },
    h("a", { class: "skip", href: "#main" }, t("app.skip")),
    logo,
    h(
      "div",
      { class: "menu-bar" },
      h(
        "nav",
        { class: "menu", "aria-label": t("tabs.aria") },
        MENU.map((id) =>
          h(
            "a",
            {
              href: `#${HASH[id]}`,
              "aria-current": id === current ? "page" : undefined,
              title: id === "more" ? undefined : t(`algo.${id}` as Key),
            },
            id === "more"
              ? s(
                  "svg",
                  {
                    class: "icon",
                    viewBox: "0 0 24 24",
                    "aria-hidden": "true",
                  },
                  s("path", {
                    d: "M5 12H5.01M12 12H12.01M19 12H19.01",
                    "stroke-width": 3,
                  }),
                )
              : h("span", { class: "section" }, t(`tab.sec.${id}` as Key)),
            t(`menu.${id}` as Key),
          ),
        ),
      ),
    ),
    h("span", { class: "version" }, "ks 1.0"),
  );
}
