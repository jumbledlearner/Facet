// How to solve: the beginner method, step by step, following your own cube as you do it.
// three bits in here: the words for each stage (change those all you like), the part that works out the moves, and the page itself.
// index.html calls mountHowTo once and opens it from the More… menu
{
  // ========== the words ==========
  // n = the title, say = what it says while the demo plays, algs = the algs and at = which paragraph they go in front of,
  // go = when it's your turn, end = when you've done it, tip = the hint if you've not got a smart cube, count = the line that keeps score
  const T = [
    {
      n: "Before you start",
      say: [
        "Hold the cube yellow on top, green in front.",
        "Letters show which face to turn clockwise: R (Right), L (Left), U (Up/Top), D (Down/Bottom), F (Front), B (Back). Clockwise means as if you're looking straight at that face. An apostrophe (') means counter clockwise, 2 means turn twice.",
        "Tap one to see it turn.",
      ],
    },
    {
      n: "The Daisy",
      tip: "Turn the top to make room before you bring the next petal up, so you don't knock one out.",
      say: [
        "Let's make a daisy! Find the four white edge pieces and bring them around the yellow center.",
        "Edge pieces are the ones at the edge that aren't corners. They've got two colors, corners have three.",
      ],
      go: "Your turn! Get all four white petals around the yellow center.",
      end: ["That's a beautiful daisy!"],
      count: (st) => petals(st) + " of 4 petals",
    },
    {
      n: "The White Cross",
      tip: "If you have a white cross but the colors on the sides don't match their respective centers, you've almost certainly skipped a step somewhere.",
      say: [
        "Keeping yellow on top, have a look at the other color of any of your four petals.",
        "Turn the top layer until that color matches the center piece directly below it, then turn that face twice to bring the white edge down to the white center.",
        "Do this for each of your four petals.",
      ],
      go: "Your turn! Match each petal to its center and bring it down to the white face.",
      end: [
        "White cross complete!",
        "Have a look underneath your cube. You should now have a white cross with all four sides matching their centers.",
      ],
      count: (st) =>
        cross(st) +
        " of 4. " +
        [
          "Pick any white petal and look at its other color.",
          "Perfect! Three petals to go.",
          "Halfway there! Find your next matching center.",
          "Just one more petal to bring down.",
          "",
        ][cross(st)],
      under: 1,
    },
    {
      n: "White Corners",
      tip: "If a white corner is stuck in the bottom layer, hold it at the bottom right and perform the algorithm once to bring it back out.",
      at: 4,
      say: [
        "We're going to finish off the white layer now.",
        "Find a corner piece in the top layer with white on it. The other two colors tell you exactly where that corner belongs. For example, a white, red and green corner belongs between the white, red and green centers.",
        "Turn the top layer until the corner is directly above where it belongs, then hold the cube so that corner is at the top right of the face you're looking at.",
        "This is where we're going to introduce our first algorithm, which is really just a fancy word for a sequence of moves.",
        "Repeat this until the corner is in place. Depending on which way the white sticker is facing, you may need to do it a few times.",
      ],
      algs: [["", "R U R' U'"]],
      go: "Your turn! Put all four white corners in.",
      end: [
        "That's your entire first layer solved.",
        "Have a wee look around the cube and you'll see why matching those colors was important.",
      ],
      count: (st) => low(st) + " of 4 corners",
      under: 1,
    },
    {
      n: "The Middle Layer",
      tip: "If every edge in the top layer has yellow on it but your middle layer isn't solved, one or more of your edges are in the wrong place. Use either algorithm as appropriate to replace one with a yellow edge, freeing it up so you can put it where it belongs.",
      at: 3,
      say: [
        "With white still on the bottom, find an edge piece in the top layer that doesn't have yellow on it.",
        "Turn the top layer until the color facing you matches the center below it. You should have what looks like an upside down T.",
        "Now look at the color on top of that edge. Does it match the center to your left or your right?",
        "They're essentially mirror images of one another.",
      ],
      algs: [
        ["If it belongs on the right, use this algorithm.", "U R U' R' U' F' U F"],
        ["If it belongs on the left, use this one.", "U' L' U L U F U' F'"],
      ],
      go: "Your turn! Fill in the four middle edges.",
      end: ["That's two entire layers solved.", "You can probably see where we're going with this."],
      count: (st) => mid(st) + " of 4 edges",
    },
    {
      n: "The Yellow Cross",
      tip: "You might have yellow corners making all sorts of interesting shapes. Ignore them. We're only interested in the center and the four edges surrounding it.",
      at: 3,
      say: [
        "We're going to make another cross, although unfortunately there's no daisy this time.",
        "Looking at the yellow face and ignoring the corners entirely, you should have one of four things. A dot, an L shape, a straight line or, if you're particularly fortunate, a cross.",
        "We'll be using the same algorithm for all three unsolved cases.",
        "<b>Dot:</b> It doesn't matter which side is facing you.<br><b>L shape:</b> Hold it so the yellow edges are at 9 and 12 o'clock.<br><b>Line:</b> Hold it horizontally.<br><b>Cross:</b> You've managed to skip this stage entirely.",
        "Check which pattern you have after each execution and adjust accordingly.",
      ],
      algs: [["", "F R U R' U' F'"]],
      go: "Your turn! Keep going until there's a yellow cross.",
      end: [
        "That's your yellow cross.",
        "The colors around the sides might be a bit of a mess, so we'll sort those out next.",
      ],
      count: (st) => {
        const y = yel(st);
        return (
          "Right now it's " +
          (y.length === 4
            ? "a cross"
            : y.length === 0
              ? "a dot"
              : (y.includes("F") && y.includes("B")) || (y.includes("L") && y.includes("R"))
                ? "a line"
                : "an L shape")
        );
      },
    },
    {
      n: "Matching the Yellow Cross",
      tip: "If you've managed to get all four matching simply by turning the top layer, you can move straight on.",
      at: 3,
      say: [
        "Much like we did with the white cross, we want the colors on the sides of our yellow edges to match their respective centers.",
        "Turn the top layer until you have at least two matching.",
        "If the two matching edges are next to one another, hold the cube so they're at the back and on the right. If they're opposite one another, hold them at the front and back.",
        "If you started with two opposite edges matching, you'll need to find two adjacent matches and perform the algorithm again with those at the back and right.",
      ],
      algs: [["", "R U R' U R U2 R' U"]],
      go: "Your turn! Get all four sides matching.",
      end: ["Every single edge piece on your cube is now solved.", "That leaves us with four corners."],
      count: (st) => sideOk(st).length + " of 4 match",
    },
    {
      n: "Positioning the Yellow Corners",
      tip: "If none of your corners are in the correct position, perform the algorithm once from any side with yellow on top. You should then have one to work with.",
      at: 3,
      say: [
        "At this point we don't particularly care which way the yellow stickers are facing. We just want the corners in the right places.",
        "Have a look at each of your yellow corners and check whether its three colors match the three centers surrounding it. For example, if the yellow, red and blue corner is between the yellow, red and blue centers, it's in the correct position, regardless of which way it's twisted.",
        "Find a correctly positioned corner and hold it at the top right of the face you're looking at.",
        "Check your corners again. You may need to perform the algorithm a second time.",
      ],
      algs: [["", "U R U' L' U R' U' L"]],
      go: "Your turn! Get all four corners into position.",
      end: [
        "Every piece on your cube is now where it belongs.",
        "We just need to persuade a few of them to face the right way.",
      ],
      count: (st) => CORN.filter((k) => placed(st, k)).length + " of 4 corners in position",
    },
    {
      n: "Orienting the Yellow Corners",
      tip: "Seriously, ignore what's happening to the rest of the cube. It'll sort itself out as long as you finish each sequence and keep the same face towards you.",
      at: 4,
      say: [
        "Right, before we do anything else, there's something fairly important you should know.",
        "<b>Your cube is going to look like you've completely ruined it. You haven't.</b>",
        "Turn your cube upside down, so white is on top and yellow is on the bottom. The good news is you already know this algorithm, it's the same one you used for the white corners.",
        "Hold an unsolved yellow corner (a bottom corner where the yellow ISN'T facing down) at the bottom right of the face you're looking at and repeat it until the yellow sticker is facing down. DO NOT ROTATE THE CUBE YOU ARE SO CLOSE. Keep the same color facing you throughout this process.",
        "Make sure you finish all four moves, even if the yellow sticker is already facing down after the third.",
        "Once that's done, turn only the bottom layer to bring another unsolved corner into the same position and repeat the process.",
        "Once all four yellow stickers are facing down, turn the bottom layer to line everything up.",
      ],
      algs: [["", "R U R' U'"]],
      go: "Your turn! Remember, finish all four moves every time.",
      end: [
        "You've just solved a Rubik's Cube.",
        "Something that probably looked like an absolute impossibility a little while ago is now something you know how to do.",
        "Take a moment to appreciate that before you inevitably scramble it again.",
      ],
      count: (st) => {
        const f = flipped(st);
        return (
          CORN.filter((k) => (f ? c(st, "D" + k, "D") === "U" : c(st, "U" + k, "U") === "U")).length +
          " of 4 have yellow " +
          (f ? "facing down" : "on top")
        );
      },
    },
  ];

  // ========== working out the moves ==========

  // the cube is 54 stickers. st[i] says which home sticker is sitting at spot i right now
  const S = [],
    key = (p, n) => p + "|" + n,
    at = {};
  for (const x of [-1, 0, 1])
    for (const y of [-1, 0, 1])
      for (const z of [-1, 0, 1])
        [x, y, z].forEach((v, a) => {
          if (v) {
            const n = [0, 0, 0];
            n[a] = v;
            at[key([x, y, z], n)] = S.length;
            S.push({ p: [x, y, z], n });
          }
        });
  const N = { U: [0, 1, 0], D: [0, -1, 0], R: [1, 0, 0], L: [-1, 0, 0], F: [0, 0, 1], B: [0, 0, -1] },
    AX = { R: [0, 1], L: [0, -1], U: [1, 1], D: [1, -1], F: [2, 1], B: [2, -1], y: [1, 1], z: [2, 1] };
  const letter = (n) => Object.keys(N).find((k) => N[k] + "" === n + ""),
    FL = S.map((s) => letter(s.n));
  const add = (...a) => a.reduce((s, v) => s.map((x, i) => x + v[i]), [0, 0, 0]);
  const rot = (v, ax, s) => {
    const [a, b] = [
        [1, 2],
        [2, 0],
        [0, 1],
      ][ax],
      r = v.slice();
    r[a] = v[b] * s || 0;
    r[b] = -v[a] * s || 0;
    return r;
  };
  const PERM = {};
  for (const m in AX) {
    const [ax, s] = AX[m],
      P = S.map((_, i) => i);
    S.forEach((q, i) => {
      if (m === "y" || m === "z" || q.p[ax] === s) P[at[key(rot(q.p, ax, s), rot(q.n, ax, s))]] = i;
    });
    PERM[m] = P;
  }
  const val = (m) => (m[1] === "'" ? 3 : m[1] === "2" ? 2 : 1),
    name = (f, v) => f + ["", "", "2", "'"][v];
  const turn = (st, m) => {
    for (let k = val(m); k--;) st = PERM[m[0]].map((i) => st[i]);
    return st;
  };
  const run = (st, ms) => ms.reduce(turn, st),
    HOME = S.map((_, i) => i),
    alg = (a) => a.split(" ");
  // c(st,"UF","F") = the color letter on the F side of the piece at UF
  const spot = (pos, f) => at[key(add(...[...pos].map((k) => N[k])), N[f])],
    c = (st, pos, f) => FL[st[spot(pos, f)]],
    cen = (st, f) => c(st, f, f);
  const SIDES = ["F", "R", "B", "L"],
    CORN = ["FR", "RB", "BL", "LF"];
  const petal = (st, f) => c(st, "U" + f, "U") === "D",
    petals = (st) => SIDES.filter((f) => petal(st, f)).length;
  const armDown = (st, f) => c(st, "D" + f, "D") === "D",
    armOk = (st, f) => armDown(st, f) && c(st, "D" + f, f) === cen(st, f);
  const cross = (st) => SIDES.filter((f) => armOk(st, f)).length;
  const fits = (st, pos) => [...pos].every((f) => c(st, pos, f) === cen(st, f));
  const low = (st) => CORN.filter((k) => fits(st, "D" + k)).length,
    mid = (st) => CORN.filter((k) => fits(st, k)).length;
  const yel = (st) => SIDES.filter((f) => c(st, "U" + f, "U") === "U");
  const sideOk = (st) => SIDES.filter((f) => c(st, "U" + f, f) === cen(st, f));
  const placed = (st, k) => {
    const w = [...("U" + k)].map((f) => c(st, "U" + k, f)).sort() + "";
    return w === ["U", ...[...k].map((f) => cen(st, f))].sort() + "";
  };
  const solved = (st) => S.every((s, i) => FL[st[i]] === cen(st, letter(s.n)));
  const f2l = (st) => cross(st) === 4 && low(st) === 4 && mid(st) === 4;
  const ready = [
    null,
    (st) =>
      petals(st) === 4 || SIDES.filter((f) => petal(st, f)).length + SIDES.filter((f) => armDown(st, f)).length === 4,
    (st) => cross(st) === 4,
    (st) => cross(st) + low(st) === 8,
    f2l,
    (st) => f2l(st) && yel(st).length === 4,
    (st) => ready[5](st) && sideOk(st).length === 4,
    (st) => ready[6](st) && CORN.every((k) => placed(st, k)),
    solved,
  ];
  const finished = (st, s) => (s === 1 ? petals(st) === 4 : ready[s](st));

  // daisy: every way four white edges can sit, worked out backwards from the daisy
  const ES = S.map((s, i) => i).filter((i) => S[i].p.filter(Boolean).length === 2),
    whites = (st) => ES.reduce((m, i, b) => (FL[st[i]] === "D" ? m | (1 << b) : m), 0);
  const eb = {};
  ES.forEach((i, b) => (eb[i] = b));
  const FACES = ["U", "R", "F", "L", "B", "D"],
    ALL = FACES.flatMap((f) => [f, f + "'", f + "2"]);
  const goes = {};
  for (const m of ALL) {
    const st = turn(HOME, m);
    goes[m] = [];
    ES.forEach((i, b) => (goes[m][eb[st[i]]] = b));
  }
  const shift = (w, m) => {
    let r = 0;
    for (let b = 0; b < 24; b++) if ((w >> b) & 1) r |= 1 << goes[m][b];
    return r;
  };
  const far = new Map();
  {
    const g = ES.reduce((m, i, b) => (S[i].n[1] === 1 ? m | (1 << b) : m), 0);
    far.set(g, 0);
    let q = [g];
    while (q.length) {
      const n = [];
      for (const w of q)
        for (const m of ALL) {
          const t = shift(w, m);
          if (!far.has(t)) {
            far.set(t, far.get(w) + 1);
            n.push(t);
          }
        }
      q = n;
    }
  }

  const STUCK =
    "Every edge in the top layer has yellow on it but your middle layer isn't solved, so one or more of your edges are in the wrong place. Use either algorithm as appropriate to replace one with a yellow edge, freeing it up so you can put it where it belongs.";
  const flipped = (st) => FL[st[at[key(N.U, N.U)]]] === "D";
  const DS = [[], ["D"], ["D'"], ["D2"]];
  const US = [[], ["U"], ["U'"], ["U2"]],
    YS = [[], ["y"], ["y'"], ["y2"]];
  // smallest top turn + cube turn that makes the test true
  function line(st, test, us = US, ys = YS) {
    let best = null;
    us.forEach((u, i) =>
      ys.forEach((y, k) => {
        const t = run(st, [...u, ...y]),
          v = test(t);
        if (v) {
          const cost = (i ? 1 : 0) + (i > 2 ? 0.5 : 0) + (k ? 1.2 : 0) + (k > 2 ? 0.5 : 0);
          if (!best || cost < best.cost) best = { u, y, v, cost };
        }
      }),
    );
    return best;
  }
  const A = {
    sexy: alg("R U R' U'"),
    right: alg("U R U' R' U' F' U F"),
    left: alg("U' L' U L U F U' F'"),
    oll: alg("F R U R' U' F'"),
    sune: alg("R U R' U R U2 R' U"),
    nik: alg("U R U' L' U R' U' L"),
  };

  // each solver adds moves with a hint for each one. g = which piece it's on, so the moves show one piece at a time
  function solve(st, s) {
    const out = [];
    let g = 0;
    const go = (ms, h) => {
      for (const m of ms) {
        out.push({ m, h, g });
        st = turn(st, m);
      }
    };
    let guard = 0;
    while (!finished(st, s) && guard++ < 40) {
      g++;
      if (s === 1) {
        let w = whites(st);
        const n0 = petals(st);
        do {
          const m = ALL.find((m) => far.get(shift(w, m)) < far.get(w));
          go(
            [m],
            m[0] === "U"
              ? "Turn the top so there's an empty spot, ready for the next petal."
              : "Look for a white edge that isn't on top yet, and turn its side to bring it up.",
          );
          w = whites(st);
        } while (petals(st) <= n0 && petals(st) < 4);
      }
      if (s === 2) {
        let hit = null;
        for (const u of US) {
          const t = run(st, u),
            f = SIDES.find((f) => petal(t, f) && c(t, "U" + f, f) === cen(t, f));
          if (f) {
            hit = { u, f };
            break;
          }
        }
        if (hit) {
          go(hit.u, "Turn the top layer until the highlighted edge matches its center.");
          go([hit.f + "2"], "They're lined up! Turn this face twice.");
        } else {
          const f = SIDES.find((f) => armDown(st, f) && !armOk(st, f) && !petal(st, f));
          if (f)
            go(
              [f + "2"],
              SIDES.every((f) => armDown(st, f))
                ? "If you have a white cross but the colors on the sides don't match their respective centers, you've almost certainly skipped a step somewhere. Turn this face twice to bring that edge back up."
                : "The white side looks right, but the other color doesn't match its center. Turn the top until there's no petal above it, then turn this face twice to bring the edge back up.",
            );
          else for (const x of solve(st, 1)) go([x.m], x.h);
        }
      }
      if (s === 3) {
        const b = line(
          st,
          (t) =>
            ["U", "F", "R"].some((f) => c(t, "UFR", f) === "D") &&
            ["U", "F", "R"].map((f) => c(t, "UFR", f)).sort() + "" === ["D", cen(t, "F"), cen(t, "R")].sort() + "",
        );
        if (b) {
          go(
            b.u,
            "Find a white corner on top and turn the top until it's above its spot, between its two matching centers.",
          );
          go(b.y, "Turn the whole cube so that corner's at the front right. Keep yellow on top.");
          do
            go(
              A.sexy,
              "It's above its spot! Keep doing R U R' U' until it drops in the right way round. The cross looks broken partway through, that's fine.",
            );
          while (!fits(st, "DFR"));
        } else {
          go(
            line(st, (t) => !fits(t, "DFR"), [[]]).y,
            "A white corner is stuck in the bottom layer. Hold it at the bottom right.",
          );
          go(
            A.sexy,
            "If a white corner is stuck in the bottom layer, hold it at the bottom right and perform the algorithm once to bring it back out.",
          );
        }
      }
      if (s === 4) {
        const b = line(
          st,
          (t) =>
            c(t, "UF", "F") === cen(t, "F") &&
            c(t, "UF", "U") !== "U" &&
            (c(t, "UF", "U") === cen(t, "R") ? "right" : "left"),
        );
        if (b) {
          go(
            b.u,
            "Find an edge on top with no yellow on it, and turn the top until its side matches the center below.",
          );
          go(b.y, "Turn the whole cube so that edge is facing you.");
          go(
            A[b.v],
            b.v === "right"
              ? "The color on top matches the right side, so it goes to the right."
              : "The color on top matches the left side, so it goes to the left.",
          );
        } else {
          go(line(st, (t) => !fits(t, "FR"), [[]]).y, STUCK);
          go(A.right, STUCK);
        }
      }
      if (s === 5) {
        const y = yel(st);
        if (y.length === 2) {
          const L = !(y.includes("F") && y.includes("B")) && !(y.includes("L") && y.includes("R"));
          go(
            line(
              st,
              (t) => {
                const q = yel(t);
                return L ? q.includes("B") && q.includes("L") : q.includes("L") && q.includes("R");
              },
              US,
              [[]],
            ).u,
            L
              ? "That's an L shape. Turn the top until the yellow edges are at 9 and 12 o'clock."
              : "That's a line. Turn the top until it's horizontal.",
          );
        }
        go(
          A.oll,
          "You might have yellow corners making all sorts of interesting shapes. Ignore them. We're only interested in the center and the four edges surrounding it.",
        );
      }
      if (s === 6) {
        const all = line(st, (t) => sideOk(t).length === 4, US, [[]]);
        if (all) {
          go(all.u, "You've got all four matching simply by turning the top layer, so you can move straight on.");
          continue;
        }
        const b = line(st, (t) => {
          const q = sideOk(t);
          return q.length === 2 && q.includes("B") && q.includes("R");
        });
        if (b) {
          go(b.u, "Turn the top until two edges next to each other match their centers.");
          go(b.y, "Turn the whole cube so the matching ones are at the back and the right.");
          go(A.sune, "Now do R U R' U R U2 R' U.");
        } else {
          const o = line(st, (t) => {
            const q = sideOk(t);
            return q.length === 2 && q.includes("F") && q.includes("B");
          });
          go([...o.u, ...o.y], "The matching ones are opposite one another, so hold them at the front and back.");
          go(A.sune, "Do it once like this, then look for two next to one another and do it again.");
        }
      }
      if (s === 7) {
        const b = line(st, (t) => placed(t, "FR"), [[]]);
        if (b) {
          go(b.y, "One corner's in the right spot. Turn the whole cube so it's at the front right.");
          go(A.nik, "Keep that corner at the front right and do U R U' L' U R' U' L.");
        } else
          go(
            A.nik,
            "None of your corners are in the correct position, so perform the algorithm once from any side with yellow on top. You should then have one to work with.",
          );
      }
      if (s === 8) {
        const FLIP =
            "Turn your cube upside down, so white is on top and yellow is on the bottom. Keep the same color facing you.",
          MESS =
            "Seriously, ignore what's happening to the rest of the cube. It'll sort itself out as long as you finish each sequence and keep the same face towards you.";
        if (!flipped(st)) go(["z2"], FLIP);
        const down = (t) => c(t, "DFR", "D") === "U";
        if (down(st)) {
          const b = line(st, (t) => !down(t), [[]]);
          if (b)
            go(
              b.y,
              "Turn the whole cube so an unsolved corner, one where the yellow isn't facing down, is at the bottom right.",
            );
        }
        for (let k = 0; k < 4; k++) {
          while (!down(st)) {
            // the flip and the first corner go together, so you see the alg as well
            if (out.length && !"yz".includes(out.at(-1).m[0])) g++;
            do go(A.sexy, MESS);
            while (!down(st));
          }
          const n = line(st, (t) => !down(t), DS, [[]]);
          if (!n) break;
          g++;
          go(n.u, "Turn only the bottom layer to bring the next unsolved corner over. DO NOT ROTATE THE CUBE!");
        }
        const e = line(st, solved, DS, [[]]);
        if (e) go(e.u, "All four yellow stickers are facing down. Turn the bottom layer to line everything up.");
      }
    }
    return out;
  }
  // everything needed to finish stage s, going back to fix earlier stages first if they've come undone
  function plan(st, s) {
    let out = [];
    const add = (p) => {
      out = out.concat(p);
      st = run(
        st,
        p.map((x) => x.m),
      );
    };
    if (flipped(st)) {
      if (s === 8 && (solved(st) || ready[7](turn(st, "z2")))) return solve(st, 8);
      add([{ m: "z2", h: "Turn your cube back the right way up, with yellow on top.", g: 1 }]);
    }
    for (let k = 1; k <= s; k++) {
      if (k === s ? finished(st, k) : ready[k](st) || (k === 1 && cross(st) === 4)) continue;
      add(solve(st, k).map((x) => ({ ...x, g: k * 100 + x.g })));
    }
    return out;
  }
  function scramble(rand = Math.random, n = 22) {
    let st = HOME,
      l = "";
    for (; n--;) {
      let f;
      do f = FACES[(rand() * 6) | 0];
      while (f === l);
      l = f;
      st = turn(st, name(f, 1 + ((rand() * 3) | 0)));
    }
    return st;
  }

  // ---------- the page itself ----------
  window.mountHowTo = function ({ $, mk, look, colors, connected, facelets, grip, celebrate, goTo, onClose }) {
    const how = mk(
      "div",
      { class: "ccheck howto", hidden: "", role: "dialog", "aria-modal": "true", "aria-labelledby": "howT" },
      `<div class="box">
      <div class="howhd"><span id="howN"></span><button class="btn icon" id="howClose" aria-label="Close">✕</button></div>
      <div class="howbars" id="howBars"></div>
      <div class="howgrid">
        <div class="howview"><div class="stage3d howst"><div class="cube toon" id="howCube"></div></div></div>
        <div class="howtalk">
          <h2 id="howT"></h2>
          <div id="howP" aria-live="polite"></div>
          <div id="howAlgs"></div>
          <p id="howCount"></p>
          <p id="howHint" aria-live="polite" hidden></p>
          <div id="howMoves" hidden></div>
          <div class="acts">
            <button class="btn pri" id="howGo">My turn</button>
            <button class="btn" id="howAsk">Give me a hint</button>
            <button class="btn" id="howShow">Show me what to do</button>
            <button class="btn" id="howRead">Read it again</button>
            <button class="btn" id="howAgain">Replay demo</button>
            <button class="btn pri" id="howDone">Done it</button>
            <button class="btn pri" id="howNext"></button>
            <button class="btn howfin" id="howCfop">Learn CFOP</button>
            <button class="btn howfin" id="howTimer">Go to timer</button>
          </div>
        </div>
      </div>
    </div>`,
    );
    document.body.append(how);

    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const wait = (ms) => new Promise((r) => setTimeout(r, ms));
    let mine = HOME, // your cube right now
      shown = HOME, // the cube on screen. same as yours, unless a demo's playing
      stage = 0, // 0 is the page about the letters
      phase = "demo", // demo, turn (your go) or done
      queue = [], // the moves left to finish this stage
      trail = [], // the ones you've done for this piece, shown in green
      token = 0, // goes up whenever something new starts, so an old demo knows to stop
      playing = 0, // Show me what to do: 1 = first time through, 2 = second
      showing = false, // are the moves up on screen?
      reading = false,
      dark = false, // edges lesson: only the first bit of the daisy demo lights up all 12
      letter = "";

    // ---------- the cube on screen ----------
    // same tiles as the live cube, so it keeps your cube look and sticker colors
    const cubeEl = $("howCube"),
      tiles = [], // the colored tile at each spot
      cubies = [];
    const FACE_TURN = {
      U: "rotateX(90deg)",
      D: "rotateX(-90deg)",
      F: "",
      B: "rotateY(180deg)",
      R: "rotateY(90deg)",
      L: "rotateY(-90deg)",
    };
    const COLOR = { U: "Y", D: "W", F: "G", B: "B", R: "O", L: "R" }; // yellow on top, green in front
    for (const x of [-1, 0, 1])
      for (const y of [-1, 0, 1])
        for (const z of [-1, 0, 1]) {
          const p = [x, y, z],
            el = mk("div", { class: "cubie" });
          for (const f in N) {
            const face = mk("div", { class: "face" });
            face.style.transform = FACE_TURN[f] + " translateZ(calc(var(--s) / 2))";
            const i = at[key(p, N[f])];
            if (i !== undefined) {
              tiles[i] = mk("b", p.filter(Boolean).length === 1 ? { class: "ctr" } : {});
              face.append(tiles[i]);
            }
            el.append(face);
          }
          cubeEl.append(el);
          cubies.push({ p, el });
        }
    const place = (c, spin = "") =>
      (c.el.style.transform = `${spin} translate3d(calc(var(--s) * ${c.p[0]}), calc(var(--s) * ${-c.p[1]}), calc(var(--s) * ${c.p[2]}))`);
    cubies.forEach((c) => place(c));

    // how brightly each sticker shows: 1 = the bits this step's about, close to 0 = ignore it
    function weight(h) {
      const { p, n } = S[h],
        kind = p.filter(Boolean).length, // 1 center, 2 edge, 3 corner
        f = FL[h],
        y = p[1];
      if (stage === 0 || stage === 8 || (phase === "done" && stage > 7)) return 1;
      if (kind === 1) return f === "U" ? 1 : stage === 1 ? 0.3 : 1;
      if (stage === 1) return kind === 2 && (y === -1 || dark) ? 1 : 0.06;
      if (stage === 2) return kind === 2 && y === -1 ? 1 : 0.06;
      if (stage === 3) return y === -1 ? (kind === 3 ? 1 : 0.8) : 0.06;
      if (stage === 4) return y === -1 ? 0.7 : y === 0 ? 1 : 0.06;
      if (y < 1) return 0.6;
      if (stage === 5) return kind === 2 ? (f === "U" ? 1 : 0.2) : 0.06;
      if (stage === 6) return kind === 2 ? 1 : 0.06;
      return kind === 3 ? 1 : 0.7;
    }
    // pieces that are lined up with where they go light up, along with the centers they match
    function glowing(st) {
      const o = new Set(),
        put = (pos, fs) => {
          for (const f of fs) o.add(spot(pos, f));
        };
      if (phase === "done" || flipped(st)) return o;
      if (stage === 2)
        for (const f of SIDES)
          if (petal(st, f) && c(st, "U" + f, f) === cen(st, f)) {
            put("U" + f, [f]);
            put(f, [f]);
          }
      if (stage === 3)
        for (const k of CORN) {
          const has = ["U", ...k].map((f) => c(st, "U" + k, f));
          if (has.includes("D") && has.sort() + "" === ["D", ...[...k].map((f) => cen(st, f))].sort() + "") {
            put("U" + k, ["U", ...k]);
            for (const f of k) put(f, [f]);
          }
        }
      if (stage === 4)
        for (const f of SIDES)
          if (c(st, "U" + f, "U") !== "U" && c(st, "U" + f, f) === cen(st, f)) {
            put("U" + f, ["U", f]);
            put(f, [f]);
          }
      if (stage === 6)
        for (const f of sideOk(st)) {
          put("U" + f, [f]);
          put(f, [f]);
        }
      if (stage === 7) for (const k of CORN) if (placed(st, k)) put("U" + k, ["U", ...k]);
      return o;
    }
    function paintCube() {
      const lit = glowing(shown);
      tiles.forEach((b, i) => {
        const h = shown[i],
          name = COLOR[FL[h]],
          w = Math.round(weight(h) * 100);
        b.style.background = `color-mix(in srgb, var(--c-${name}, ${colors[name]}) ${w}%, var(--howdim))`;
        b.classList.toggle("howlit", lit.has(i));
      });
    }
    // nearly straight on, so "the color facing you" can only mean one side. a wee bit more to the right when the moves need it
    function view(under) {
      const upside = flipped(shown) || under;
      cubeEl.style.transform = `rotateX(${upside ? 24 : -24}deg) rotateY(${[0, 3, 8].includes(stage) ? -20 : -12}deg)`;
    }
    let turning = 0;
    function show(st) {
      turning++;
      waiting.length = 0;
      shown = st;
      cubies.forEach((c) => place(c));
      paintCube();
    }
    // play one turn on screen
    function animate(m, ms) {
      return new Promise((done) => {
        const me = ++turning,
          v = val(m),
          quarter = v === 3 ? -1 : v,
          [ax, s] = AX[m[0]],
          whole = m[0] === "y" || m[0] === "z",
          end = quarter * 90 * (ax === 1 ? -s : s),
          moving = cubies.filter((c) => whole || c.p[ax] === s),
          t0 = performance.now(),
          dur = still ? 0 : ms * (v === 2 ? 1.5 : 1);
        const step = (now) => {
          if (me !== turning) return done(false); // something else took over
          const k = dur ? Math.min(1, Math.max(0, (now - t0) / dur)) : 1;
          if (k < 1) {
            const spin = `rotate${"XYZ"[ax]}(${end * k * k * (3 - 2 * k)}deg)`;
            moving.forEach((c) => place(c, spin));
            requestAnimationFrame(step);
          } else {
            shown = turn(shown, m);
            moving.forEach((c) => place(c));
            paintCube();
            if (m[0] === "z") view();
            done(true);
          }
        };
        step(t0);
      });
    }
    // your own turns. they queue up, and if you're miles ahead the picture just jumps to where you are
    const waiting = [];
    let running = false;
    async function follow(m) {
      waiting.push(m);
      if (running) return;
      running = true;
      while (waiting.length) {
        if (waiting.length > 4) {
          show(mine);
          view();
          break;
        }
        await animate(waiting.shift(), 170 / (1 + waiting.length));
      }
      running = false;
    }

    // ---------- your real cube ----------
    // FaceT's letters count from white on top, these pages have yellow on top
    const OTHER = { U: "D", D: "U", R: "L", L: "R", F: "F", B: "B" };
    function fromFacelets(f) {
      const st = [],
        order = "URFDLB",
        // which spot each of the 54 letters is, written out for white on top: row and column to x, y, z
        spots = {
          U: (r, k) => [k - 1, 1, r - 1],
          R: (r, k) => [1, 1 - r, 1 - k],
          F: (r, k) => [k - 1, 1 - r, 1],
          D: (r, k) => [k - 1, -1, 1 - r],
          L: (r, k) => [-1, 1 - r, k - 1],
          B: (r, k) => [1 - k, 1 - r, -1],
        },
        pieces = {};
      [...f].forEach((color, i) => {
        const face = order[(i / 9) | 0],
          [x, y, z] = spots[face](((i % 9) / 3) | 0, i % 3),
          p = [-x, -y, z]; // flipped over, so yellow's on top
        (pieces[p] ||= []).push({ p, n: N[OTHER[face]], h: OTHER[color] });
      });
      for (const list of Object.values(pieces)) {
        const home = add(...list.map((q) => N[q.h]));
        for (const q of list) st[at[key(q.p, q.n)]] = at[key(home, N[q.h])];
      }
      return st.length === 54 && !st.includes(undefined) ? st : null;
    }
    const whereIs = (st, h) => Object.keys(N).find((f) => cen(st, f) === h); // which side a center's on
    // turn the whole picture until it matches how you're holding it (gyro cubes only)
    function gripTurn(st) {
      const G = grip();
      if (!G) return null;
      const facing = (row) => {
        for (const f in N)
          if (Math.round(G[row * 3] * N[f][0] + G[row * 3 + 1] * N[f][1] + G[row * 3 + 2] * N[f][2]) === 1)
            return OTHER[f];
      };
      const top = facing(1),
        front = facing(2);
      if (top !== "U" && top !== "D") return null; // on its side, you're just looking round it
      for (const flip of [[], ["z2"]])
        for (const y of YS) {
          const t = run(st, [...flip, ...y]);
          if (cen(t, "U") === top && cen(t, "F") === front) return [...flip, ...y];
        }
      return null;
    }
    window.howGrip = () => {
      if (how.hidden || stage === 0) return;
      const ms = gripTurn(mine);
      if (ms && ms.length) for (const m of ms) step(m);
    };
    // a turn from your real cube
    window.howMove = (face, prime) => {
      if (how.hidden) return false;
      const h = OTHER[face],
        tick = prime ? "'" : "";
      if (stage === 0) {
        mine = turn(mine, whereIs(mine, h) + tick);
        return true;
      }
      if (phase === "demo") myTurn();
      // no gyro means it can't tell when you turn the whole cube. so if it's waiting for that, and your turn only makes sense
      // after it, then you must have done it
      if (!grip()) {
        let after = mine,
          k = 0;
        while (queue[k] && "yz".includes(queue[k].m[0])) after = turn(after, queue[k++].m);
        if (k && queue[k] && queue[k].m[0] === whereIs(after, h)) for (const x of queue.slice(0, k)) step(x.m);
      }
      step(whereIs(mine, h) + tick);
      return true;
    };
    // something moved: update your cube, then see if it was the move we wanted
    function step(m) {
      if (playing) stopShow();
      mine = turn(mine, m);
      follow(m);
      if (phase !== "turn") return paint();
      const q = queue[0];
      if (q && q.m[0] === m[0]) {
        const left = (val(q.m) - val(m) + 4) % 4;
        if (!left) {
          queue.shift();
          if (!trail.length || trail[0].g === q.g) trail.push(q);
          else trail = [q];
        } else
          queue[0] = {
            ...q,
            m: name(m[0], left),
            h: val(q.m) === 2 && !"Uyz".includes(m[0]) ? "One more turn in the same direction." : q.h,
          };
      } else if (stage === 1 || (stage === 2 && "Uy".includes(m[0])) || queue.filter((x) => x.back).length > 4) {
        // easier to just work it out again from here
        queue = plan(mine, stage);
        trail = [];
      } else
        queue.unshift({
          m: name(m[0], 4 - val(m)),
          g: q ? q.g : 0,
          back: 1,
          h: "yz".includes(m[0])
            ? "You've turned the whole cube. Turn it back and carry on from there."
            : stage === 2
              ? "You've moved one of your solved edges. Let's put it back."
              : "That turn went off track. Turn it back and carry on from there.",
        });
      if (queue[0] && trail[0] && trail[0].g !== queue[0].g) {
        trail = [];
        showing = false;
      }
      $("howHint").hidden = true;
      if (!check()) {
        if (!queue.length) queue = plan(mine, stage);
        paint();
      }
    }
    function check() {
      if (phase !== "turn" || !finished(mine, stage)) return false;
      finish();
      return true;
    }
    function finish() {
      phase = "done";
      token++;
      playing = 0;
      paint();
      setTimeout(() => {
        if (phase !== "done" || how.hidden) return;
        paintCube();
        if (T[stage].under) view(true);
        celebrate(how.querySelector(".howst"));
      }, 350);
      how.querySelector(".box").scrollTo(0, 0);
    }

    // ---------- demos ----------
    // each stage has its own example, always the same one. it looks for a scramble that shows the step off without going on forever
    const examples = {};
    function example(s) {
      if (examples[s]) return examples[s];
      let seed = s * 977 + 5;
      const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
      for (let i = 0; i < 800; i++) {
        let start = scramble(rand);
        if (s > 1)
          start = run(
            start,
            plan(start, s - 1).map((x) => x.m),
          );
        let ms = plan(start, s);
        if (!ms.length) continue;
        if (s === 3 || s === 4) ms = ms.filter((x) => x.g === ms[0].g); // one piece is plenty for these two
        const n = ms.length,
          good = {
            1: () => n >= 5 && n <= 8 && petals(start) === 0,
            2: () => n === 7,
            3: () => n > 4 && n < 16,
            4: () => n > 8 && n < 11,
            5: () => yel(start).length === 2 && n > 12,
            6: () => n > 8 && n < 12,
            7: () => n > 7 && n < 12,
            8: () => n < 30,
          }[s]();
        if (good) return (examples[s] = { start, ms });
      }
    }
    const LETTERS = ["R", "L", "U", "D", "F", "B"];
    async function begin(s) {
      const me = ++token,
        live = () => me === token && !how.hidden;
      stage = s;
      phase = "demo";
      showing = reading = false;
      playing = 0;
      trail = [];
      queue = [];
      letter = "";
      dark = s === 1;
      $("howHint").hidden = true;
      how.querySelector(".box").scrollTo(0, 0);
      if (s === 0) {
        show(HOME);
        view();
        paint();
        return;
      }
      const ex = example(s);
      show(ex.start);
      view();
      paint();
      await wait(s === 1 ? 3600 : 2600);
      if (!live()) return;
      if (dark) {
        dark = false;
        paintCube();
        await wait(1600);
        if (!live()) return;
      }
      for (const x of ex.ms) {
        if (!(await animate(x.m, 430)) || !live()) return;
        await wait(130);
        if (!live()) return;
      }
      if (T[s].under) view(true);
      // and then it stays put till you tap My turn, so there's time to read
    }
    function myTurn() {
      token++;
      phase = "turn";
      dark = false;
      if (connected()) {
        queue = plan(mine, stage);
        show(mine);
      } else {
        // no smart cube: it can't see yours, so it keeps to the example
        queue = example(stage).ms.slice();
        show(example(stage).start);
      }
      trail = [];
      view();
      if (!(connected() && check())) paint();
    }
    // Show me what to do: plays this piece's moves twice, then puts the cube back how you had it
    async function showMe() {
      const me = ++token,
        live = () => me === token && phase === "turn" && !how.hidden;
      const from = connected() ? mine : example(stage).start;
      if (!queue.length) return;
      showing = true;
      const ms = queue.filter((x) => x.g === queue[0].g || !connected());
      show(from);
      for (playing = 1; playing < 3; playing++) {
        paint();
        await wait(500);
        for (let i = 0; i < ms.length; i++) {
          if (!live()) return;
          [...$("howMoves").children].forEach((b, k) => b.classList.toggle("next", k === i + trail.length));
          if (!(await animate(ms[i].m, 430)) || !live()) return;
          await wait(130);
        }
        if (!live()) return;
        await wait(800);
        if (!live()) return;
        show(from);
        view();
      }
      playing = 0;
      paint();
    }
    function stopShow() {
      token++;
      playing = 0;
      show(connected() ? mine : example(stage).start);
      view();
      paint();
    }

    // ---------- drawing the page ----------
    const nice = (m) =>
      ({ y: "Whole cube ←", "y'": "Whole cube →", y2: "Whole cube, half turn", z2: "Flip it upside down" })[m] || m;
    function paint() {
      const t = T[stage],
        demo = phase === "demo",
        mineNow = phase === "turn",
        done = phase === "done",
        cube = connected(),
        words = demo || (mineNow && reading);
      $("howN").textContent = stage ? `How to solve · Stage ${stage} of 8` : "How to solve";
      $("howT").textContent = done && stage === 8 ? "Congratulations!" : t.n;
      $("howBars").innerHTML = T.map(
        (x, i) =>
          `<button data-s="${i}" class="${i === stage ? "now" : i < stage ? "was" : ""}" aria-label="${x.n}" title="${x.n}"><i></i></button>`,
      ).join("");
      const algs = (t.algs || []).map((a) => `<div>${a[0]}<strong>${a[1]}</strong></div>`).join(""),
        place = t.algs ? (t.at ?? t.say.length) : -1,
        lines = words ? t.say : mineNow ? [t.go] : t.end;
      $("howP").innerHTML =
        lines
          .map((x, i) => (words && i === place ? algs : "") + `<p>${done && !i ? `<strong>${x}</strong>` : x}</p>`)
          .join("") +
        (words && place === t.say.length ? algs : "") +
        (stage === 0
          ? `<div class="howkeys">${LETTERS.flatMap((l) => [l, l + "'", l + "2"])
              .map((l) => `<button class="btn ${l === letter ? "pri" : ""}" data-l="${l}">${l}</button>`)
              .join("")}</div>`
          : "");
      $("howAlgs").innerHTML = mineNow && !words ? algs : "";
      $("howCount").textContent = !mineNow
        ? ""
        : playing
          ? `Watch the cube, ${playing === 1 ? "first" : "second"} time of two`
          : !cube
            ? ""
            : solved(mine) && stage < 8
              ? "Your cube's solved, so give it a good scramble first."
              : t.count(mine);
      $("howCount").hidden = !$("howCount").textContent;
      const moves = $("howMoves");
      moves.hidden = !(mineNow && showing && queue.length);
      if (!moves.hidden) {
        const g0 = queue[0].g,
          list = queue.filter((x) => x.g === g0 || !cube);
        moves.innerHTML =
          trail.map((x) => `<b class="done">${nice(x.m)}</b>`).join("") +
          list.map((x, i) => `<b class="${!i && cube && !playing ? "next" : ""}">${nice(x.m)}</b>`).join("");
      }
      const on = (id, yes) => ($(id).hidden = !yes);
      on("howGo", demo && stage > 0);
      on("howAsk", mineNow);
      on("howShow", mineNow);
      on("howRead", mineNow);
      on("howAgain", stage > 0 && !demo);
      on("howDone", mineNow && !cube);
      on("howNext", done || stage === 0);
      for (const b of how.querySelectorAll(".howfin")) b.hidden = !(done && stage === 8);
      $("howShow").textContent = playing ? "Stop, I've got it" : showing ? "Show me again" : "Show me what to do";
      $("howRead").textContent = reading ? "Hide the words" : "Read it again";
      $("howNext").textContent =
        stage < 8 ? `${stage ? "Continue to" : "Start with"} ${T[stage + 1].n} →` : "Solve another";
      if (!playing) paintCube();
    }
    $("howBars").onclick = (e) => {
      const b = e.target.closest("[data-s]");
      if (b) begin(+b.dataset.s);
    };
    $("howP").onclick = async (e) => {
      const b = e.target.closest("[data-l]");
      if (!b) return;
      const me = ++token;
      letter = b.dataset.l;
      show(HOME);
      paint();
      if (!(await animate(letter, 600)) || me !== token) return;
      await wait(1100);
      if (me === token && stage === 0) show(HOME);
    };
    $("howGo").onclick = myTurn;
    $("howAsk").onclick = () => {
      $("howHint").textContent = connected() && queue[0] ? queue[0].h : T[stage].tip;
      $("howHint").hidden = false;
    };
    $("howShow").onclick = () => (playing ? stopShow() : showMe());
    $("howRead").onclick = () => {
      reading = !reading;
      paint();
    };
    $("howAgain").onclick = () => begin(stage);
    $("howDone").onclick = finish;
    $("howNext").onclick = () => begin(stage < 8 ? stage + 1 : 1);
    $("howCfop").onclick = () => {
      close();
      goTo("train");
    };
    $("howTimer").onclick = () => {
      close();
      goTo("solve");
    };
    function close() {
      how.hidden = true;
      token++;
      onClose();
    }
    $("howClose").onclick = close;
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !how.hidden) close();
    });

    // your cube told us where it really is (just connected, or a turn got missed)
    function readCube() {
      if (!connected()) return false;
      const st = fromFacelets(facelets());
      if (!st) return false;
      // keep the picture the way round it was, only the pieces change
      let t = st;
      const g = gripTurn(st);
      if (g) t = run(st, g);
      else
        for (const flip of [[], ["z2"]])
          for (const y of YS) {
            const r = run(st, [...flip, ...y]);
            if (cen(r, "U") === cen(mine, "U") && cen(r, "F") === cen(mine, "F")) t = r;
          }
      mine = t;
      return true;
    }
    window.howState = () => {
      if (how.hidden) return false;
      const was = mine.join();
      readCube();
      if (mine.join() !== was && phase === "turn" && !playing) {
        queue = plan(mine, stage);
        trail = [];
        show(mine);
        view();
        if (!check()) paint();
      }
      return true;
    };
    return {
      open() {
        look(cubeEl);
        mine = HOME;
        readCube();
        how.hidden = false;
        begin(0);
        $("howNext").focus();
      },
      // for the cube connecting or dropping while it's open
      refresh() {
        if (how.hidden) return;
        if (connected()) readCube();
        if (phase === "turn") myTurn();
        else paint();
      },
      isOpen: () => !how.hidden,
    };
  };
}
