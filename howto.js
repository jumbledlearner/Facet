// Works out the moves for the 3x3 beginner method, from wherever your cube is. The words and pictures are in the guide (the guide folder),
// and guide/live.js is what follows your cube along. This is just the brains of it.
(() => {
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
    AX = { R: [0, 1], L: [0, -1], U: [1, 1], D: [1, -1], F: [2, 1], B: [2, -1], x: [0, 1], y: [1, 1], z: [2, 1] };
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
      if ("xyz".includes(m) || q.p[ax] === s) P[at[key(rot(q.p, ax, s), rot(q.n, ax, s))]] = i;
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
    right: alg("U R U R' U' y L' U' L U"), // righty, turn the cube, lefty
    left: alg("U' L' U' L U y' R U R' U'"),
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
  window.howSolve = {
    S, N, FL, HOME, SIDES, CORN, YS, OTHER, at, key, spot, c, cen, turn, run, val, name, plan, ready, finished, fromFacelets, flipped, solved,
    petals, petal, armOk, cross, low, mid, yel, sideOk, placed, scramble,
  };
})();
