# k-SAT

![Two pages of the k-SAT visualizer](docs/cover.png)

Watch how search algorithms solve logic puzzles (k-SAT), one step at a time.
I made it to learn chapter 5 of the book _Das Erfüllbarkeitsproblem SAT_ by
Uwe Schöning and Jacobo Torán.

| | |
| --- | --- |
| **What it is for** | Understand how a computer searches for a solution when trying everything takes too long |
| **Made with** | TypeScript, Vite, SVG, a web worker, no framework |
| **How it works** | Each algorithm writes down every step together with the state after it, so the page can jump to any step without starting again. The compare page runs all of them on bigger formulas in a web worker and draws the measured work next to the worst case from the book |
| **Hardest part** | The chance that the random walk finds a solution. It is calculated exactly as a Markov chain and not guessed from many runs |
| **Tests** | Local search has to agree with brute force on small formulas. On formulas without a solution, the counted checks have to be exactly the worst case from the theory. The covering codes have to reach every word, and the Markov chain has to match a simulation |
| **Status** | Finished, runs on your own computer. English and German |

## What it shows

| Page       | Idea                                                       |
| ---------- | ---------------------------------------------------------- |
| 2ⁿ naive   | Try every assignment                                       |
| 5.1 fixed  | Search around 0ⁿ and 1ⁿ                                    |
| 5.2 random | Search around many random starts                           |
| 5.3 code   | Search around the words of a covering code                 |
| 5.4 walk   | Schöning's random walk with restarts                       |
| Theory     | Why these ideas are faster                                 |
| Compare    | All algorithms on bigger formulas, measured and calculated |

Every step has a short explanation.

## Run it

You need [Node.js](https://nodejs.org) 22 or newer.

```sh
npm install
npm run dev     # opens http://localhost:5173
npm test
npm run lint
npm run build
```

On Windows you can also double-click `start.bat`.

## Where things are

- `src/core` formulas and assignments
- `src/algorithms` the algorithms
- `src/analysis` the exact numbers the measurements are compared with
- `src/worker` runs the comparison in the background
- `src/ui` the pages and drawings, `src/theme.css` is the look shared with my
  other projects
- `src/i18n` the texts
- `tests` check the algorithms against brute force and against the example in
  the book

## License

[MIT](LICENSE)
