/** german strings (default). terms follow schöning & Torán. */
export const de = {
  "app.title": "k-SAT Lokale Suche",
  "app.skip": "Zum Inhalt springen",
  "app.language": "Sprache",
  "mode.compare": "Vergleich",

  "tabs.aria": "Algorithmen",
  "tab.sec.naive": "2ⁿ",
  "tab.sec.ls-fixed": "5.1",
  "tab.sec.ls-random": "5.2",
  "tab.sec.ls-code": "5.3",
  "tab.sec.schoening": "5.4",
  "tab.naive": "Naiv",
  "tab.ls-fixed": "Feste Starts",
  "tab.ls-random": "Zufällige Starts",
  "tab.ls-code": "Überdeckungscode",
  "tab.schoening": "Schöning",
  "menu.naive": "naiv",
  "menu.ls-fixed": "fest",
  "menu.ls-random": "zufall",
  "menu.ls-code": "code",
  "menu.schoening": "walk",
  "menu.more": "mehr",
  "more.book": "Das Buch",
  "more.book.text":
    "Uwe Schöning, Jacobo Torán: Das Erfüllbarkeitsproblem SAT. Algorithmen und Analysen. Kapitel 5, Lokale Suche.",
  "algo.naive": "Naive Suche",
  "algo.ls-fixed": "5.1 localsearch von 0ⁿ und 1ⁿ",
  "algo.ls-random": "5.2 localsearch von zufälligen Starts",
  "algo.ls-code": "5.3 localsearch von einem Überdeckungscode",
  "algo.schoening": "5.4 Schönings Random Walk",
  "algo.theory": "Theorie und Rechnungen",
  "lead.naive":
    "Alle 2ⁿ Belegungen der Reihe nach testen. Der Maßstab für alles Weitere.",
  "lead.ls-fixed":
    "Suche in den Hamming-Kugeln vom Radius n/2 um 0ⁿ und 1ⁿ, mit höchstens k Zweigen pro falscher Klausel.",
  "lead.ls-random":
    "Viele kleine Kugeln vom Radius δn um zufällige Startbelegungen. Am besten bei δ = 1/(k + 1).",
  "lead.ls-code":
    "Die zufälligen Starts aus 5.2, ersetzt durch die Wörter eines Überdeckungscodes: deterministisch.",
  "lead.schoening":
    "Zufällige Flips aus falschen Klauseln, mit Restarts. Für 3-SAT O*((4/3)ⁿ).",

  "panel.instance": "Instanz",
  "panel.formula": "Formel F (n = {n}, m = {m}, k = {k})",
  "panel.solutions": "Lösungen",
  "panel.explain": "Erklärung",
  "panel.now": "Was passiert gerade?",
  "panel.code": "Pseudocode",
  "panel.vars": "Variablen",
  "panel.log": "Ereignisse",

  "inst.type": "Instanz",
  "inst.type.tip":
    "Welche Formel F untersucht wird. Gleicher Seed = gleiche Formel.",
  "inst.example": "Beispiel aus dem Buch (n = 4)",
  "inst.planted": "Erfüllbar (eingepflanzt)",
  "inst.random": "Zufällige k-KNF",
  "inst.unsat": "Unerfüllbar",
  "inst.manual": "Eigene Formel",
  "inst.example.note":
    "Die neun Klauseln K₁ … K₉ aus dem Buch mit der Lösung α₀ = 0000.",
  "inst.planted.note":
    "Du wählst α₀; Klauseln, die α₀ falsch macht, werden neu gezogen. Das verzerrt die Formel zu α₀ hin: eingepflanzte Formeln sind leichter als zufällige.",
  "inst.random.note":
    "m zufällige Klauseln mit je k verschiedenen Variablen. Kann erfüllbar oder unerfüllbar sein.",
  "inst.unsat.note":
    "Alle 2ᵏ Vorzeichenmuster auf x₁ … xₖ plus zufällige Klauseln: unerfüllbar für jedes n. Zeigt den schlimmsten Fall.",
  "inst.manual.note":
    "DIMACS (p cnf n m, Klauseln mit 0 beendet) oder Kurzform wie -2 3 4; 2 -3 -4. Höchstens 8 Variablen.",
  "inst.n.tip":
    "Anzahl der Variablen. Hier höchstens 8; den echten Hyperwürfel gibt es bis n = 5.",
  "inst.k.tip": "Klauselbreite: jede Klausel hat genau k Literale (k-KNF).",
  "inst.m": "Klauseln m",
  "inst.m.tip":
    "Anzahl der Klauseln. Für 3-SAT sind Formeln um m/n ≈ 4.26 am schwersten.",
  "inst.seed": "Seed",
  "inst.seed.tip":
    "Startwert des Zufallsgenerators für die Formel. Gleicher Seed = gleiche Formel.",
  "inst.reroll": "Neue Formel würfeln",
  "inst.alpha0.tip":
    "Die eingepflanzte Lösung als Bitfolge der Länge n (z. B. 011010) oder „random“.",
  "inst.alpha0.placeholder": "z. B. 011010 oder random",
  "inst.manual.label": "Formel",
  "inst.manual.tip":
    "Literale als Zahlen, ¬ als Minus. Klauseln mit ; oder Zeilenumbruch trennen.",
  "inst.manual.apply": "Formel übernehmen",
  "parse.empty": "Keine Klauseln gefunden.",
  "parse.token": "Unbekanntes Zeichen „{detail}“. Erlaubt sind ganze Zahlen.",
  "parse.emptyClause":
    "Leere Klausel gefunden. Jede Klausel braucht mindestens ein Literal.",
  "parse.header": "Ungültige Kopfzeile „{detail}“. Erwartet wird: p cnf n m",
  "parse.tooManyVars": "{detail} Variablen: Hier sind höchstens 8 erlaubt.",

  "sol.none": "Keine Lösung: Die Formel ist unerfüllbar.",
  "sol.count":
    "{c} von {total} Belegungen sind Lösungen. Klicke eine an, um sie als α₀ zu wählen.",
  "sol.chip.tip": "Als Ziel-Lösung α₀ wählen; d und j werden zu ihr gemessen.",
  "sol.chip.planted": "Bei eingepflanzten Formeln ist α₀ fest.",
  "formula.allSat": "Alle {m} Klauseln sind unter α erfüllt.",
  "formula.someFalse": "{f} von {m} Klauseln sind unter α falsch.",

  "param.choice": "Klauselwahl",
  "param.choice.tip":
    "Welche falsche Klausel verzweigt wird. Alle Varianten sind korrekt.",
  "param.choice.first": "erste",
  "param.choice.first.tip":
    "Die falsche Klausel mit dem kleinsten Index, wie im Buchbeispiel.",
  "param.choice.shortest": "kürzeste",
  "param.choice.shortest.tip":
    "Die falsche Klausel mit den wenigsten noch flipbaren Variablen.",
  "param.choice.random": "zufällig",
  "param.choice.random.tip": "Eine zufällige falsche Klausel (nutzt den Seed).",
  "param.choice.walk.tip":
    "Welche falsche Klausel gewählt wird. Die Analyse gilt für jede Wahl.",
  "param.freeze": "Einfrieren",
  "param.freeze.tip":
    "S. 97: Eine auf dem Pfad schon geflippte Variable wird darunter nicht noch einmal geflippt.",
  "param.order": "Reihenfolge",
  "param.order.tip":
    "In welcher Reihenfolge die 2ⁿ Belegungen getestet werden.",
  "param.order.lex": "lexikographisch",
  "param.order.lex.tip": "0000, 0001, 0010, …",
  "param.order.gray": "Gray-Code",
  "param.order.gray.tip":
    "Aufeinanderfolgende Belegungen unterscheiden sich in genau einem Bit.",
  "param.order.random": "zufällig",
  "param.order.random.tip": "Eine zufällige Reihenfolge (nutzt den Seed).",
  "param.p": "Radius p",
  "param.p.tip":
    "Suchradius um 0ⁿ und 1ⁿ. Mit ⌊n/2⌋ überdecken die beiden Kugeln ganz {0,1}ⁿ.",
  "param.delta.tip":
    "Radius als Anteil von n: p = ⌊δn⌋. Am besten ist δ = 1/(k + 1).",
  "param.c.random.tip":
    "Sicherheitskonstante: t = ⌈c · 2ⁿ/|Hₚ|⌉ Starts, Fehler höchstens e^(−c).",
  "param.c.walk.tip": "Sicherheitskonstante: t = ⌈c · (2(1 − 1/k))ⁿ⌉ Läufe.",
  "param.t": "t",
  "param.t.tip": "Anzahl der Starts bzw. Läufe. Leer lassen = aus c berechnen.",
  "param.auto": "auto",
  "param.algoSeed": "Seed",
  "param.algoSeed.tip":
    "Startwert des Zufallsgenerators für den Algorithmus. Gleicher Seed = gleicher Lauf.",
  "param.reroll": "Neuen Lauf würfeln",
  "param.code.preset": "Code (n₀, R)",
  "param.code.preset.tip":
    "Blocklänge n₀ und Radius R des kleinen Codes. Alle Vorgaben haben R/n₀ = 1/4.",
  "param.custom": "eigene",
  "param.n0.tip": "Blocklänge des kleinen Codes (2 bis 12).",
  "param.R.tip": "Überdeckungsradius des kleinen Codes.",
  "param.L": "Schritte pro Lauf",
  "param.L.tip":
    "L = n wie im Buch oder L = 3n wie in Schönings Originalarbeit.",
  "param.L.book": "wie im Buch",
  "param.L.paper": "wie in Schönings Originalarbeit",
  "param.startD": "Start bei Abstand d",
  "param.startD.tip":
    "Jeder Lauf startet genau im Abstand d von α₀ (Ereignis E₁ im Buch).",
  "param.d.tip": "Startabstand zu α₀.",
  "param.showBalls": "Kugeln anzeigen",
  "param.showBalls.tip": "Blendet die Ansicht der Hamming-Kugeln ein oder aus.",
  "param.naive.derived": "Höchstens {total} Auswertungen.",
  "param.fixed.derived":
    "Radius p = {p}: höchstens {max} Auswertungen (2 · Σ kⁱ für i = 0 … p). {cover}",
  "param.fixed.cover":
    "Die beiden Kugeln überdecken {0,1}ⁿ, die Suche ist vollständig.",
  "param.fixed.nocover":
    "Wegen p < ⌊n/2⌋ überdecken die Kugeln {0,1}ⁿ nicht; Lösungen können übersehen werden.",
  "param.random.derived":
    "p = {p}, |Hₚ| = {size}, t = {t} Starts, Fehlerschranke e^(−c) = {err}.",
  "param.code.derived":
    "|C| = {size} Codewörter, Radius p = {p}, höchstens {max} Auswertungen.",
  "param.walk.derived":
    "t = {t} Läufe zu je L = {L} Schritten; Basis 2(1 − 1/k) = {base}.",

  "strip.aria": "Aktuelle Belegung",
  "strip.alpha.tip": "α: die aktuelle Belegung. Dunkle Kachel = 1, helle = 0.",
  "strip.alpha0.tip":
    "α₀: die Ziel-Lösung. Rot umrandet = hier weicht α von α₀ ab.",
  "strip.d.tip":
    "Hamming-Abstand von α zu α₀: Anzahl verschiedener Bits. Er folgt aus α und wird nie direkt gesetzt.",
  "strip.dstar.tip":
    "Abstand zur nächstgelegenen Lösung (alle Lösungen sind vorab aufgezählt).",
  "strip.j.tip":
    "Zustand der Markov-Kette: eine pessimistische Kopie des Abstands, immer j ≥ d.",
  "strip.f.tip": "Wie viele Klauseln unter α falsch sind.",
  "strip.sat": "erfüllt",
  "strip.falseCount": "{f} falsch",
  "strip.clause":
    "Gewählte Klausel K{c} = {clause}; ihre Variablen sind oben gelb markiert.",
  "strip.target": "α₀ = {a0} ist die Lösung, zu der d gemessen wird.",
  "strip.noTarget":
    "Die Formel ist unerfüllbar: Es gibt kein α₀, d und d* sind nicht definiert.",

  "tree.title": "Rekursionsbaum von localsearch",
  "tree.empty": "Der Baum erscheint mit dem ersten Aufruf von localsearch.",
  "tree.aria": "Rekursionsbaum",
  "tree.meta":
    "{visited} Aufrufe bisher. Ein voller Baum mit Verzweigungsgrad k = {k} und Tiefe p = {p} hat {max}.",
  "tree.collapsed":
    "Mehr als {max} Blätter: Fertige Teilbäume sind zusammengefasst.",
  "tree.lg.current": "aktueller Aufruf",
  "tree.lg.path": "Pfad (Rekursionsstapel)",
  "tree.lg.dead": "gescheitert",
  "tree.lg.win": "Lösung",
  "tree.lg.back": "Rückflip",

  "balls.title": "Hamming-Kugeln",
  "balls.view": "Ansicht",
  "balls.view.tip":
    "Echt: der Hyperwürfel {0,1}ⁿ, jeder Knoten eine Belegung. Symbolisch: das Bild aus dem Buch.",
  "balls.real": "echt",
  "balls.symbolic": "symbolisch",
  "balls.symbolicOnly": "Für n > 5 nur symbolisch.",
  "balls.cube.aria": "Hyperwürfel mit n = {n}",
  "balls.sym.aria": "Symbolisches Bild der Kugeln",
  "balls.sym.note": "Flächen proportional zur Kugelgröße, Lage nur illustrativ",
  "balls.size.tip":
    "Größe einer Kugel: alle Belegungen mit Abstand 0, 1, …, p.",
  "balls.overlap": "Überlappung",
  "balls.overlap.tip": "Belegungen, die in beiden Kugeln liegen.",
  "balls.union": "Vereinigung",
  "balls.coverage": "Abdeckung",
  "balls.coverage.tip":
    "Belegungen in mindestens einer der bisher benutzten Kugeln, exakt gezählt.",
  "balls.expected": "erwartet",
  "balls.expected.tip":
    "Erwartete Abdeckung nach i zufälligen Starts: 1 − (1 − |Hₚ|/2ⁿ)^i.",
  "balls.starts": "Starts",
  "balls.words": "Codewörter",
  "balls.lg.a": "Kugel um 0ⁿ",
  "balls.lg.b": "Kugel um 1ⁿ",
  "balls.lg.covered": "überdeckt (dunkler = öfter)",
  "balls.lg.alpha": "aktuelles α",
  "balls.lg.sol": "Lösung",

  "naive.title": "Alle 2ⁿ Belegungen",
  "naive.meta": "{tested} von {total} getestet, {sols} davon sind Lösungen.",
  "naive.lg.current": "gerade getestet",
  "naive.lg.tested": "schon getestet",
  "naive.lg.open": "noch offen",
  "naive.lg.sol": "Lösung",

  "walk.title": "Random Walk",
  "walk.empty": "Der Walk erscheint mit dem ersten Schritt.",
  "walk.aria": "Bitraster und Abstandskurve des Walks",
  "walk.meta": "Oben α nach jedem Schritt, unten der Abstand zu α₀ = {a0}.",
  "walk.metaNoTarget":
    "Unerfüllbare Formel: Es gibt kein α₀ und daher keine Abstandskurve.",
  "walk.axis": "Schritte",
  "walk.axisWindow": "Schritte {from} bis {to}",
  "walk.lg.one": "Bit = 1",
  "walk.lg.wrong": "weicht von α₀ ab",
  "walk.lg.flip": "wird geflippt",
  "walk.lg.d": "d(α, α₀)",
  "walk.lg.j": "Kettenzustand j",
  "walk.lg.restart": "Restart",

  "markov.title": "Markov-Kette",
  "markov.noTarget":
    "Ohne Lösung α₀ gibt es keinen Abstand und damit keine Kette.",
  "markov.aria": "Markov-Kette mit k = {k}",
  "markov.meta":
    "Von Zustand j geht es mit Wahrscheinlichkeit 1/{k} nach links (näher an α₀) und mit {km1}/{k} nach rechts.",
  "markov.lg.j": "Zustand j",
  "markov.lg.d": "echter Abstand d",
  "markov.curve": "Restart-Kurve des aktuellen Laufs (Start bei j = {d0})",
  "markov.curve.meta":
    "Wahrscheinlichkeit, Zustand 0 nach genau s Flips zum ersten Mal zu erreichen. Summe über die L = {L} Schritte eines Laufs: q = {q}.",
  "markov.curve.x": "Flips s",
  "markov.curve.y": "Wahrscheinlichkeit",
  "markov.curve.tip": "s = {s}: {p}",

  "code.title": "Überdeckungscode",
  "code.meta":
    "Blockcode ({n0}, {R}), gierig gebaut und blockweise hintereinandergesetzt.",
  "code.block": "Block",
  "code.len": "Länge",
  "code.bound": "Hamming-Schranke",
  "code.hammingTotal": "Hamming-Schranke für {0,1}ⁿ",
  "code.cost": "Kosten (unerfüllbar)",
  "code.cost.tip":
    "|C| · Σ kⁱ Auswertungen im schlimmsten Fall, dazu die Basis als n-te Wurzel.",
  "code.check": "Überdeckung",
  "code.check.ok": "✓ jede Belegung hat Abstand ≤ {p} zu einem Codewort",
  "code.check.bad": "✗ {u} Belegungen sind nicht überdeckt",
  "code.words": "Codewörter ({used} von {total} benutzt)",

  "var.alpha": "Aktuelle Belegung.",
  "var.alpha0": "Ziel-Lösung, zu der d gemessen wird.",
  "var.d": "Hamming-Abstand zwischen α und α₀.",
  "var.dstar": "Abstand zur nächstgelegenen Lösung.",
  "var.p": "Restradius des aktuellen localsearch-Aufrufs.",
  "var.depth": "Rekursionstiefe = Flips seit dem Start.",
  "var.start": "Welcher Start gerade durchsucht wird.",
  "var.run": "Welcher Lauf gerade läuft.",
  "var.step": "Schritte insgesamt, über alle Läufe.",
  "var.j": "Zustand der Markov-Kette, immer ≥ d.",
  "var.evals": "Auswertungen bisher: die Kostengröße.",
  "var.flips": "Flips bisher.",
  "var.depth.label": "Tiefe",
  "var.start.label": "Start",
  "var.run.label": "Lauf",
  "var.step.label": "Schritt",
  "var.evals.label": "Auswertungen",
  "var.flips.label": "Flips",

  "tr.aria": "Wiedergabe",
  "tr.reset": "Zum Anfang (Pos1)",
  "tr.back": "Ein Ereignis zurück (←)",
  "tr.forward": "Ein Ereignis vor (→)",
  "tr.end": "Zum Ende (Ende)",
  "tr.play": "Abspielen",
  "tr.pause": "Pause",
  "tr.scrub": "Ereignis wählen",
  "tr.speed": "Geschwindigkeit",
  "tr.perSec": "{n}/s",
  "tr.counter": "{i} / {total}",
  "tr.keys": "← → Schritt, Leertaste Abspielen",

  "nar.empty": "Noch keine Ereignisse. Ändere Parameter oder Instanz.",
  "nar.step": "Ereignis {i} von {total}",
  "nar.why": "Warum?",
  "nar.start":
    "Start {i} von {t}: localsearch beginnt bei α = {alpha} mit Radius p = {p}.",
  "nar.start.why.fixed":
    "Jede Belegung hat zu 0ⁿ oder zu 1ⁿ höchstens Abstand ⌊n/2⌋. Mit p = ⌊n/2⌋ überdecken die beiden Kugeln also ganz {0,1}ⁿ: Gibt es eine Lösung, liegt sie in einer der beiden.",
  "nar.start.why.random":
    "Eine zufällige Kugel vom Radius p enthält eine feste Lösung α₀ mit Wahrscheinlichkeit |Hₚ|/2ⁿ. Nach t = ⌈c · 2ⁿ/|Hₚ|⌉ unabhängigen Starts ist die Fehlerwahrscheinlichkeit höchstens e^(−c).",
  "nar.start.why.code":
    "Die Kugeln um die Codewörter überdecken ganz {0,1}ⁿ. Gibt es eine Lösung, findet localsearch sie von irgendeinem Codewort aus, ganz ohne Zufall.",
  "nar.restart": "Lauf {i} von {t}: neue zufällige Startbelegung α = {alpha}.",
  "nar.restart.d": "Abstand zu α₀: d = {d}; die Markov-Kette startet in j = d.",
  "nar.restart.why":
    "Die Läufe sind unabhängig. Jeder hat Erfolg mit Wahrscheinlichkeit q ≈ (k/(2(k − 1)))ⁿ, hier mit k = {k}. Nach t Läufen bleibt ein Fehler von höchstens (1 − q)^t.",
  "nar.call":
    "Aufruf localsearch(α = {alpha}, p = {p}) in Rekursionstiefe {depth}.",
  "nar.call.why":
    "Die Frage lautet: Gibt es eine Lösung mit Abstand höchstens {p} von {alpha}?",
  "nar.call.whyBack":
    "Dieser Aufruf entstand durch einen Rückflip (gestrichelte Kante). Mit „Einfrieren“ gäbe es diesen Zweig nicht.",
  "nar.eval.sat": "α = {alpha} erfüllt alle {m} Klauseln: Lösung gefunden.",
  "nar.eval.unsat":
    "α = {alpha} erfüllt F nicht: {f} von {m} Klauseln sind falsch.",
  "nar.eval.naive":
    "Teste Belegung {i} von {total}: α = {alpha}. {f} von {m} Klauseln sind falsch.",
  "nar.eval.naive.why":
    "Die naive Suche nutzt die falschen Klauseln nicht. Sie geht einfach zur nächsten Belegung.",
  "nar.pick.ls": "Gewählt wird die falsche Klausel K{c} = {clause}.",
  "nar.pick.frozen": "Eingefroren und daher übersprungen: {vars}.",
  "nar.pick.ls.why":
    "Jede Lösung macht K{c} wahr, α macht sie falsch. Also unterscheidet sich jede Lösung von α in mindestens einer der Variablen {vars}. Es genügt, nur diese {k} Variablen zu flippen: {k} Zweige statt n.",
  "nar.pick.walk":
    "Gewählt wird die falsche Klausel K{c} = {clause}. Jetzt wird eines ihrer {k} Literale zufällig geflippt.",
  "nar.pick.walk.why":
    "α₀ macht K{c} wahr. Mindestens eine ihrer {k} Variablen hat in α also den falschen Wert, und der zufällige Flip trifft sie mit Wahrscheinlichkeit mindestens 1/{k}.",
  "nar.pick.walk.whyNoTarget":
    "Diese Formel ist unerfüllbar, es gibt kein α₀. Der Walk kann keinen Erfolg haben; nach t Läufen antwortet der Algorithmus korrekt „unerfüllbar“.",
  "nar.flip": "Flippe {x}: {from} → {to}.",
  "nar.flip.d": "Abstand zu α₀: {d1} → {d2}.",
  "nar.flip.j": "Kette: j = {j1} → {j2}.",
  "nar.flip.good":
    "Treffer: {x} ist die erste Variable in K, in der α von α₀ abweicht. Das passiert mit Wahrscheinlichkeit 1/{k}; die Markov-Kette geht einen Schritt nach unten.",
  "nar.flip.bad":
    "Kein Treffer: Die Kette geht pessimistisch einen Schritt nach oben. Der echte Abstand d kann trotzdem sinken; es gilt immer d ≤ j.",
  "nar.flip.back":
    "Rückflip: {x} wurde auf diesem Pfad schon einmal geflippt, dieser Flip macht das rückgängig. Mit „Einfrieren“ (S. 97) entfällt der Zweig, ohne dass eine Lösung verloren geht.",
  "nar.return.true":
    "Rückgabe true: Die Lösung wird durch alle Rekursionsebenen nach oben gereicht.",
  "nar.return.radius":
    "p = 0: Der Radius ist aufgebraucht und α ist keine Lösung. Rückgabe false.",
  "nar.return.radius.why":
    "Weiter als p darf diese Suche sich nicht vom Start entfernen. Jetzt wird zurückgesetzt (Backtracking) und der nächste Zweig probiert.",
  "nar.return.frozen":
    "Alle Variablen der Klausel sind eingefroren, es gibt keinen erlaubten Flip mehr. Rückgabe false.",
  "nar.return.children":
    "Alle Zweige sind gescheitert: localsearch({alpha}, {p}) gibt false zurück.",
  "nar.return.children.why":
    "Damit ist bewiesen: In der Kugel vom Radius p um diese Belegung liegt keine Lösung.",
  "nar.success":
    "Erfüllbar: α = {alpha} ist eine Lösung. Bis hierhin {evals} Auswertungen und {flips} Flips.",
  "nar.success.other":
    "Gefunden wurde nicht α₀ = {a0}, sondern eine andere Lösung. Lokale Suche findet irgendeine Lösung.",
  "nar.fail":
    "Alle Versuche erfolglos: Ausgabe „unerfüllbar“ nach {evals} Auswertungen.",
  "nar.fail.correct": "Richtig: Die Formel hat tatsächlich keine Lösung.",
  "nar.fail.unlucky":
    "Die Formel ist aber erfüllbar. Der Zufall hatte Pech: Ein randomisierter Algorithmus irrt mit kleiner Wahrscheinlichkeit. Erhöhe c oder würfle einen neuen Lauf.",
  "nar.fail.radius":
    "Die Formel ist aber erfüllbar: Keine Lösung liegt im durchsuchten Radius. Mit p = ⌊n/2⌋ bzw. einem überdeckenden Code kann das nicht passieren.",
  "nar.fail.cut":
    "Abgebrochen: Es sind zu viele Ereignisse. Verkleinere c, t oder n.",

  "log.start": "Start {i}: α = {alpha}, p = {p}",
  "log.restart": "Lauf {i}: α = {alpha}",
  "log.evalSat": "{alpha} erfüllt F ✓",
  "log.evalUnsat": "{alpha}: {f} falsch",
  "log.flip": "flippe",
  "log.success": "Lösung {alpha}",
  "log.fail": "Ausgabe „unerfüllbar“",
  "log.cut": "abgebrochen",

  "th.lead":
    "Die Rechnungen hinter den Laufzeiten: warum Klausel-Flips helfen, wie groß Kugeln sind und wann sich Restarts lohnen.",
  "th.flip.title": "Blinder Flip und Klausel-Flip",
  "th.flip.intro":
    "Wir starten im Abstand d von α₀. Ein blinder Flip wählt irgendeine Variable, ein Klausel-Flip eine Variable aus einer falschen Klausel. Wie oft sinkt d?",
  "th.flip.n.tip": "Anzahl der Variablen der simulierten Formel.",
  "th.flip.d.tip": "Startabstand zu α₀.",
  "th.flip.again": "Neu simulieren",
  "th.flip.blind": "Blinder Flip",
  "th.flip.clause": "Klausel-Flip",
  "th.flip.meta":
    "{trials} Versuche auf einer eingepflanzten Formel mit m = {m} Klauseln; {used} davon hatten eine falsche Klausel.",
  "th.flip.takeaway":
    "Blind sinkt d nur mit Wahrscheinlichkeit d/n, und das wird immer kleiner, je näher man α₀ kommt. Aus einer falschen Klausel sind es stets mindestens 1/{k}, egal wie groß d und n = {n} sind. Darauf beruhen alle Verfahren dieses Kapitels.",
  "th.delta.title": "δ-Kurven",
  "th.delta.intro":
    "Wie Kugelgröße und Suchkosten vom Radius δn abhängen, und warum 5.2 bei δ = 1/(k + 1) am schnellsten ist.",
  "th.delta.y": "Basis (Laufzeit = Basisⁿ)",
  "th.delta.takeaway":
    "Für k = {k} liegt das Minimum von 2^(1−h(δ)) · k^δ bei δ = {d} mit dem Wert {b} = 2k/(k + 1). Größere Kugeln kosten mehr Suche, kleinere brauchen mehr Starts.",
  "th.restart.title": "Restart-Kurve",
  "th.restart.intro":
    "Exakte Wahrscheinlichkeit (Markov-DP, S. 106), dass die Kette Zustand 0 nach genau s Schritten zum ersten Mal erreicht.",
  "th.restart.start": "Start",
  "th.restart.binomial": "zufällig",
  "th.restart.binomial.tip":
    "Zufällige Startbelegung: Der Abstand ist Binomial(n, 1/2)-verteilt.",
  "th.restart.point": "fester Abstand",
  "th.restart.point.tip": "Start genau im Abstand d.",
  "th.restart.meta":
    "q = P(Erfolg in einem Lauf mit L = {L}) = {q}. Bis Schritt {steps}: {qAll}.",
  "th.restart.takeaway.bin":
    "q geteilt durch ({b})ⁿ ergibt {ratio}: q ist bis auf einen konstanten Faktor gleich (k/(2(k − 1)))ⁿ. Fast die ganze Masse kommt in den ersten Schritten an, spätere bringen wenig. Darum lieber neu starten als lange weiterlaufen.",
  "th.restart.takeaway.point":
    "Aus Abstand d braucht die Kette mindestens d Schritte. Danach fällt die Kurve schnell ab: Wer nicht bald ankommt, driftet mit Wahrscheinlichkeit (k − 1)/k pro Schritt weg.",
  "th.k.title": "k-Tabelle",
  "th.k.intro":
    "Laufzeit aⁿ = 2^(bn) für k-SAT: 5.2 mit dem besten δ und 5.4 Schöning.",
  "th.k.takeaway":
    "Schöning ist für jedes k schneller als 5.2. Beide nähern sich mit wachsendem k der Basis 2 der naiven Suche.",

  "cmp.lead":
    "Alle Algorithmen auf derselben Formel: gemessene Auswertungen neben den exakten Worst-Case-Zahlen.",
  "cmp.controls": "Einstellungen",
  "cmp.instance": "Instanzen",
  "cmp.instanceType": "Typ",
  "cmp.instanceType.tip":
    "Unerfüllbar zeigt den schlimmsten Fall, erfüllbar den typischen.",
  "cmp.unsat.tip": "Jedes Verfahren durchläuft seine ganze Suche.",
  "cmp.planted": "erfüllbar",
  "cmp.planted.tip": "Eingepflanzte Lösung, mehrere Formeln pro n.",
  "cmp.nMin": "n von",
  "cmp.nMax": "bis",
  "cmp.nStep": "Schritt",
  "cmp.ratio": "m/n",
  "cmp.ratio.tip":
    "Klauseln pro Variable. Vorgabe ist die Erfüllbarkeitsschwelle für das gewählte k.",
  "cmp.reps": "Wiederholungen",
  "cmp.reps.tip":
    "So viele verschiedene Formeln pro n; gezeigt werden Median und Quartile.",
  "cmp.unsat.once":
    "Unerfüllbare Formeln brauchen einen Lauf pro n: Die Zahlen sind deterministisch bzw. durch t festgelegt.",
  "cmp.algos": "Algorithmen",
  "cmp.c.tip": "Sicherheitskonstante für 5.2 und 5.4.",
  "cmp.delta.note":
    "5.2 nutzt δ = 1/(k + 1) = {d}. Die Zahl rechts ist das größte n für den Algorithmus.",
  "cmp.maxN.aria": "Größtes n für {algo}",
  "cmp.maxN.tip":
    "Größere n werden für diesen Algorithmus übersprungen. Vorgaben: unter etwa 10 s je Lauf auf unerfüllbaren Formeln.",
  "cmp.run.title": "Lauf",
  "cmp.budget": "Budget (Auswertungen je Lauf)",
  "cmp.budget.tip":
    "Läufe, die mehr brauchen, werden abgebrochen und markiert.",
  "cmp.theory": "Theoriekurven zeigen",
  "cmp.theory.tip":
    "Gestrichelt: die exakten Auswertungszahlen auf unerfüllbaren Formeln.",
  "cmp.run": "Vergleich starten",
  "cmp.stop": "Stopp",
  "cmp.starting": "Starte …",
  "cmp.stopped": "Gestoppt. Die bisherigen Ergebnisse bleiben stehen.",
  "cmp.done": "Fertig.",
  "cmp.error": "Fehler: {msg}",
  "cmp.progress": "{algo}, n = {n} ({done} von {total})",
  "cmp.plot.title": "Auswertungen über n",
  "cmp.plot.y": "Auswertungen (logarithmisch)",
  "cmp.plot.legendTheory": "Theorie (Worst Case)",
  "cmp.plot.legendAborted": "abgebrochen (am Budget gezeichnet)",
  "cmp.plot.legendBand": "mittlere 50 % der Wiederholungen",
  "cmp.empty":
    "Noch keine Messungen. Starte den Vergleich; die Theoriekurven sind schon zu sehen.",
  "cmp.aborted": "abgebrochen",
  "cmp.theoryShort": "Theorie",
  "cmp.deterministic": "0 (deterministisch)",
  "cmp.correctUnsat": "korrekt: unerfüllbar",
  "cmp.table.title": "Tabelle",
  "cmp.table.empty": "Noch keine Messungen.",
  "cmp.table.noteSat":
    "Median über die Wiederholungen. Ergebnis = wie oft eine Lösung gefunden wurde; die Fehlerschranke gilt je Formel.",
  "cmp.table.noteUnsat":
    "✓ = die gemessene Zahl stimmt exakt mit der Formel überein.",
  "cmp.th.n": "n",
  "cmp.th.algo": "Algorithmus",
  "cmp.th.evals": "Auswertungen",
  "cmp.th.theory": "Theorie",
  "cmp.th.flips": "Flips",
  "cmp.th.success": "Ergebnis",
  "cmp.th.error": "Fehlerschranke",
  "cmp.th.t": "t",
  "cmp.notes.title": "Einordnung",
  "cmp.notes.body": `- **O* ignoriert Polynome und Konstanten** und sagt daher nichts über ein einzelnes n. Bei n = 10 schlägt die naive Suche 5.2 und 5.4; die Reihenfolge der Theorie stellt sich erst ab etwa n = 30 ein.
- **Unerfüllbare Formeln zeigen den schlimmsten Fall.** Erfüllbare (eingepflanzte) Formeln sind meist viel leichter, und die Ergebnisse hängen vom Seed ab.
- **Fehlerschranke von 5.4:** (1 − q)^t, wobei q die exakte Erfolgswahrscheinlichkeit eines Laufs im Markov-Modell ist. Es gilt q ≈ 0.6 · (3/4)ⁿ mit L = n und q ≈ (3/4)ⁿ mit L = 3n. Mit t = 20 · (4/3)ⁿ ergibt das etwa 10⁻⁶ bis 10⁻⁵ (L = n) bzw. 10⁻⁹ (L = 3n), nicht e⁻²⁰.`,
  "cmp.notes.code":
    "**5.3 ist ein echter Lauf mit kleinen gierigen Codes.** Ihre effektive Basis k^(R/n₀) · |C₀|^(1/n₀) ist {bases}, also schlechter als √k von 5.1 (1.732 für k = 3). Die Schranke (1.5 + ε)ⁿ braucht Blocklängen, die weit jenseits des Berechenbaren liegen.",

  "help.kicker": "Anleitung",
  "help.close": "Schließen",
  "help.open": "Anleitung",
  "help.open.tip":
    "Was der Algorithmus tut, jedes Bedienelement, jedes Bildelement und ein erstes Experiment.",
  "help.loadExperiment": "Experiment laden",
  "help.start.title": "Erste Schritte",
  "help.start.button": "Erste Schritte",
  "help.h.what": "Was macht der Algorithmus?",
  "help.h.controls": "Bedienelemente",
  "help.h.visuals": "Was du siehst",
  "help.h.experiment": "Erstes Experiment",
  "help.h.result": "Was das zeigt (Buch)",
  "help.h.idea": "Worum es geht",
  "help.h.layout": "Aufbau des Bildschirms",
  "help.h.keys": "Tastatur und Hilfen",
  "help.h.path": "Vorschlag für den Einstieg",
  "help.h.caveats": "Vorsicht beim Lesen",

  "help.start.idea": `Diese App macht die lokalen Suchalgorithmen aus Kapitel 5 von Schöning & Torán, _Das Erfüllbarkeitsproblem SAT_, sichtbar.

Auf den Seiten **2ⁿ bis 5.4** läuft je ein Algorithmus auf einer kleinen Formel (n ≤ 8). Du kannst jeden Schritt vorwärts und rückwärts ansehen und nachlesen, was passiert und warum es korrekt ist.

Im **Vergleich** laufen alle Verfahren auf größeren Formeln. Ihre gemessenen Schrittzahlen stehen neben den theoretischen Schranken.`,
  "help.start.layout": `- **Instanz und Formel:** die Instanz (welche Formel F) und ihre Klauseln. Grüner Rand = unter α erfüllt, rot = falsch, gelb = die gerade gewählte Klausel. Fett und grün sind die wahren Literale.
- **Algorithmus:** die Parameter des Algorithmus, darunter die aktuelle Belegung α als Bitkacheln und α₀, die Ziel-Lösung. Rechts daneben stehen d(α, α₀), d*(α) und wie viele Klauseln falsch sind. Darunter folgen die Ansichten des Algorithmus.
- **Was passiert gerade?** erklärt den aktuellen Schritt in Worten. Daneben stehen der Pseudocode mit markierter Zeile, alle Variablen und das Ereignisprotokoll. Ein Klick auf ein Ereignis springt dorthin.
- **Leiste unten:** zurück, abspielen, vor, Schieberegler und Geschwindigkeit.`,
  "help.start.keys": `- \`→\` und \`←\`: ein Ereignis vor bzw. zurück
- \`Leertaste\`: abspielen oder anhalten
- \`Pos1\` und \`Ende\`: zum Anfang bzw. zum Ende
- Fahre mit der Maus über ein Bedienelement oder eine Zahl: Ein kurzer Tooltip sagt, was es ist.
- **Anleitung** (auf dem Handy das Fragezeichen) öffnet die ausführliche Hilfe zum Algorithmus, mit einem Knopf, der ein passendes Experiment lädt.`,
  "help.start.path": `- **5.1 Feste Starts:** Gehe mit \`→\` durch den Rekursionsbaum und lies mit. Hier steckt die Grundidee: Eine falsche Klausel lässt nur k Möglichkeiten.
- **Theorie** (unter mehr): Die δ-Kurven zeigen, warum kleine Kugeln mit vielen Starts besser sind.
- **5.2 und 5.3:** dieselbe Suche, aber von vielen kleinen Kugeln aus, einmal zufällig, einmal mit einem Code.
- **5.4 Schöning:** der Random Walk und seine Markov-Kette.
- **Vergleich** (unter mehr): alle Verfahren auf großen Formeln, gemessen gegen die Theorie.`,

  "help.naive.what":
    "Die naive Suche probiert alle 2ⁿ Belegungen durch, bis eine F erfüllt. Jede getestete Belegung kostet eine **Auswertung**. Sie ist der Maßstab, an dem sich alle Verfahren aus Kapitel 5 messen: Laufzeit O*(2ⁿ).",
  "help.naive.controls": `- **Reihenfolge:** _lexikographisch_ (0000, 0001, 0010, …), _Gray-Code_ (aufeinanderfolgende Belegungen unterscheiden sich in genau einem Bit, also genau ein Flip pro Schritt; so arbeitet der Vergleich) oder _zufällig_ (eine zufällige Reihenfolge).
- **Seed:** nur bei zufälliger Reihenfolge. Gleicher Seed = gleiche Reihenfolge.`,
  "help.naive.visuals": `- **Gitter:** alle 2ⁿ Belegungen, Zeile für Zeile in lexikographischer Ordnung. Lila = gerade getestet, grau = schon getestet, weiß = noch offen. Die kleine Zahl ist die Testreihenfolge.
- **Grüner Rahmen:** eine Lösung. Die Lösungen sind vorab bekannt, weil die App für kleine n alle Belegungen aufzählt.
- **Bitkacheln:** α. Mit Gray-Code kippt bei jedem Schritt genau eine Kachel.`,
  "help.naive.experiment":
    "Lade das Experiment (Buchbeispiel, Gray-Code) und drücke mehrmals `→`. Im Gitter springt die Suche hin und her, aber in den Bitkacheln kippt immer nur ein Bit. Stelle dann auf **lexikographisch** und vergleiche die Flips im Variablen-Panel.",
  "help.naive.result":
    "Im schlimmsten Fall (unerfüllbare Formel) braucht die naive Suche genau 2ⁿ Auswertungen. Die Verfahren aus Kapitel 5 drücken die Basis 2 nach unten: 5.1 auf √k (1.732 für k = 3), 5.2 auf 2k/(k + 1) (1.5) und Schöning auf 2(1 − 1/k) (4/3).",

  "help.fixed.what": `Kern ist die rekursive Prozedur \`localsearch(F, α, p)\`. Sie entscheidet, ob es eine Lösung mit Hamming-Abstand höchstens p von α gibt.

Ist α keine Lösung, wählt sie eine unter α falsche Klausel K. Jede Lösung macht K wahr, unterscheidet sich also von α in einer der höchstens k Variablen von K. Darum genügt es, nacheinander jede dieser Variablen zu flippen und mit Radius p − 1 weiterzusuchen: höchstens k Zweige statt n.

Algorithmus 5.1 ruft localsearch von 0ⁿ und von 1ⁿ aus auf, jeweils mit Radius n/2 (Buch, Abschnitt 5.1).`,
  "help.fixed.controls": `- **Radius p:** wie weit vom Start entfernt gesucht wird. Vorgabe ⌊n/2⌋: Dann überdecken die beiden Kugeln ganz {0,1}ⁿ, und die Suche ist vollständig. Kleinere p sind schneller, können aber Lösungen übersehen.
- **Klauselwahl:** welche falsche Klausel verzweigt wird. _Erste_ (kleinster Index, wie im Buchbeispiel), _kürzeste_ (die mit den wenigsten flipbaren Variablen, nützlich mit Einfrieren) oder _zufällig_. Alle drei sind korrekt.
- **Einfrieren** (S. 97): Eine Variable, die auf dem aktuellen Pfad schon geflippt wurde, wird darunter nicht noch einmal geflippt. Das spart die Rückflips, ohne Lösungen zu verlieren.
- **Kugeln anzeigen:** blendet die Ansicht der Hamming-Kugeln ein oder aus.`,
  "help.fixed.visuals": `- **Rekursionsbaum:** Jeder Knoten ist ein Aufruf \`localsearch(α, p)\`, jede Kante ein Flip (x₂ heißt „flippe x₂“). Lila gefüllt = aktueller Aufruf, helllila = Aufrufe auf dem Pfad dorthin (der Rekursionsstapel), blass mit ✗ = gescheitert, grün mit ✓ = Lösung gefunden. Gestrichelte gelbe Kanten mit ↩ sind **Rückflips**: Die Variable wurde auf diesem Pfad schon einmal geflippt. Links steht der Restradius jeder Ebene. Bei mehr als 243 Blättern werden fertige Teilbäume zu Dreiecken mit „+Anzahl“ zusammengefasst.
- **Hamming-Kugeln:** Für n ≤ 5 der echte Hyperwürfel, geordnet nach der Anzahl der Einsen (0ⁿ unten, 1ⁿ oben); Kanten verbinden Belegungen mit Abstand 1. Blau = Kugel um 0ⁿ, orange = Kugel um 1ⁿ, halb und halb = in beiden. Der schwarze Ring ist α, die grüne Raute eine Lösung. Für größere n zeigt die symbolische Ansicht das Bild aus dem Buch. Die Kreisflächen sind proportional zur Kugelgröße, und die Zahlen daneben sind exakt.
- **Bitkacheln:** Gelb unterstrichene Variablen gehören zur gewählten Klausel; der lila Rahmen markiert das zuletzt geflippte Bit.`,
  "help.fixed.experiment":
    "Lade das Experiment: n = 6 mit der eingepflanzten Lösung α₀ = 011010, die von 0ⁿ und von 1ⁿ jeweils Abstand 3 hat. Mit **p = 1** gehe mit `→` bis zur ersten Rückgabe false bei p = 0 (Backtracking) und beobachte, wie der Baum gescheiterte Zweige verblassen lässt. Stelle dann **p = 3** ein: Jetzt liegt α₀ in der Kugel um 0ⁿ. Schalte zuletzt **Einfrieren** ein und vergleiche die Zahl der Aufrufe.",
  "help.fixed.result":
    "Ein Aufruf mit Radius p erzeugt höchstens Σ kⁱ (i = 0 … p) = O(kᵖ) Aufrufe: ein Baum der Tiefe p mit Verzweigungsgrad k. Mit p = n/2 und zwei Starts ergibt das O*(kⁿᐟ²) = O*(√kⁿ), also 1.732ⁿ für 3-SAT und damit schon besser als 2ⁿ. Auf einer unerfüllbaren Formel misst die App genau 2 · Σ kⁱ (i = 0 … ⌊n/2⌋) Auswertungen.",

  "help.random.what": `Statt zweier großer Kugeln vom Radius n/2 nimmt 5.2 viele kleine Kugeln vom Radius p = δn um zufällige Startbelegungen.

Eine einzelne Kugel enthält eine feste Lösung α₀ nur mit Wahrscheinlichkeit |Hₚ|/2ⁿ ≈ 2^((h(δ) − 1)n). Dafür kostet localsearch darin nur kᵖ = k^(δn). Mit t = ⌈c · 2ⁿ/|Hₚ|⌉ unabhängigen Starts ist die Fehlerwahrscheinlichkeit höchstens e^(−c) (Buch, Abschnitt 5.2).`,
  "help.random.controls": `- **δ:** Radius als Anteil von n, p = ⌊δn⌋. Am besten ist δ = 1/(k + 1), für 3-SAT also 0.25.
- **c:** Sicherheitskonstante. Größeres c bedeutet mehr Starts t und einen kleineren Fehler e^(−c).
- **t:** leer = aus c berechnet. Eine eigene Zahl überschreibt das, zum Beispiel um nur drei Starts anzusehen.
- **Klauselwahl** und **Einfrieren** wie in 5.1.
- **Seed:** bestimmt die zufälligen Startbelegungen; der Würfel erzeugt einen neuen Lauf.`,
  "help.random.visuals": `- **Hamming-Kugeln:** Jeder benutzte Start erzeugt eine Kugel (schwarzes Quadrat = Mittelpunkt). Je kräftiger ein Knoten gefärbt ist, desto mehr Kugeln enthalten ihn. Gestrichelt umrandet sind die Knoten der aktuellen Kugel. Rechts stehen die exakte Abdeckung bisher und, zum Vergleich, die erwartete Abdeckung 1 − (1 − |Hₚ|/2ⁿ)^i nach i Starts.
- **Rekursionsbaum:** der localsearch-Baum des aktuellen Starts, mit denselben Farben wie in 5.1.`,
  "help.random.experiment":
    "Lade das Experiment (n = 8, δ = 0.25, also p = 2, und c = 1). Spiele es ab und beobachte die Abdeckung: Sie wächst schnell, aber nie gleichmäßig, weil sich zufällige Kugeln überlappen. Ziehe dann c auf 3 und vergleiche t und die Fehlerschranke in der Zeile unter den Reglern.",
  "help.random.result":
    "Insgesamt kostet 5.2 etwa t · kᵖ = 2^((1 − h(δ))n) · k^(δn). Minimiert über δ ergibt das die Basis 2k/(k + 1), also 1.5ⁿ für 3-SAT, mit Fehlerwahrscheinlichkeit e^(−c). Der Tab „Theorie“ zeigt diese Kurve über δ.",

  "help.code.what": `5.3 macht 5.2 deterministisch. Statt zufälliger Starts nimmt man die Wörter eines **Überdeckungscodes** C: einer Menge von Belegungen, deren Kugeln vom Radius p ganz {0,1}ⁿ überdecken. Dann findet localsearch von einem der Codewörter aus sicher jede Lösung.

Gute Codes für großes n erhält man, indem man einen kleinen Code der Länge n₀ blockweise hintereinandersetzt (Buch, Abschnitt 5.3).`,
  "help.code.controls": `- **Code (n₀, R):** Blocklänge und Radius des kleinen Codes. (4, 1), (8, 2) und (12, 3) haben alle δ = R/n₀ = 1/4.
- **n₀, R:** frei wählbar (n₀ ≤ 12). Der Code wird gierig gebaut: Es kommt immer das Wort hinzu, dessen Kugel die meisten noch nicht überdeckten Wörter enthält.
- Ist n kein Vielfaches von n₀, bekommt der letzte Block der Länge n mod n₀ einen eigenen Code mit Radius ⌊R · (n mod n₀)/n₀⌋.
- **Klauselwahl** und **Einfrieren** wie in 5.1.`,
  "help.code.visuals": `- **Code-Tabelle:** jeder Block mit Länge, Radius, Codegröße |C₀| und Hamming-Schranke, also der Mindestgröße jedes Codes. Daneben |C| als Produkt der Blockgrößen, der Gesamtradius p, die Kosten im schlimmsten Fall und die Prüfung, dass wirklich jede Belegung überdeckt ist.
- **Codewörter:** lila = aktueller Start, grau = schon durchsucht.
- **Kugeln** und **Baum** wie in 5.2, nur sind die Mittelpunkte jetzt fest. Noch nicht benutzte Codewörter sind als graue Quadrate bzw. gestrichelte Kreise zu sehen.`,
  "help.code.experiment":
    "Lade das Experiment: eine unerfüllbare Formel mit n = 8 und dem Code (4, 1). Er hat 4 · 4 = 16 Wörter und Radius p = 1 + 1 = 2. Spiele bis zum Ende: Die Auswertungszahl ist genau 16 · (1 + 3 + 9) = 208. Wechsle dann auf (8, 2) und vergleiche Codegröße und Kosten.",
  "help.code.result":
    "Mit Codes nahe an der Hamming-Schranke erreicht 5.3 deterministisch fast die Basis von 5.2: (1.5 + ε)ⁿ für 3-SAT. Die kleinen gierigen Codes hier sind dafür zu schlecht; ihre effektive Basis k^(R/n₀) · |C₀|^(1/n₀) liegt bei 1.86 bzw. 1.76. Für (1.5 + ε)ⁿ bräuchte man Blocklängen, die man nicht mehr ausrechnen kann.",

  "help.walk.what": `Schönings Algorithmus ist ein Random Walk. Starte bei einer zufälligen Belegung α. Solange α keine Lösung ist, wähle eine falsche Klausel K und flippe eine **zufällige** Variable aus K. Nach L Schritten wird neu gestartet (Restart), insgesamt t Läufe.

Weil jede Lösung α₀ die Klausel K erfüllt, trifft der Flip mit Wahrscheinlichkeit mindestens 1/k eine Variable, in der α falsch ist. Dann sinkt der Abstand zu α₀ um 1 (Buch, Abschnitt 5.4).`,
  "help.walk.controls": `- **Schritte pro Lauf L:** n wie im Buch oder 3n wie in Schönings Originalarbeit. Mit 3n ist ein einzelner Lauf erfolgreicher.
- **c:** Sicherheitskonstante, t = ⌈c · (2(1 − 1/k))ⁿ⌉ Läufe.
- **t:** leer = aus c berechnet, sonst eine feste Anzahl Läufe.
- **Klauselwahl:** _erste_ oder _zufällige_ falsche Klausel. Die Analyse gilt für jede Wahl, denn es zählt nur der Zufall beim Literal.
- **Start bei Abstand d:** Jeder Lauf beginnt genau im Abstand d von α₀ (das Ereignis E₁ aus dem Buch). So lässt sich die Markov-Kette gezielt beobachten.
- **Seed:** bestimmt Startbelegungen und Flips.`,
  "help.walk.visuals": `- **Random Walk:** oben α nach jedem Schritt als Bitraster (Spalten = Schritte, Zeilen = Variablen, dunkel = 1). Rot umrandete Zellen weichen von α₀ ab, die lila umrandete wird als Nächstes geflippt. Gepunktete Linien markieren Restarts. Darunter stehen der echte Abstand d(α, α₀) (durchgezogen) und der Zustand j der Markov-Kette (gestrichelt).
- **Markov-Kette:** Zustände 0 … n + L. Von j geht es mit Wahrscheinlichkeit 1/k nach j − 1 und mit (k − 1)/k nach j + 1. Der lila Kreis ist j, das grüne Dreieck der echte Abstand d. Es gilt immer d ≤ j: Die Kette ist eine pessimistische Kopie des Walks.
- **Restart-Kurve:** für den aktuellen Lauf die exakte Wahrscheinlichkeit, Zustand 0 nach genau s Flips zum ersten Mal zu erreichen; der aktuelle Schritt ist lila. Die Summe q ist die Erfolgswahrscheinlichkeit des Laufs in diesem Modell.`,
  "help.walk.experiment":
    "Lade das Experiment: n = 8, und jeder Lauf startet im Abstand d = 2 von α₀. Gehe mit `→` durch die Flips und lies, ob ein Flip ein **Treffer** war (j sinkt) oder nicht. Achte darauf, dass d oft schneller sinkt als j. Schalte danach „Start bei Abstand d“ aus, um zufällige Starts zu sehen.",
  "help.walk.result":
    "Die Kette erreicht 0 aus Zustand j mit Wahrscheinlichkeit etwa (1/(k − 1))ʲ. Gemittelt über den zufälligen Start ergibt das pro Lauf q ≈ (k/(2(k − 1)))ⁿ, für 3-SAT (3/4)ⁿ. Mit t = c · (2(1 − 1/k))ⁿ Läufen ist die Laufzeit O*((4/3)ⁿ) für 3-SAT, die beste in diesem Kapitel.",

  "help.theory.what":
    "Vier Werkzeuge zu den Rechnungen des Kapitels. Alle Kurven sind exakt berechnet, die Flip-Simulation läuft wirklich.",
  "help.theory.visuals": `- **Blinder Flip und Klausel-Flip:** Warum lokale Suche falsche Klauseln benutzt. Ein blinder Flip verkleinert den Abstand d nur mit Wahrscheinlichkeit d/n, ein Flip aus einer falschen Klausel mit mindestens 1/k. Die Balken sind simulierte Häufigkeiten, die schwarzen Striche die exakten Werte.
- **δ-Kurven:** 2^h(δ) ist die Basis der Kugelgröße, k^δ die der Kosten von localsearch. 2^(1 − h(δ)) · k^δ ist die Basis von 5.2; das Minimum liegt bei δ = 1/(k + 1).
- **Restart-Kurve** (S. 106): exakte Wahrscheinlichkeit, dass die Markov-Kette nach genau s Schritten zum ersten Mal 0 erreicht. Lila sind die Schritte innerhalb eines Laufs der Länge L.
- **k-Tabelle:** Basis a (Laufzeit aⁿ) und Exponent b = log₂ a (Laufzeit 2^(bn)) für 5.2 und 5.4.`,
  "help.theory.experiment":
    "Stelle in der Restart-Kurve „zufällig“, n = 20 und L = n ein und lies q ab. Schalte auf L = 3n: q wächst nur um einen Faktor von etwa 1.6. Länger laufen lohnt sich kaum, neu starten schon.",

  "help.compare.what":
    "Der Vergleich gibt allen Algorithmen **dieselbe Formel** und zählt echte Auswertungen: naiv eine getestete Belegung, localsearch einen Aufruf, Schöning einen Schritt des Walks. Gestrichelt sind die exakten Worst-Case-Zahlen der Theorie. Gerechnet wird in einem Web Worker, die Oberfläche bleibt bedienbar.",
  "help.compare.controls": `- **Typ:** _unerfüllbar_ zeigt den schlimmsten Fall. Jedes Verfahren durchläuft seine ganze Suche, und die gemessenen Zahlen müssen exakt den Formeln entsprechen (✓ in der Tabelle). _Erfüllbar_ zeigt typische Läufe mit eingepflanzter Lösung, die meist viel früher fertig sind.
- **k, n von/bis/Schritt, m/n:** die Formelgröße. m/n ist die Klauseldichte; die Vorgabe ist die Erfüllbarkeitsschwelle (4.26 für k = 3).
- **Wiederholungen:** nur bei erfüllbaren Formeln. Pro n werden so viele verschiedene Formeln erzeugt; gezeigt werden Median und mittlere 50 %.
- **c, L, Code:** Parameter von 5.2/5.4, 5.4 und 5.3. δ ist fest 1/(k + 1).
- **n ≤ …** je Algorithmus: Größere n werden übersprungen.
- **Budget:** Höchstzahl an Auswertungen je Lauf. Wer mehr braucht, wird abgebrochen und markiert.
- **Stopp** bricht sofort ab; die bisherigen Ergebnisse bleiben stehen.`,
  "help.compare.visuals": `- **Diagramm:** Auswertungen über n mit logarithmischer y-Achse. Eine Gerade bedeutet exponentielles Wachstum, ihre Steigung ist die Basis. Durchgezogen = gemessen (Median), Band = mittlere 50 % der Wiederholungen, gestrichelt = Theorie, hohler Kreis = abgebrochen (am Budget gezeichnet). Fahre mit der Maus über das Diagramm, um die Zahlen zu sehen.
- **Tabelle:** gemessene Auswertungen und Flips, die Theorie (✓ = exakt getroffen), das Ergebnis und die Fehlerschranke.`,
  "help.compare.experiment":
    "Starte mit den Vorgaben (unerfüllbar, k = 3, n = 10 … 24). Prüfe in der Tabelle, dass jede Zeile ein ✓ hat. Suche dann im Diagramm die Kreuzungen: Bei n = 10 ist die naive Suche schneller als 5.2 und 5.4. Wechsle danach auf erfüllbar mit 9 Wiederholungen.",
  "help.compare.caveats": `- O* ignoriert Polynome und Konstanten und sagt nichts über ein einzelnes n. Die Reihenfolge der Theorie zeigt sich erst ab etwa n = 30.
- Unerfüllbare Formeln zeigen den schlimmsten Fall. Erfüllbare Formeln sind meist viel leichter, und die Ergebnisse hängen vom Seed ab.
- Laufzeit in Sekunden wird bewusst nicht gemessen: Sie hängt vom Rechner ab, die Zahl der Auswertungen nicht.`,
};
