# k-SAT

![Two pages of the k-SAT visualizer](docs/cover.png)

Watch how search algorithms solve logic puzzles (k-SAT), one step at a time.
I made it to learn chapter 5 of the book _Das Erfüllbarkeitsproblem SAT_ by
Uwe Schöning and Jacobo Torán.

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

Every step has a short explanation, and you can go back and forth. The texts
are in German and English.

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
