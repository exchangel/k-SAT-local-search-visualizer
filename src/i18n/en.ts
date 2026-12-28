import type { de } from "./de";

/** english strings. must have exactly the keys of the german dictionary. */
export const en: Record<keyof typeof de, string> = {
  "app.title": "k-SAT Local Search",
  "app.skip": "Skip to content",
  "app.language": "Language",
  "mode.compare": "Compare",

  "tabs.aria": "Algorithms",
  "tab.sec.naive": "2ⁿ",
  "tab.sec.ls-fixed": "5.1",
  "tab.sec.ls-random": "5.2",
  "tab.sec.ls-code": "5.3",
  "tab.sec.schoening": "5.4",
  "tab.naive": "Naive",
  "tab.ls-fixed": "Fixed starts",
  "tab.ls-random": "Random starts",
  "tab.ls-code": "Covering code",
  "tab.schoening": "Schöning",
  "menu.naive": "naive",
  "menu.ls-fixed": "fixed",
  "menu.ls-random": "random",
  "menu.ls-code": "code",
  "menu.schoening": "walk",
  "menu.more": "more",
  "more.book": "The book",
  "more.book.text":
    "Uwe Schöning, Jacobo Torán: Das Erfüllbarkeitsproblem SAT. Algorithmen und Analysen. Chapter 5, Lokale Suche.",
  "algo.naive": "Naive search",
  "algo.ls-fixed": "5.1 localsearch from 0ⁿ and 1ⁿ",
  "algo.ls-random": "5.2 localsearch from random starts",
  "algo.ls-code": "5.3 localsearch from a covering code",
  "algo.schoening": "5.4 Schöning's random walk",
  "algo.theory": "Theory and calculations",
  "lead.naive":
    "Test all 2ⁿ assignments in turn. The yardstick for everything that follows.",
  "lead.ls-fixed":
    "Search the Hamming balls of radius n/2 around 0ⁿ and 1ⁿ, with at most k branches per falsified clause.",
  "lead.ls-random":
    "Many small balls of radius δn around random start assignments. Best at δ = 1/(k + 1).",
  "lead.ls-code":
    "The random starts of 5.2, replaced by the words of a covering code: deterministic.",
  "lead.schoening":
    "Random flips from falsified clauses, with restarts. O*((4/3)ⁿ) for 3-SAT.",

  "panel.instance": "Instance",
  "panel.formula": "Formula F (n = {n}, m = {m}, k = {k})",
  "panel.solutions": "Solutions",
  "panel.explain": "Explanation",
  "panel.now": "What is happening?",
  "panel.code": "Pseudocode",
  "panel.vars": "Variables",
  "panel.log": "Events",

  "inst.type": "Instance",
  "inst.type.tip": "Which formula F is examined. Same seed = same formula.",
  "inst.example": "Example from the book (n = 4)",
  "inst.planted": "Satisfiable (planted)",
  "inst.random": "Random k-CNF",
  "inst.unsat": "Unsatisfiable",
  "inst.manual": "Your own formula",
  "inst.example.note":
    "The nine clauses K₁ … K₉ from the book, with the solution α₀ = 0000.",
  "inst.planted.note":
    "You choose α₀; clauses that α₀ falsifies are redrawn. This biases the formula toward α₀, so planted formulas are easier than random ones.",
  "inst.random.note":
    "m random clauses, each with k distinct variables. May be satisfiable or unsatisfiable.",
  "inst.unsat.note":
    "All 2ᵏ sign patterns on x₁ … xₖ plus random clauses: unsatisfiable for every n. Shows the worst case.",
  "inst.manual.note":
    "DIMACS (p cnf n m, clauses ending in 0) or the short form -2 3 4; 2 -3 -4. At most 8 variables.",
  "inst.n.tip":
    "Number of variables. At most 8 here; the real hypercube is drawn up to n = 5.",
  "inst.k.tip": "Clause width: every clause has exactly k literals (k-CNF).",
  "inst.m": "Clauses m",
  "inst.m.tip":
    "Number of clauses. For 3-SAT, formulas are hardest around m/n ≈ 4.26.",
  "inst.seed": "Seed",
  "inst.seed.tip":
    "Seed of the random generator for the formula. Same seed = same formula.",
  "inst.reroll": "Roll a new formula",
  "inst.alpha0.tip":
    'The planted solution as a bit string of length n (e.g. 011010), or "random".',
  "inst.alpha0.placeholder": "e.g. 011010 or random",
  "inst.manual.label": "Formula",
  "inst.manual.tip":
    "Literals as numbers, ¬ as a minus sign. Separate clauses with ; or line breaks.",
  "inst.manual.apply": "Use this formula",
  "parse.empty": "No clauses found.",
  "parse.token": 'Unknown token "{detail}". Only integers are allowed.',
  "parse.emptyClause":
    "Empty clause found. Every clause needs at least one literal.",
  "parse.header": 'Invalid header "{detail}". Expected: p cnf n m',
  "parse.tooManyVars": "{detail} variables: at most 8 are allowed here.",

  "sol.none": "No solution: the formula is unsatisfiable.",
  "sol.count":
    "{c} of {total} assignments are solutions. Click one to make it α₀.",
  "sol.chip.tip": "Use as the target solution α₀; d and j are measured to it.",
  "sol.chip.planted": "For planted formulas α₀ is fixed.",
  "formula.allSat": "All {m} clauses are satisfied under α.",
  "formula.someFalse": "{f} of {m} clauses are false under α.",

  "param.choice": "Clause choice",
  "param.choice.tip":
    "Which falsified clause to branch on. Every option is correct.",
  "param.choice.first": "first",
  "param.choice.first.tip":
    "The falsified clause with the smallest index, as in the book example.",
  "param.choice.shortest": "shortest",
  "param.choice.shortest.tip":
    "The falsified clause with the fewest variables that may still be flipped.",
  "param.choice.random": "random",
  "param.choice.random.tip": "A random falsified clause (uses the seed).",
  "param.choice.walk.tip":
    "Which falsified clause is picked. The analysis holds for any choice.",
  "param.freeze": "Freeze",
  "param.freeze.tip":
    'p. 97 ("Einfrieren"): a variable already flipped on the current path is not flipped again below it.',
  "param.order": "Order",
  "param.order.tip": "In which order the 2ⁿ assignments are tested.",
  "param.order.lex": "lexicographic",
  "param.order.lex.tip": "0000, 0001, 0010, …",
  "param.order.gray": "Gray code",
  "param.order.gray.tip": "Consecutive assignments differ in exactly one bit.",
  "param.order.random": "random",
  "param.order.random.tip": "A random order (uses the seed).",
  "param.p": "Radius p",
  "param.p.tip":
    "Search radius around 0ⁿ and 1ⁿ. With ⌊n/2⌋ the two balls cover all of {0,1}ⁿ.",
  "param.delta.tip":
    "Radius as a fraction of n: p = ⌊δn⌋. Best is δ = 1/(k + 1).",
  "param.c.random.tip":
    "Safety constant: t = ⌈c · 2ⁿ/|Hₚ|⌉ starts, error at most e^(−c).",
  "param.c.walk.tip": "Safety constant: t = ⌈c · (2(1 − 1/k))ⁿ⌉ runs.",
  "param.t": "t",
  "param.t.tip": "Number of starts or runs. Leave empty to derive it from c.",
  "param.auto": "auto",
  "param.algoSeed": "Seed",
  "param.algoSeed.tip":
    "Seed of the random generator for the algorithm. Same seed = same run.",
  "param.reroll": "Roll a new run",
  "param.code.preset": "Code (n₀, R)",
  "param.code.preset.tip":
    "Block length n₀ and radius R of the small code. All presets have R/n₀ = 1/4.",
  "param.custom": "custom",
  "param.n0.tip": "Block length of the small code (2 to 12).",
  "param.R.tip": "Covering radius of the small code.",
  "param.L": "Steps per run",
  "param.L.tip":
    "L = n as in the book, or L = 3n as in Schöning's original paper.",
  "param.L.book": "as in the book",
  "param.L.paper": "as in Schöning's original paper",
  "param.startD": "Start at distance d",
  "param.startD.tip":
    "Every run starts at exactly distance d from α₀ (event E₁ in the book).",
  "param.d.tip": "Start distance from α₀.",
  "param.showBalls": "Show balls",
  "param.showBalls.tip": "Shows or hides the Hamming ball view.",
  "param.naive.derived": "At most {total} evaluations.",
  "param.fixed.derived":
    "Radius p = {p}: at most {max} evaluations (2 · Σ kⁱ for i = 0 … p). {cover}",
  "param.fixed.cover": "The two balls cover {0,1}ⁿ, so the search is complete.",
  "param.fixed.nocover":
    "Since p < ⌊n/2⌋, the balls do not cover {0,1}ⁿ; solutions can be missed.",
  "param.random.derived":
    "p = {p}, |Hₚ| = {size}, t = {t} starts, error bound e^(−c) = {err}.",
  "param.code.derived":
    "|C| = {size} code words, radius p = {p}, at most {max} evaluations.",
  "param.walk.derived":
    "t = {t} runs of L = {L} steps each; base 2(1 − 1/k) = {base}.",

  "strip.aria": "Current assignment",
  "strip.alpha.tip":
    "α: the current assignment. Dark tile = 1, light tile = 0.",
  "strip.alpha0.tip":
    "α₀: the target solution. Red border = α differs from α₀ here.",
  "strip.d.tip":
    "Hamming distance from α to α₀: the number of differing bits. It follows from α and is never set directly.",
  "strip.dstar.tip":
    "Distance to the nearest solution (all solutions are enumerated in advance).",
  "strip.j.tip":
    "State of the Markov chain: a pessimistic copy of the distance, always j ≥ d.",
  "strip.f.tip": "How many clauses are false under α.",
  "strip.sat": "satisfied",
  "strip.falseCount": "{f} false",
  "strip.clause":
    "Selected clause K{c} = {clause}; its variables are marked in yellow above.",
  "strip.target": "α₀ = {a0} is the solution that d is measured to.",
  "strip.noTarget":
    "The formula is unsatisfiable: there is no α₀, so d and d* are undefined.",

  "tree.title": "Recursion tree of localsearch",
  "tree.empty": "The tree appears with the first call of localsearch.",
  "tree.aria": "Recursion tree",
  "tree.meta":
    "{visited} calls so far. A full tree with branching factor k = {k} and depth p = {p} has {max}.",
  "tree.collapsed": "More than {max} leaves: finished subtrees are collapsed.",
  "tree.lg.current": "current call",
  "tree.lg.path": "path (call stack)",
  "tree.lg.dead": "failed",
  "tree.lg.win": "solution",
  "tree.lg.back": "back-flip",

  "balls.title": "Hamming balls",
  "balls.view": "View",
  "balls.view.tip":
    "Real: the hypercube {0,1}ⁿ, every node one assignment. Symbolic: the book's picture.",
  "balls.real": "real",
  "balls.symbolic": "symbolic",
  "balls.symbolicOnly": "Symbolic only for n > 5.",
  "balls.cube.aria": "Hypercube with n = {n}",
  "balls.sym.aria": "Symbolic picture of the balls",
  "balls.sym.note":
    "Areas proportional to ball size, positions only illustrative",
  "balls.size.tip": "Size of one ball: all assignments at distance 0, 1, …, p.",
  "balls.overlap": "Overlap",
  "balls.overlap.tip": "Assignments that lie in both balls.",
  "balls.union": "Union",
  "balls.coverage": "Coverage",
  "balls.coverage.tip":
    "Assignments in at least one of the balls used so far, counted exactly.",
  "balls.expected": "expected",
  "balls.expected.tip":
    "Expected coverage after i random starts: 1 − (1 − |Hₚ|/2ⁿ)^i.",
  "balls.starts": "Starts",
  "balls.words": "Code words",
  "balls.lg.a": "ball around 0ⁿ",
  "balls.lg.b": "ball around 1ⁿ",
  "balls.lg.covered": "covered (darker = more often)",
  "balls.lg.alpha": "current α",
  "balls.lg.sol": "solution",

  "naive.title": "All 2ⁿ assignments",
  "naive.meta": "{tested} of {total} tested; {sols} of all are solutions.",
  "naive.lg.current": "being tested",
  "naive.lg.tested": "already tested",
  "naive.lg.open": "not yet tested",
  "naive.lg.sol": "solution",

  "walk.title": "Random walk",
  "walk.empty": "The walk appears with the first step.",
  "walk.aria": "Bit raster and distance curve of the walk",
  "walk.meta": "Top: α after every step. Bottom: the distance to α₀ = {a0}.",
  "walk.metaNoTarget":
    "Unsatisfiable formula: there is no α₀ and therefore no distance curve.",
  "walk.axis": "Steps",
  "walk.axisWindow": "Steps {from} to {to}",
  "walk.lg.one": "bit = 1",
  "walk.lg.wrong": "differs from α₀",
  "walk.lg.flip": "flipped next",
  "walk.lg.d": "d(α, α₀)",
  "walk.lg.j": "chain state j",
  "walk.lg.restart": "restart",

  "markov.title": "Markov chain",
  "markov.noTarget":
    "Without a solution α₀ there is no distance and so no chain.",
  "markov.aria": "Markov chain with k = {k}",
  "markov.meta":
    "From state j the chain moves left (closer to α₀) with probability 1/{k} and right with {km1}/{k}.",
  "markov.lg.j": "state j",
  "markov.lg.d": "real distance d",
  "markov.curve": "Restart curve of the current run (start at j = {d0})",
  "markov.curve.meta":
    "Probability of reaching state 0 for the first time after exactly s flips. Sum over the L = {L} steps of a run: q = {q}.",
  "markov.curve.x": "Flips s",
  "markov.curve.y": "Probability",
  "markov.curve.tip": "s = {s}: {p}",

  "code.title": "Covering code",
  "code.meta":
    "Block code ({n0}, {R}), built greedily and concatenated block by block.",
  "code.block": "Block",
  "code.len": "Length",
  "code.bound": "Hamming bound",
  "code.hammingTotal": "Hamming bound for {0,1}ⁿ",
  "code.cost": "Cost (unsatisfiable)",
  "code.cost.tip":
    "|C| · Σ kⁱ evaluations in the worst case, with the base as its n-th root.",
  "code.check": "Coverage",
  "code.check.ok": "✓ every assignment is within distance {p} of a code word",
  "code.check.bad": "✗ {u} assignments are not covered",
  "code.words": "Code words ({used} of {total} used)",

  "var.alpha": "Current assignment.",
  "var.alpha0": "Target solution that d is measured to.",
  "var.d": "Hamming distance between α and α₀.",
  "var.dstar": "Distance to the nearest solution.",
  "var.p": "Remaining radius of the current localsearch call.",
  "var.depth": "Recursion depth = flips since the start.",
  "var.start": "Which start is being searched.",
  "var.run": "Which run is in progress.",
  "var.step": "Steps in total, over all runs.",
  "var.j": "State of the Markov chain, always ≥ d.",
  "var.evals": "Evaluations so far: the cost measure.",
  "var.flips": "Flips so far.",
  "var.depth.label": "Depth",
  "var.start.label": "Start",
  "var.run.label": "Run",
  "var.step.label": "Step",
  "var.evals.label": "Evaluations",
  "var.flips.label": "Flips",

  "tr.aria": "Playback",
  "tr.reset": "To the start (Home)",
  "tr.back": "One event back (←)",
  "tr.forward": "One event forward (→)",
  "tr.end": "To the end (End)",
  "tr.play": "Play",
  "tr.pause": "Pause",
  "tr.scrub": "Choose event",
  "tr.speed": "Speed",
  "tr.perSec": "{n}/s",
  "tr.counter": "{i} / {total}",
  "tr.keys": "← → step, Space play",

  "nar.empty": "No events yet. Change the parameters or the instance.",
  "nar.step": "Event {i} of {total}",
  "nar.why": "Why?",
  "nar.start":
    "Start {i} of {t}: localsearch begins at α = {alpha} with radius p = {p}.",
  "nar.start.why.fixed":
    "Every assignment is within distance ⌊n/2⌋ of 0ⁿ or of 1ⁿ. With p = ⌊n/2⌋ the two balls therefore cover all of {0,1}ⁿ: if a solution exists, it lies in one of them.",
  "nar.start.why.random":
    "A random ball of radius p contains a fixed solution α₀ with probability |Hₚ|/2ⁿ. After t = ⌈c · 2ⁿ/|Hₚ|⌉ independent starts the error probability is at most e^(−c).",
  "nar.start.why.code":
    "The balls around the code words cover all of {0,1}ⁿ. If a solution exists, localsearch finds it from some code word, without any randomness.",
  "nar.restart": "Run {i} of {t}: new random start assignment α = {alpha}.",
  "nar.restart.d": "Distance to α₀: d = {d}; the Markov chain starts at j = d.",
  "nar.restart.why":
    "Runs are independent. Each succeeds with probability q ≈ (k/(2(k − 1)))ⁿ, here with k = {k}. After t runs the error is at most (1 − q)^t.",
  "nar.call":
    "Call localsearch(α = {alpha}, p = {p}) at recursion depth {depth}.",
  "nar.call.why":
    "The question is: is there a solution within distance {p} of {alpha}?",
  "nar.call.whyBack":
    'This call came from a back-flip (dashed edge). With "Freeze" this branch would not exist.',
  "nar.eval.sat": "α = {alpha} satisfies all {m} clauses: solution found.",
  "nar.eval.unsat":
    "α = {alpha} does not satisfy F: {f} of {m} clauses are false.",
  "nar.eval.naive":
    "Test assignment {i} of {total}: α = {alpha}. {f} of {m} clauses are false.",
  "nar.eval.naive.why":
    "Naive search makes no use of the false clauses. It simply moves on to the next assignment.",
  "nar.pick.ls": "Selected: the falsified clause K{c} = {clause}.",
  "nar.pick.frozen": "Frozen and therefore skipped: {vars}.",
  "nar.pick.ls.why":
    "Every solution makes K{c} true, α makes it false. So every solution differs from α in at least one of the variables {vars}. Flipping only these {k} variables is enough: {k} branches instead of n.",
  "nar.pick.walk":
    "Selected: the falsified clause K{c} = {clause}. Now one of its {k} literals is flipped at random.",
  "nar.pick.walk.why":
    "α₀ makes K{c} true. So at least one of its {k} variables has the wrong value in α, and the random flip hits it with probability at least 1/{k}.",
  "nar.pick.walk.whyNoTarget":
    'This formula is unsatisfiable; there is no α₀. The walk cannot succeed, and after t runs the algorithm correctly answers "unsatisfiable".',
  "nar.flip": "Flip {x}: {from} → {to}.",
  "nar.flip.d": "Distance to α₀: {d1} → {d2}.",
  "nar.flip.j": "Chain: j = {j1} → {j2}.",
  "nar.flip.good":
    "Hit: {x} is the first variable of K in which α differs from α₀. This happens with probability 1/{k}; the Markov chain moves one step down.",
  "nar.flip.bad":
    "No hit: the chain pessimistically moves one step up. The real distance d may still drop; d ≤ j always holds.",
  "nar.flip.back":
    'Back-flip: {x} was already flipped on this path, and this flip undoes it. With "Freeze" (p. 97) the branch is skipped without losing any solution.',
  "nar.return.true":
    "Return true: the solution is passed up through every recursion level.",
  "nar.return.radius":
    "p = 0: the radius is used up and α is not a solution. Return false.",
  "nar.return.radius.why":
    "This search may not move further than p from its start. Now it backtracks and tries the next branch.",
  "nar.return.frozen":
    "All variables of the clause are frozen, so no flip is allowed. Return false.",
  "nar.return.children":
    "All branches failed: localsearch({alpha}, {p}) returns false.",
  "nar.return.children.why":
    "This proves that the ball of radius p around this assignment contains no solution.",
  "nar.success":
    "Satisfiable: α = {alpha} is a solution. So far {evals} evaluations and {flips} flips.",
  "nar.success.other":
    "The solution found is not α₀ = {a0} but another one. Local search finds any solution.",
  "nar.fail":
    'All attempts failed: output "unsatisfiable" after {evals} evaluations.',
  "nar.fail.correct": "Correct: the formula really has no solution.",
  "nar.fail.unlucky":
    "But the formula is satisfiable. Chance was unkind: a randomized algorithm errs with small probability. Increase c or roll a new run.",
  "nar.fail.radius":
    "But the formula is satisfiable: no solution lies within the searched radius. With p = ⌊n/2⌋ or a covering code this cannot happen.",
  "nar.fail.cut":
    "Stopped: there are too many events to show. Reduce c, t or n.",

  "log.start": "Start {i}: α = {alpha}, p = {p}",
  "log.restart": "Run {i}: α = {alpha}",
  "log.evalSat": "{alpha} satisfies F ✓",
  "log.evalUnsat": "{alpha}: {f} false",
  "log.flip": "flip",
  "log.success": "Solution {alpha}",
  "log.fail": 'Output "unsatisfiable"',
  "log.cut": "stopped",

  "th.lead":
    "The calculations behind the running times: why clause flips help, how large balls are, and when restarts pay off.",
  "th.flip.title": "Blind flip and clause flip",
  "th.flip.intro":
    "We start at distance d from α₀. A blind flip picks any variable, a clause flip picks a variable from a falsified clause. How often does d decrease?",
  "th.flip.n.tip": "Number of variables of the simulated formula.",
  "th.flip.d.tip": "Start distance from α₀.",
  "th.flip.again": "Simulate again",
  "th.flip.blind": "Blind flip",
  "th.flip.clause": "Clause flip",
  "th.flip.meta":
    "{trials} trials on a planted formula with m = {m} clauses; {used} of them had a falsified clause.",
  "th.flip.takeaway":
    "Blindly, d drops only with probability d/n, which shrinks the closer you get to α₀. From a falsified clause it is always at least 1/{k}, however large d and n = {n} are. Every algorithm in this chapter builds on this.",
  "th.delta.title": "δ curves",
  "th.delta.intro":
    "How ball size and search cost depend on the radius δn, and why 5.2 is fastest at δ = 1/(k + 1).",
  "th.delta.y": "Base (running time = baseⁿ)",
  "th.delta.takeaway":
    "For k = {k} the minimum of 2^(1−h(δ)) · k^δ lies at δ = {d} with value {b} = 2k/(k + 1). Larger balls cost more search, smaller balls need more starts.",
  "th.restart.title": "Restart curve",
  "th.restart.intro":
    "Exact probability (Markov DP, p. 106) that the chain reaches state 0 for the first time after exactly s steps.",
  "th.restart.start": "Start",
  "th.restart.binomial": "random",
  "th.restart.binomial.tip":
    "Random start assignment: the distance is Binomial(n, 1/2).",
  "th.restart.point": "fixed distance",
  "th.restart.point.tip": "Start at exactly distance d.",
  "th.restart.meta":
    "q = P(success in one run with L = {L}) = {q}. Up to step {steps}: {qAll}.",
  "th.restart.takeaway.bin":
    "q divided by ({b})ⁿ gives {ratio}: up to a constant factor, q equals (k/(2(k − 1)))ⁿ. Almost all of the mass arrives in the first steps; later steps add little. So restart rather than walk on.",
  "th.restart.takeaway.point":
    "From distance d the chain needs at least d steps. After that the curve drops fast: whoever does not arrive soon drifts away with probability (k − 1)/k per step.",
  "th.k.title": "k table",
  "th.k.intro":
    "Running time aⁿ = 2^(bn) for k-SAT: 5.2 with the best δ, and 5.4 Schöning.",
  "th.k.takeaway":
    "Schöning is faster than 5.2 for every k. Both approach the base 2 of naive search as k grows.",

  "cmp.lead":
    "Every algorithm on the same formula: measured evaluations next to the exact worst-case numbers.",
  "cmp.controls": "Settings",
  "cmp.instance": "Instances",
  "cmp.instanceType": "Type",
  "cmp.instanceType.tip":
    "Unsatisfiable shows the worst case, satisfiable the typical case.",
  "cmp.unsat.tip": "Every algorithm runs through its whole search.",
  "cmp.planted": "satisfiable",
  "cmp.planted.tip": "Planted solution, several formulas per n.",
  "cmp.nMin": "n from",
  "cmp.nMax": "to",
  "cmp.nStep": "step",
  "cmp.ratio": "m/n",
  "cmp.ratio.tip":
    "Clauses per variable. The default is the satisfiability threshold for the chosen k.",
  "cmp.reps": "Repetitions",
  "cmp.reps.tip":
    "This many different formulas per n; the median and quartiles are shown.",
  "cmp.unsat.once":
    "Unsatisfiable formulas need one run per n: the counts are deterministic or fixed by t.",
  "cmp.algos": "Algorithms",
  "cmp.c.tip": "Safety constant for 5.2 and 5.4.",
  "cmp.delta.note":
    "5.2 uses δ = 1/(k + 1) = {d}. The number on the right is the largest n for each algorithm.",
  "cmp.maxN.aria": "Largest n for {algo}",
  "cmp.maxN.tip":
    "Larger n are skipped for this algorithm. Defaults: under about 10 s per run on unsatisfiable formulas.",
  "cmp.run.title": "Run",
  "cmp.budget": "Budget (evaluations per run)",
  "cmp.budget.tip": "Runs that need more are stopped and marked.",
  "cmp.theory": "Show theory curves",
  "cmp.theory.tip":
    "Dashed: the exact evaluation counts on unsatisfiable formulas.",
  "cmp.run": "Start comparison",
  "cmp.stop": "Stop",
  "cmp.starting": "Starting …",
  "cmp.stopped": "Stopped. The results so far are kept.",
  "cmp.done": "Done.",
  "cmp.error": "Error: {msg}",
  "cmp.progress": "{algo}, n = {n} ({done} of {total})",
  "cmp.plot.title": "Evaluations by n",
  "cmp.plot.y": "Evaluations (log scale)",
  "cmp.plot.legendTheory": "theory (worst case)",
  "cmp.plot.legendAborted": "stopped (drawn at the budget)",
  "cmp.plot.legendBand": "middle 50 % of repetitions",
  "cmp.empty":
    "No measurements yet. Press start; the theory curves are already shown.",
  "cmp.aborted": "stopped",
  "cmp.theoryShort": "theory",
  "cmp.deterministic": "0 (deterministic)",
  "cmp.correctUnsat": "correct: unsatisfiable",
  "cmp.table.title": "Table",
  "cmp.table.empty": "No measurements yet.",
  "cmp.table.noteSat":
    "Median over the repetitions. Result = how often a solution was found; the error bound applies per formula.",
  "cmp.table.noteUnsat": "✓ = the measured count matches the formula exactly.",
  "cmp.th.n": "n",
  "cmp.th.algo": "Algorithm",
  "cmp.th.evals": "Evaluations",
  "cmp.th.theory": "Theory",
  "cmp.th.flips": "Flips",
  "cmp.th.success": "Result",
  "cmp.th.error": "Error bound",
  "cmp.th.t": "t",
  "cmp.notes.title": "How to read this",
  "cmp.notes.body": `- **O* ignores polynomial factors and constants**, so it says nothing about any single n. At n = 10 naive search beats 5.2 and 5.4; the ordering of the theory only appears from about n = 30.
- **Unsatisfiable formulas show the worst case.** Satisfiable (planted) formulas are usually much easier, and the results depend on the seed.
- **Error bound of 5.4:** (1 − q)^t, where q is the exact success probability of one run in the Markov model. q ≈ 0.6 · (3/4)ⁿ with L = n and q ≈ (3/4)ⁿ with L = 3n. With t = 20 · (4/3)ⁿ this gives about 10⁻⁶ to 10⁻⁵ (L = n) or 10⁻⁹ (L = 3n), not e⁻²⁰.`,
  "cmp.notes.code":
    "**5.3 is a real run with small greedy codes.** Their effective base k^(R/n₀) · |C₀|^(1/n₀) is {bases}, which is worse than √k for 5.1 (1.732 for k = 3). The (1.5 + ε)ⁿ bound needs block lengths far beyond what can be computed.",

  "help.kicker": "How to use",
  "help.close": "Close",
  "help.open": "How to use",
  "help.open.tip":
    "What the algorithm does, every control, every visual element, and a first experiment.",
  "help.loadExperiment": "Load experiment",
  "help.start.title": "Getting started",
  "help.start.button": "Getting started",
  "help.h.what": "What does the algorithm do?",
  "help.h.controls": "Controls",
  "help.h.visuals": "What you see",
  "help.h.experiment": "First experiment",
  "help.h.result": "What this shows (book)",
  "help.h.idea": "What this is about",
  "help.h.layout": "Screen layout",
  "help.h.keys": "Keyboard and hints",
  "help.h.path": "Suggested path",
  "help.h.caveats": "Read with care",

  "help.start.idea": `This app makes the local search algorithms from Chapter 5 of Schöning & Torán, _Das Erfüllbarkeitsproblem SAT_, visible.

The pages **2ⁿ to 5.4** run one algorithm each on a small formula (n ≤ 8). You can step forward and backward through every event and read what happens and why it is correct.

**Compare** runs all algorithms on larger formulas and puts the measured counts next to the theoretical bounds.`,
  "help.start.layout": `- **Instance and formula:** the instance (which formula F) and its clauses. Green edge = satisfied under α, red = false, yellow = the clause selected right now. True literals are bold and green.
- **Algorithm:** the algorithm's parameters, then the current assignment α as bit tiles with α₀, the target solution, below it. Next to them: d(α, α₀), d*(α) and how many clauses are false. The algorithm's views follow below.
- **What is happening?** explains the current step in words. Next to it are the pseudocode with the current line marked, all variables, and the event log. Click an event to jump to it.
- **Player at the bottom:** back, play, forward, a slider and the speed.`,
  "help.start.keys": `- \`→\` and \`←\`: one event forward or back
- \`Space\`: play or pause
- \`Home\` and \`End\`: to the start or the end
- Hover over a control or a number: a short tooltip says what it is.
- **How to use** (the question mark on a phone) opens the full help for that algorithm, with a button that loads a matching experiment.`,
  "help.start.path": `- **5.1 Fixed starts:** step through the recursion tree with \`→\` and read along. This is the core idea: a falsified clause leaves only k possibilities.
- **Theory** (under more): the δ curves show why small balls with many starts win.
- **5.2 and 5.3:** the same search, but from many small balls, once at random and once from a code.
- **5.4 Schöning:** the random walk and its Markov chain.
- **Compare** (under more): all algorithms on large formulas, measured against the theory.`,

  "help.naive.what":
    "Naive search tries all 2ⁿ assignments until one satisfies F. Every tested assignment costs one **evaluation**. It is the yardstick for all algorithms of Chapter 5: running time O*(2ⁿ).",
  "help.naive.controls": `- **Order:** _lexicographic_ (0000, 0001, 0010, …), _Gray code_ (consecutive assignments differ in exactly one bit, so exactly one flip per step; the comparison uses this) or _random_ (a random order).
- **Seed:** only for the random order. Same seed = same order.`,
  "help.naive.visuals": `- **Grid:** all 2ⁿ assignments, row by row in lexicographic order. Purple = being tested, grey = already tested, white = not yet tested. The small number is the test order.
- **Green border:** a solution. Solutions are known in advance because the app enumerates all assignments for small n.
- **Bit tiles:** α. With Gray code exactly one tile flips per step.`,
  "help.naive.experiment":
    "Load the experiment (book example, Gray code) and press `→` a few times. In the grid the search jumps around, but in the bit tiles only one bit flips each time. Then switch to **lexicographic** and compare the flips in the Variables panel.",
  "help.naive.result":
    "In the worst case (an unsatisfiable formula) naive search needs exactly 2ⁿ evaluations. The algorithms of Chapter 5 push the base 2 down: 5.1 to √k (1.732 for k = 3), 5.2 to 2k/(k + 1) (1.5) and Schöning to 2(1 − 1/k) (4/3).",

  "help.fixed.what": `At the core is the recursive procedure \`localsearch(F, α, p)\`. It decides whether there is a solution within Hamming distance p of α.

If α is not a solution, it picks a clause K that is false under α. Every solution makes K true, so it differs from α in one of the at most k variables of K. It is therefore enough to flip each of these variables in turn and continue with radius p − 1: at most k branches instead of n.

Algorithm 5.1 calls localsearch from 0ⁿ and from 1ⁿ, each with radius n/2 (book, Section 5.1).`,
  "help.fixed.controls": `- **Radius p:** how far from the start the search goes. Default ⌊n/2⌋: then the two balls cover all of {0,1}ⁿ and the search is complete. Smaller p is faster but can miss solutions.
- **Clause choice:** which falsified clause to branch on. _First_ (smallest index, as in the book example), _shortest_ (fewest variables that may still be flipped, useful with Freeze) or _random_. All three are correct.
- **Freeze** (p. 97): a variable already flipped on the current path is not flipped again below it. This saves the back-flips without losing solutions.
- **Show balls:** shows or hides the Hamming ball view.`,
  "help.fixed.visuals": `- **Recursion tree:** every node is a call \`localsearch(α, p)\`, every edge a flip (x₂ means "flip x₂"). Solid purple = current call, light purple = calls on the path to it (the call stack), faded with ✗ = failed, green with ✓ = solution found. Dashed yellow edges with ↩ are **back-flips**: the variable was already flipped on this path. The remaining radius of each level is on the left. With more than 243 leaves, finished subtrees collapse into triangles marked "+count".
- **Hamming balls:** for n ≤ 5 the real hypercube, ordered by the number of ones (0ⁿ at the bottom, 1ⁿ at the top); edges join assignments at distance 1. Blue = ball around 0ⁿ, orange = ball around 1ⁿ, half and half = in both. The black ring is α, the green diamond a solution. For larger n the symbolic view shows the book's picture. Circle areas are proportional to ball size, and the numbers next to it are exact.
- **Bit tiles:** variables underlined in yellow belong to the selected clause; the purple outline marks the bit flipped last.`,
  "help.fixed.experiment":
    "Load the experiment: n = 6 with the planted solution α₀ = 011010, at distance 3 from both 0ⁿ and 1ⁿ. With **p = 1**, press `→` until the first return false at p = 0 (backtracking) and watch the tree fade the failed branches. Then set **p = 3**: now α₀ lies in the ball around 0ⁿ. Finally turn on **Freeze** and compare the number of calls.",
  "help.fixed.result":
    "A call with radius p makes at most Σ kⁱ (i = 0 … p) = O(kᵖ) calls: a tree of depth p with branching factor k. With p = n/2 and two starts this gives O*(kⁿᐟ²) = O*(√kⁿ), which is 1.732ⁿ for 3-SAT and already better than 2ⁿ. On an unsatisfiable formula the app measures exactly 2 · Σ kⁱ (i = 0 … ⌊n/2⌋) evaluations.",

  "help.random.what": `Instead of two large balls of radius n/2, 5.2 uses many small balls of radius p = δn around random start assignments.

A single ball contains a fixed solution α₀ only with probability |Hₚ|/2ⁿ ≈ 2^((h(δ) − 1)n). In exchange, localsearch inside it costs only kᵖ = k^(δn). With t = ⌈c · 2ⁿ/|Hₚ|⌉ independent starts the error probability is at most e^(−c) (book, Section 5.2).`,
  "help.random.controls": `- **δ:** radius as a fraction of n, p = ⌊δn⌋. Best is δ = 1/(k + 1), so 0.25 for 3-SAT.
- **c:** safety constant. Larger c means more starts t and a smaller error e^(−c).
- **t:** empty = derived from c. A number of your own overrides it, for example to watch just three starts.
- **Clause choice** and **Freeze** as in 5.1.
- **Seed:** determines the random start assignments; the die rolls a new run.`,
  "help.random.visuals": `- **Hamming balls:** every start used so far adds a ball (black square = center). The stronger a node's color, the more balls contain it. Nodes of the current ball have a dashed outline. On the right: the exact coverage so far and, for comparison, the expected coverage 1 − (1 − |Hₚ|/2ⁿ)^i after i starts.
- **Recursion tree:** the localsearch tree of the current start, with the same colors as in 5.1.`,
  "help.random.experiment":
    "Load the experiment (n = 8, δ = 0.25 so p = 2, and c = 1). Play it and watch the coverage: it grows quickly but never evenly, because random balls overlap. Then drag c to 3 and compare t and the error bound in the line under the controls.",
  "help.random.result":
    "In total 5.2 costs about t · kᵖ = 2^((1 − h(δ))n) · k^(δn). Minimized over δ this gives the base 2k/(k + 1), so 1.5ⁿ for 3-SAT, with error probability e^(−c). The Theory tab plots this curve over δ.",

  "help.code.what": `5.3 makes 5.2 deterministic. Instead of random starts it uses the words of a **covering code** C: a set of assignments whose balls of radius p cover all of {0,1}ⁿ. Then localsearch from one of the code words is certain to find any solution.

Good codes for large n are built by concatenating a small code of length n₀ block by block (book, Section 5.3).`,
  "help.code.controls": `- **Code (n₀, R):** block length and radius of the small code. (4, 1), (8, 2) and (12, 3) all have δ = R/n₀ = 1/4.
- **n₀, R:** free choice (n₀ ≤ 12). The code is built greedily: it always adds the word whose ball contains the most words not yet covered.
- If n is not a multiple of n₀, the last block of length n mod n₀ gets its own code with radius ⌊R · (n mod n₀)/n₀⌋.
- **Clause choice** and **Freeze** as in 5.1.`,
  "help.code.visuals": `- **Code table:** every block with its length, radius, code size |C₀| and Hamming bound, the minimum size of any such code. Next to it: |C| as the product of the block sizes, the total radius p, the worst-case cost, and the check that every assignment really is covered.
- **Code words:** purple = current start, grey = already searched.
- **Balls** and **tree** as in 5.2, but the centers are now fixed. Code words not used yet appear as grey squares or dashed circles.`,
  "help.code.experiment":
    "Load the experiment: an unsatisfiable formula with n = 8 and the code (4, 1). It has 4 · 4 = 16 words and radius p = 1 + 1 = 2. Play to the end: the evaluation count is exactly 16 · (1 + 3 + 9) = 208. Then switch to (8, 2) and compare code size and cost.",
  "help.code.result":
    "With codes close to the Hamming bound, 5.3 deterministically gets almost the base of 5.2: (1.5 + ε)ⁿ for 3-SAT. The small greedy codes here are too weak for that; their effective base k^(R/n₀) · |C₀|^(1/n₀) is 1.86 or 1.76. Reaching (1.5 + ε)ⁿ would take block lengths that can no longer be computed.",

  "help.walk.what": `Schöning's algorithm is a random walk. Start at a random assignment α. While α is not a solution, pick a false clause K and flip a **random** variable of K. After L steps, start over (restart), for t runs in total.

Because every solution α₀ satisfies K, the flip hits a variable in which α is wrong with probability at least 1/k. Then the distance to α₀ drops by 1 (book, Section 5.4).`,
  "help.walk.controls": `- **Steps per run L:** n as in the book or 3n as in Schöning's original paper. With 3n a single run is more likely to succeed.
- **c:** safety constant, t = ⌈c · (2(1 − 1/k))ⁿ⌉ runs.
- **t:** empty = derived from c, otherwise a fixed number of runs.
- **Clause choice:** _first_ or _random_ falsified clause. The analysis holds for any choice, since only the random literal matters.
- **Start at distance d:** every run starts at exactly distance d from α₀ (event E₁ in the book). This lets you watch the Markov chain directly.
- **Seed:** determines start assignments and flips.`,
  "help.walk.visuals": `- **Random walk:** at the top, α after every step as a bit raster (columns = steps, rows = variables, dark = 1). Cells with a red outline differ from α₀; the cell outlined in purple is flipped next. Dotted lines mark restarts. Below: the real distance d(α, α₀) (solid) and the Markov chain state j (dashed).
- **Markov chain:** states 0 … n + L. From j the chain goes to j − 1 with probability 1/k and to j + 1 with (k − 1)/k. The purple circle is j, the green triangle the real distance d. d ≤ j always holds: the chain is a pessimistic copy of the walk.
- **Restart curve:** for the current run, the exact probability of reaching state 0 for the first time after exactly s flips; the current step is purple. Its sum q is the success probability of the run in this model.`,
  "help.walk.experiment":
    'Load the experiment: n = 8, and every run starts at distance d = 2 from α₀. Step through the flips with `→` and read whether a flip was a **hit** (j drops) or not. Notice that d often drops faster than j. Then turn off "Start at distance d" to see random starts.',
  "help.walk.result":
    "The chain reaches 0 from state j with probability about (1/(k − 1))ʲ. Averaged over the random start this gives q ≈ (k/(2(k − 1)))ⁿ per run, (3/4)ⁿ for 3-SAT. With t = c · (2(1 − 1/k))ⁿ runs the running time is O*((4/3)ⁿ) for 3-SAT, the best in this chapter.",

  "help.theory.what":
    "Four tools for the chapter's calculations. Every curve is computed exactly, and the flip simulation is real.",
  "help.theory.visuals": `- **Blind flip and clause flip:** why local search uses falsified clauses. A blind flip reduces the distance d only with probability d/n, a flip from a falsified clause with at least 1/k. The bars are simulated frequencies, the black marks the exact values.
- **δ curves:** 2^h(δ) is the base of the ball size, k^δ that of the cost of localsearch. 2^(1 − h(δ)) · k^δ is the base of 5.2; its minimum lies at δ = 1/(k + 1).
- **Restart curve** (p. 106): the exact probability that the Markov chain first reaches 0 after exactly s steps. Steps within one run of length L are purple.
- **k table:** base a (running time aⁿ) and exponent b = log₂ a (running time 2^(bn)) for 5.2 and 5.4.`,
  "help.theory.experiment":
    'In the restart curve choose "random", n = 20 and L = n, and read off q. Switch to L = 3n: q grows only by a factor of about 1.6. Walking longer hardly pays; restarting does.',

  "help.compare.what":
    "The comparison gives every algorithm **the same formula** and counts real evaluations: for naive search one tested assignment, for localsearch one call, for Schöning one step of the walk. The dashed lines are the exact worst-case numbers from theory. The work runs in a Web Worker, so the page stays responsive.",
  "help.compare.controls": `- **Type:** _unsatisfiable_ shows the worst case. Every algorithm runs through its whole search, and the measured counts must match the formulas exactly (✓ in the table). _Satisfiable_ shows typical runs with a planted solution, which usually finish much earlier.
- **k, n from/to/step, m/n:** the formula size. m/n is the clause density; the default is the satisfiability threshold (4.26 for k = 3).
- **Repetitions:** satisfiable formulas only. This many different formulas are generated per n; the median and the middle 50 % are shown.
- **c, L, code:** parameters of 5.2/5.4, 5.4 and 5.3. δ is fixed at 1/(k + 1).
- **n ≤ …** per algorithm: larger n are skipped.
- **Budget:** the maximum number of evaluations per run. Runs that need more are stopped and marked.
- **Stop** ends the run immediately; the results so far are kept.`,
  "help.compare.visuals": `- **Plot:** evaluations by n on a logarithmic y axis. A straight line means exponential growth, and its slope is the base. Solid = measured (median), band = middle 50 % of the repetitions, dashed = theory, hollow circle = stopped (drawn at the budget). Hover over the plot to see the numbers.
- **Table:** measured evaluations and flips, the theory (✓ = matched exactly), the result and the error bound.`,
  "help.compare.experiment":
    "Start with the defaults (unsatisfiable, k = 3, n = 10 … 24). Check that every row of the table has a ✓. Then look for crossings in the plot: at n = 10 naive search is faster than 5.2 and 5.4. Afterwards switch to satisfiable with 9 repetitions.",
  "help.compare.caveats": `- O* ignores polynomial factors and constants and says nothing about a single n. The ordering of the theory only appears from about n = 30.
- Unsatisfiable formulas show the worst case. Satisfiable formulas are usually much easier, and the results depend on the seed.
- Wall-clock time is deliberately not measured: it depends on the computer, the number of evaluations does not.`,
};
