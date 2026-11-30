# k-SAT Local Search Visualizer

An interactive app for the local search algorithms for k-SAT from Schöning & Torán, _Das Erfüllbarkeitsproblem SAT_, Chapter 5 (Sections 5.1–5.4).

![Learning mode: recursion tree of localsearch](docs/screenshot.png)

## What it does

- **Learning mode** runs the real algorithms on small formulas (n ≤ 8). Step forward and backward through every event. A side panel explains each step in plain language and says why it is correct, and the current pseudocode line is highlighted.
- **Comparison mode** runs all algorithms on the same larger formulas in a Web Worker. It plots the measured evaluation counts against the exact theoretical worst-case counts on a log scale.
- Every algorithm has a **How to use** panel. It covers what the algorithm does, every control, every visual element and a first experiment you can load with one click.
- German (default) and English. Light and dark theme follow your system.

| Tab | Book | Idea |
| --- | --- | --- |
| Naive | | Try all 2ⁿ assignments |
| Fixed starts | 5.1 | `localsearch` from 0ⁿ and 1ⁿ with radius n/2 |
| Random starts | 5.2 | `localsearch` from t random starts, radius δn |
| Covering code | 5.3 | `localsearch` from the words of a covering code |
| Schöning | 5.4 | Random walk with restarts, plus its Markov chain |
| Theory | | Blind vs. clause flip, δ curves, restart curve, k table |

## Run it

You need [Node.js](https://nodejs.org) 18 or newer.

```bash
npm install
npm run dev
```

The app opens at http://localhost:5173. On Windows you can also double-click `start.bat`.

## Test

```bash
npm test
```

The tests check `localsearch` against brute force for every assignment and radius on small formulas, and coverage of the covering codes. They also check that the Markov DP sums to 1 and matches a simulation, and that measured counts on unsatisfiable formulas equal the exact formulas. The book's example trace `localsearch(F, 0110, 2)` is reproduced step by step.

Other scripts: `npm run build` (production build in `dist/`), `npm run lint`, `npm run format`.

## Project layout

```
src/core        formulas, assignments, incremental evaluator, generators, seeded PRNG
src/algorithms  naive, localsearch, 5.1, 5.2, covering codes, 5.3, Schöning
src/analysis    exact worst-case counts, entropy, Markov chain DP
src/worker      comparison runner (Web Worker)
src/ui          learning mode, comparison mode, help, components
src/i18n        German and English strings
tests           Vitest tests
```

No runtime dependencies: plots and diagrams are plain SVG.

## Reference

Uwe Schöning, Jacobo Torán: _Das Erfüllbarkeitsproblem SAT. Algorithmen und Analysen._ Chapter 5, Lokale Suche.

## License

MIT
