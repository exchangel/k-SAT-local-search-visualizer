import type { AlgoId } from "../../algorithms";

export interface CodeLine {
  id: string;
  text: string;
  indent: number;
}

/** Pseudocode in the book's notation; identical in both languages. Line ids match the trace. */
const LOCALSEARCH: CodeLine[] = [
  { id: "L0", text: "localsearch(F, α, p):", indent: 0 },
  { id: "L1", text: "if F(α) = 1 then return true", indent: 1 },
  { id: "L2", text: "if p = 0 then return false", indent: 1 },
  { id: "L3", text: "K := eine Klausel aus F mit K(α) = 0", indent: 1 },
  { id: "L4", text: "for all Literale u ∈ K do", indent: 1 },
  { id: "L5", text: "α′ := α mit Variable von u geflippt", indent: 2 },
  {
    id: "L6",
    text: "if localsearch(F, α′, p − 1) then return true",
    indent: 2,
  },
  { id: "L7", text: "return false", indent: 1 },
];

const LOCALSEARCH_FROZEN: CodeLine[] = LOCALSEARCH.map((l) =>
  l.id === "L4"
    ? { ...l, text: "for all u ∈ K, Variable von u nicht eingefroren do" }
    : l,
);

export function pseudocode(
  algo: AlgoId,
  freeze: boolean,
): { main: CodeLine[]; sub: CodeLine[] | null } {
  const ls = freeze ? LOCALSEARCH_FROZEN : LOCALSEARCH;
  switch (algo) {
    case "naive":
      return {
        main: [
          { id: "N1", text: "for all α ∈ {0,1}ⁿ do", indent: 0 },
          { id: "N2", text: "if F(α) = 1 then return „erfüllbar“", indent: 1 },
          { id: "N3", text: "return „unerfüllbar“", indent: 0 },
        ],
        sub: null,
      };
    case "ls-fixed":
      return {
        main: [
          {
            id: "M1",
            text: "if localsearch(F, 0ⁿ, n/2) then return „erfüllbar“",
            indent: 0,
          },
          {
            id: "M2",
            text: "if localsearch(F, 1ⁿ, n/2) then return „erfüllbar“",
            indent: 0,
          },
          { id: "M3", text: "return „unerfüllbar“", indent: 0 },
        ],
        sub: ls,
      };
    case "ls-random":
      return {
        main: [
          { id: "M1", text: "for i := 1 to t do", indent: 0 },
          { id: "M2", text: "wähle α ∈ {0,1}ⁿ zufällig", indent: 1 },
          {
            id: "M3",
            text: "if localsearch(F, α, δn) then return „erfüllbar“",
            indent: 1,
          },
          { id: "M4", text: "return „unerfüllbar“", indent: 0 },
        ],
        sub: ls,
      };
    case "ls-code":
      return {
        main: [
          {
            id: "M1",
            text: "C := Überdeckungscode für {0,1}ⁿ mit Radius δn",
            indent: 0,
          },
          { id: "M2", text: "for all α ∈ C do", indent: 0 },
          {
            id: "M3",
            text: "if localsearch(F, α, δn) then return „erfüllbar“",
            indent: 1,
          },
          { id: "M4", text: "return „unerfüllbar“", indent: 0 },
        ],
        sub: ls,
      };
    case "schoening":
      return {
        main: [
          { id: "S1", text: "for i := 1 to t do", indent: 0 },
          { id: "S2", text: "wähle α ∈ {0,1}ⁿ zufällig", indent: 1 },
          { id: "S3", text: "repeat L mal", indent: 1 },
          { id: "S4", text: "if F(α) = 1 then return „erfüllbar“", indent: 2 },
          { id: "S5", text: "K := eine Klausel aus F mit K(α) = 0", indent: 2 },
          {
            id: "S6",
            text: "wähle u ∈ K zufällig; flippe die Variable von u",
            indent: 2,
          },
          {
            id: "S7",
            text: "return „unerfüllbar“ (wahrscheinlich)",
            indent: 0,
          },
        ],
        sub: null,
      };
  }
}
