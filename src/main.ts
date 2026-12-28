import "./fonts.css";
import "./theme.css";
import "./style.css";
import "./views.css";
import { getLang, onLangChange, t } from "./i18n";
import { ComparisonPage } from "./ui/comparison/ComparisonPage";
import { installTooltips } from "./ui/components/tooltip";
import { header } from "./ui/header";
import { openHelp } from "./ui/help/help";
import { LearningPage } from "./ui/learning/LearningPage";
import { morePage } from "./ui/MorePage";
import { pageOf, type Page } from "./ui/route";

const app = document.getElementById("app")!;
let page: Page = pageOf(location.hash) ?? "naive";
let learning: LearningPage | null = null;
let comparison: ComparisonPage | null = null;

function render(): void {
  learning?.stop();
  document.title = t("app.title");
  if (page === "more") {
    app.replaceChildren(header(page), morePage());
  } else if (page === "compare") {
    comparison ??= new ComparisonPage();
    app.replaceChildren(header(page), comparison.el);
    // views measure their container, so they are drawn once the page is in the document
    comparison.render();
  } else {
    learning ??= new LearningPage();
    app.replaceChildren(header(page), learning.el);
    learning.open(page);
  }
}

window.addEventListener("hashchange", () => {
  const next = pageOf(location.hash);
  if (!next || next === page) return;
  page = next;
  render();
  window.scrollTo(0, 0);
});

onLangChange(render);

document.addEventListener("keydown", (e) => {
  if (
    page !== "compare" &&
    page !== "more" &&
    !document.querySelector(".help-layer")
  )
    learning?.handleKey(e);
});

installTooltips();
document.documentElement.lang = getLang();
render();

try {
  if (!localStorage.getItem("ksat-intro-seen")) {
    localStorage.setItem("ksat-intro-seen", "1");
    openHelp("start");
  }
} catch {
  // without storage the intro is not shown on its own, "more" has a button for it
}
