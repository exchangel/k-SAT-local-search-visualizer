import "./style.css";
import { getLang, onLangChange, setLang, t } from "./i18n";
import { ComparisonPage } from "./ui/comparison/ComparisonPage";
import { h } from "./ui/components/dom";
import { icon } from "./ui/components/icons";
import { installTooltips } from "./ui/components/tooltip";
import { openHelp } from "./ui/help/help";
import { LearningPage } from "./ui/learning/LearningPage";

type Mode = "learn" | "compare";

const app = document.getElementById("app")!;
let mode: Mode = "learn";
let learning: LearningPage | null = null;
let comparison: ComparisonPage | null = null;

function header(): HTMLElement {
  const modeBtn = (m: Mode, label: string) =>
    h(
      "button",
      {
        type: "button",
        class: "mode-btn",
        "aria-current": m === mode ? "page" : undefined,
        onclick: () => switchMode(m),
      },
      label,
    );
  const langBtn = (l: "de" | "en", label: string) =>
    h(
      "button",
      {
        type: "button",
        class: "lang-btn",
        "aria-pressed": String(getLang() === l),
        lang: l,
        onclick: () => setLang(l),
      },
      label,
    );
  return h(
    "header",
    { class: "app-header" },
    h("a", { class: "skip", href: "#main" }, t("app.skip")),
    h(
      "div",
      { class: "brand" },
      h("span", { class: "brand-mark", "aria-hidden": "true" }, "0110"),
      h(
        "div",
        {},
        h("p", { class: "brand-name" }, t("app.title")),
        h("p", { class: "brand-sub" }, t("app.subtitle")),
      ),
    ),
    h(
      "nav",
      { class: "mode-switch", "aria-label": t("app.modes") },
      modeBtn("learn", t("mode.learn")),
      modeBtn("compare", t("mode.compare")),
    ),
    h(
      "div",
      { class: "header-tools" },
      h(
        "button",
        {
          type: "button",
          class: "btn btn-ghost",
          onclick: () => openHelp("start"),
        },
        icon("help"),
        t("help.start.button"),
      ),
      h(
        "div",
        { class: "lang", role: "group", "aria-label": t("app.language") },
        langBtn("de", "DE"),
        langBtn("en", "EN"),
      ),
    ),
  );
}

function switchMode(m: Mode): void {
  if (m === mode) return;
  learning?.stop();
  mode = m;
  renderApp();
}

function renderApp(): void {
  let page: HTMLElement;
  if (mode === "learn") {
    learning ??= new LearningPage();
    page = learning.el;
  } else {
    comparison ??= new ComparisonPage();
    page = comparison.el;
  }
  app.replaceChildren(header(), page);
  // Views measure their container, so they are drawn once the page is in the document.
  if (mode === "learn") learning!.render();
  else comparison!.render();
}

onLangChange(() => {
  document.title = t("app.title");
  renderApp();
});

document.addEventListener("keydown", (e) => {
  if (mode === "learn" && !document.querySelector(".help-layer"))
    learning?.handleKey(e);
});

installTooltips();
document.documentElement.lang = getLang();
document.title = t("app.title");
renderApp();

try {
  if (!localStorage.getItem("ksat-intro-seen")) {
    localStorage.setItem("ksat-intro-seen", "1");
    openHelp("start");
  }
} catch {
  // Without storage the intro is simply not shown automatically; the header button opens it.
}
