import { treeSize } from "../../../core/hamming";
import { t } from "../../../i18n";
import { fmtInt, h, s, sub } from "../../components/dom";
import type { TreeNode } from "../session";
import type { ViewCtx } from "./types";

const MAX_LEAVES = 243;

interface Placed {
  node: TreeNode;
  x: number;
  y: number;
  collapsed: number;
}

/** recursion tree of the localsearch call that belongs to the current start. */
export function renderTree(el: HTMLElement, ctx: ViewCtx): void {
  const { session, index, entry } = ctx;
  const startIdx = entry?.s.start ?? 0;
  const root = session.nodes.find(
    (nd) =>
      nd && nd.parent === -1 && nd.start === startIdx && nd.created <= index,
  );
  const k = session.k;

  const header = h("div", { class: "view-head" }, h("h3", {}, t("tree.title")));
  if (!root) {
    el.replaceChildren(header, h("p", { class: "empty" }, t("tree.empty")));
    return;
  }

  const visible = (nd: TreeNode) => nd.created <= index;
  const kids = (nd: TreeNode) =>
    nd.children.map((c) => session.nodes[c]).filter(visible);
  const done = (nd: TreeNode) => nd.ended <= index;

  let leaves = 0;
  const countLeaves = (nd: TreeNode) => {
    const ch = kids(nd);
    if (ch.length === 0) leaves++;
    ch.forEach(countLeaves);
  };
  countLeaves(root);
  const collapseMode = leaves > MAX_LEAVES;

  const n = session.formula.n;
  const labelled = leaves <= 12;
  const gap = labelled ? Math.max(58, 9 * n + 18) : 24;
  const levelH = labelled ? 78 : 62;
  const placed: Placed[] = [];
  let slot = 0;
  let visitedCalls = 0;

  const subtreeSize = (nd: TreeNode): number =>
    1 + kids(nd).reduce((a, c) => a + subtreeSize(c), 0);
  const place = (nd: TreeNode, depth: number): number => {
    visitedCalls++;
    const ch = kids(nd);
    const collapse =
      collapseMode &&
      nd !== root &&
      done(nd) &&
      nd.value === false &&
      ch.length > 0;
    let x: number;
    if (ch.length === 0 || collapse) {
      x = slot++ * gap;
      if (collapse) visitedCalls += subtreeSize(nd) - 1;
    } else {
      const xs = ch.map((c) => place(c, depth + 1));
      x = (xs[0] + xs[xs.length - 1]) / 2;
    }
    placed.push({
      node: nd,
      x,
      y: depth * levelH,
      collapsed: collapse ? subtreeSize(nd) - 1 : 0,
    });
    return x;
  };
  place(root, 0);

  const path = new Set<number>();
  for (let id = entry?.s.node ?? -1; id >= 0; id = session.nodes[id].parent)
    path.add(id);
  const current = entry?.s.node ?? -1;

  const padL = 64;
  const padT = 22;
  const innerW = Math.max(0, (slot - 1) * gap);
  const avail = Math.max(320, el.clientWidth - 24);
  const width = Math.max(avail, innerW + padL + 40);
  const offset = padL + Math.max(0, (width - padL - 40 - innerW) / 2);
  const depthMax = root.p;
  const height = padT + depthMax * levelH + (labelled ? 46 : 30);
  const byId = new Map(placed.map((p) => [p.node.id, p]));

  const svg = s("svg", {
    class: "tree",
    width,
    height,
    viewBox: `0 0 ${width} ${height}`,
    role: "img",
    "aria-label": t("tree.aria"),
  });
  for (let d = 0; d <= depthMax; d++) {
    svg.append(
      s(
        "text",
        { class: "tree-level", x: 8, y: padT + d * levelH + 4 },
        `p = ${root.p - d}`,
      ),
    );
  }
  const edges = s("g");
  const nodesG = s("g");
  svg.append(edges, nodesG);

  for (const pl of placed) {
    const nd = pl.node;
    const X = offset + pl.x;
    const Y = padT + pl.y;
    if (nd.parent >= 0 && byId.has(nd.parent)) {
      const par = byId.get(nd.parent)!;
      const PX = offset + par.x;
      const PY = padT + par.y;
      const dead = done(nd) && nd.value === false;
      const cls = [
        "edge",
        nd.back ? "edge-back" : "",
        path.has(nd.id) ? "edge-active" : "",
        dead ? "edge-dead" : "",
        nd.value === true && done(nd) ? "edge-win" : "",
      ]
        .filter(Boolean)
        .join(" ");
      edges.append(s("line", { class: cls, x1: PX, y1: PY, x2: X, y2: Y }));
      const lx = PX + (X - PX) * 0.58;
      const ly = PY + (Y - PY) * 0.58;
      edges.append(
        s(
          "text",
          {
            class: `edge-label${dead ? " dead" : ""}${nd.back ? " back" : ""}`,
            x: lx + (X >= PX ? 5 : -5),
            y: ly,
            "text-anchor": X >= PX ? "start" : "end",
          },
          `x${sub(nd.via)}${nd.back ? " ↩" : ""}`,
        ),
      );
    }
    const state =
      nd.id === current
        ? "node-current"
        : nd.value === true && done(nd)
          ? "node-win"
          : path.has(nd.id)
            ? "node-active"
            : done(nd) && nd.value === false
              ? "node-dead"
              : "node-open";
    const g = s("g", {
      class: `tnode ${state}`,
      transform: `translate(${X},${Y})`,
    });
    g.append(
      s(
        "title",
        {},
        `localsearch(${nd.alpha}, ${nd.p})${done(nd) ? ` → ${nd.value}` : ""}`,
      ),
    );
    if (pl.collapsed > 0) {
      g.append(
        s("path", { d: "M0,-9 L9,7 L-9,7 Z", class: "tnode-collapsed" }),
      );
      g.append(
        s(
          "text",
          { class: "tnode-sub", y: 22, "text-anchor": "middle" },
          `+${pl.collapsed}`,
        ),
      );
    } else {
      g.append(s("circle", { r: 9 }));
      if (done(nd))
        g.append(
          s(
            "text",
            { class: "tnode-mark", y: 4, "text-anchor": "middle" },
            nd.value ? "✓" : "✗",
          ),
        );
      if (labelled)
        g.append(
          s(
            "text",
            { class: "tnode-alpha", y: 25, "text-anchor": "middle" },
            nd.alpha,
          ),
        );
    }
    nodesG.append(g);
  }

  const scroller = h("div", { class: "tree-scroll" }, svg);
  const maxCalls = treeSize(k, root.p);
  const meta = h(
    "p",
    { class: "view-meta" },
    t("tree.meta", {
      visited: fmtInt(visitedCalls),
      max: fmtInt(maxCalls),
      k,
      p: root.p,
    }),
    collapseMode ? " " + t("tree.collapsed", { max: MAX_LEAVES }) : "",
  );
  const legend = h(
    "div",
    { class: "mini-legend" },
    h(
      "span",
      {},
      h("i", { class: "lg-node lg-current" }),
      t("tree.lg.current"),
    ),
    h("span", {}, h("i", { class: "lg-node lg-active" }), t("tree.lg.path")),
    h("span", {}, h("i", { class: "lg-node lg-dead" }), t("tree.lg.dead")),
    h("span", {}, h("i", { class: "lg-node lg-win" }), t("tree.lg.win")),
    h("span", {}, h("i", { class: "lg-edge-back" }), t("tree.lg.back")),
  );
  el.replaceChildren(header, meta, scroller, legend);

  // keep the current node in view while stepping through a wide tree.
  const cur = byId.get(current);
  if (cur) {
    const cx = offset + cur.x;
    if (
      cx < scroller.scrollLeft + 40 ||
      cx > scroller.scrollLeft + scroller.clientWidth - 40
    )
      scroller.scrollLeft = cx - scroller.clientWidth / 2;
  }
}
