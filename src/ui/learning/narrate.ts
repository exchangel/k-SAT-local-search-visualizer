import type { TraceEntry } from "../../algorithms/types";
import { t } from "../../i18n";
import { fmtInt } from "../components/dom";
import { clauseText, hammingStr, varText } from "../format";
import type { Session } from "./session";

export interface Narration {
  text: string;
  why: string | null;
  tone: "neutral" | "good" | "bad";
}

/** Plain-language explanation of one trace event: what happened and why it is allowed. */
export function narrate(session: Session, index: number): Narration {
  const e: TraceEntry | undefined = session.trace[index];
  if (!e) return { text: t("nar.empty"), why: null, tone: "neutral" };
  const { ev, s } = e;
  const f = session.formula;
  const m = f.clauses.length;
  const a0 = session.alpha0;
  const algo = session.algo;
  const dist = (alpha: string) => (a0 ? hammingStr(alpha, a0) : null);

  switch (ev.type) {
    case "start": {
      const why =
        algo === "ls-fixed"
          ? t("nar.start.why.fixed", { p: ev.p })
          : algo === "ls-random"
            ? t("nar.start.why.random")
            : t("nar.start.why.code");
      return {
        text: t("nar.start", {
          i: ev.index + 1,
          t: fmtInt(ev.total),
          alpha: ev.alpha,
          p: ev.p,
        }),
        why,
        tone: "neutral",
      };
    }
    case "restart": {
      const d = dist(ev.alpha);
      const text =
        t("nar.restart", {
          i: ev.index + 1,
          t: fmtInt(ev.total),
          alpha: ev.alpha,
        }) + (d !== null ? " " + t("nar.restart.d", { d }) : "");
      return {
        text,
        why: t("nar.restart.why", { k: session.k }),
        tone: "neutral",
      };
    }
    case "call":
      return {
        text: t("nar.call", { alpha: ev.alpha, p: ev.p, depth: s.depth }),
        why: ev.back
          ? t("nar.call.whyBack")
          : t("nar.call.why", { p: ev.p, alpha: ev.alpha }),
        tone: "neutral",
      };
    case "evaluate": {
      if (ev.sat)
        return {
          text: t("nar.eval.sat", { alpha: ev.alpha, m }),
          why: null,
          tone: "good",
        };
      const text =
        algo === "naive"
          ? t("nar.eval.naive", {
              alpha: ev.alpha,
              i: s.step + 1,
              total: fmtInt(2 ** f.n),
              f: ev.falseCount,
              m,
            })
          : t("nar.eval.unsat", { alpha: ev.alpha, f: ev.falseCount, m });
      const why =
        algo === "schoening"
          ? null
          : algo === "naive"
            ? t("nar.eval.naive.why")
            : null;
      return { text, why, tone: "bad" };
    }
    case "pickClause": {
      const c = f.clauses[ev.clause];
      const vars = c.map((l) => varText(Math.abs(l))).join(", ");
      const base = { c: ev.clause + 1, clause: clauseText(c) };
      if (algo === "schoening") {
        return {
          text: t("nar.pick.walk", { ...base, k: c.length }),
          why: a0
            ? t("nar.pick.walk.why", { c: ev.clause + 1, k: c.length })
            : t("nar.pick.walk.whyNoTarget", { k: c.length }),
          tone: "neutral",
        };
      }
      let text = t("nar.pick.ls", base);
      if (ev.frozen.length)
        text +=
          " " +
          t("nar.pick.frozen", { vars: ev.frozen.map(varText).join(", ") });
      return {
        text,
        why: t("nar.pick.ls.why", { ...base, vars, k: c.length }),
        tone: "neutral",
      };
    }
    case "flip": {
      const d1 = dist(ev.from);
      const d2 = dist(ev.to);
      let text = t("nar.flip", { x: varText(ev.v), from: ev.from, to: ev.to });
      if (d1 !== null && d2 !== null) text += " " + t("nar.flip.d", { d1, d2 });
      if (algo === "schoening") {
        const prevJ = session.trace[index - 1]?.s.j ?? null;
        if (prevJ !== null && s.j !== null)
          text += " " + t("nar.flip.j", { j1: prevJ, j2: s.j });
        const why =
          ev.good === null
            ? null
            : ev.good
              ? t("nar.flip.good", { x: varText(ev.v), k: session.k })
              : t("nar.flip.bad");
        return { text, why, tone: "neutral" };
      }
      return {
        text,
        why: ev.back ? t("nar.flip.back", { x: varText(ev.v) }) : null,
        tone: "neutral",
      };
    }
    case "return": {
      if (ev.value)
        return { text: t("nar.return.true"), why: null, tone: "good" };
      if (ev.reason === "radius")
        return {
          text: t("nar.return.radius"),
          why: t("nar.return.radius.why"),
          tone: "bad",
        };
      if (ev.reason === "frozen")
        return { text: t("nar.return.frozen"), why: null, tone: "bad" };
      return {
        text: t("nar.return.children", { alpha: s.alpha, p: s.p ?? 0 }),
        why: t("nar.return.children.why"),
        tone: "bad",
      };
    }
    case "success":
      return {
        text: t("nar.success", {
          alpha: ev.alpha,
          evals: fmtInt(s.evals),
          flips: fmtInt(s.flips),
        }),
        why: a0 && ev.alpha !== a0 ? t("nar.success.other", { a0 }) : null,
        tone: "good",
      };
    case "fail": {
      if (ev.cut) return { text: t("nar.fail.cut"), why: null, tone: "bad" };
      const randomized = algo === "ls-random" || algo === "schoening";
      const why =
        session.solutions.length > 0
          ? randomized
            ? t("nar.fail.unlucky")
            : t("nar.fail.radius")
          : t("nar.fail.correct");
      return {
        text: t("nar.fail", { evals: fmtInt(s.evals) }),
        why,
        tone: "bad",
      };
    }
  }
}

/** One-line log entry. */
export function logLine(session: Session, index: number): string {
  const { ev, s } = session.trace[index];
  const f = session.formula;
  switch (ev.type) {
    case "start":
      return t("log.start", { i: ev.index + 1, alpha: ev.alpha, p: ev.p });
    case "restart":
      return t("log.restart", { i: ev.index + 1, alpha: ev.alpha });
    case "call":
      return `localsearch(${ev.alpha}, ${ev.p})`;
    case "evaluate":
      return ev.sat
        ? t("log.evalSat", { alpha: ev.alpha })
        : t("log.evalUnsat", { alpha: ev.alpha, f: ev.falseCount });
    case "pickClause":
      return `K${ev.clause + 1} = ${clauseText(f.clauses[ev.clause])}`;
    case "flip":
      return `${t("log.flip")} ${varText(ev.v)}: ${ev.from} → ${ev.to}${ev.back ? " ↩" : ""}`;
    case "return":
      return `return ${ev.value} (p = ${s.p ?? 0})`;
    case "success":
      return t("log.success", { alpha: ev.alpha });
    case "fail":
      return ev.cut ? t("log.cut") : t("log.fail");
  }
}
