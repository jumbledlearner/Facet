// The 2x2. How it's stored, reading it from a smart 2x2, and working out Ortega: one side, then the top, then both layers.
// the timer (index.html) and the guides (guide/live.js) both use this. nothing in here touches the 3x3
(() => {
  // 24 stickers. st[i] says which home sticker is sitting at spot i. yellow on top, green in front, same as the guides
  const N = { U: [0, 1, 0], D: [0, -1, 0], R: [1, 0, 0], L: [-1, 0, 0], F: [0, 0, 1], B: [0, 0, -1] },
    FACES = Object.keys(N),
    S = [],
    at = {},
    key = (p, n) => p + "|" + n;
  for (const x of [-1, 1])
    for (const y of [-1, 1])
      for (const z of [-1, 1])
        [x, y, z].forEach((v, a) => {
          const n = [0, 0, 0];
          n[a] = v;
          at[key([x, y, z], n)] = S.length;
          S.push({ p: [x, y, z], n });
        });
  const letter = (n) => FACES.find((k) => N[k] + "" === n + ""),
    FL = S.map((s) => letter(s.n)),
    HOME = S.map((_, i) => i);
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
  const AX = { R: [0, 1], L: [0, -1], U: [1, 1], D: [1, -1], F: [2, 1], B: [2, -1], x: [0, 1], y: [1, 1], z: [2, 1] },
    PERM = {};
  for (const m in AX) {
    const [ax, s] = AX[m],
      P = S.map((_, i) => i);
    S.forEach((q, i) => {
      if ("xyz".includes(m) || q.p[ax] === s) P[at[key(rot(q.p, ax, s), rot(q.n, ax, s))]] = i;
    });
    PERM[m] = P;
  }
  const val = (m) => (m[1] === "'" ? 3 : m[1] === "2" ? 2 : 1),
    name = (f, v) => f + ["", "", "2", "'"][v % 4],
    turn = (st, m) => {
      for (let k = val(m); k--;) st = PERM[m[0]].map((i) => st[i]);
      return st;
    },
    run = (st, ms) => ms.reduce(turn, st),
    alg = (a) => a.split(" ").filter(Boolean);
  const OPP = { U: "D", D: "U", R: "L", L: "R", F: "B", B: "F" };
  const side = (st, f) => st.filter((_, i) => FL[i] === f).map((h) => FL[h]); // the 4 colors on one side
  const whole = (st, f) => {
    const c = side(st, f);
    return c.every((x) => x === c[0]) ? c[0] : null;
  };
  const solved = (st) => FACES.every((f) => whole(st, f)),
    // any color, for the timer: you can do Ortega from whatever side you like
    whiteAnySide = (st) => FACES.some((f) => whole(st, f)),
    bothSides = (st) => FACES.some((f) => whole(st, f) && whole(st, f) === OPP[whole(st, OPP[f])]),
    whiteAt = (st) => FACES.find((f) => whole(st, f) === "D"),
    ready = [null, (st) => !!whiteAt(st), (st) => whole(st, "D") === "D" && whole(st, "U") === "U", solved];

  // a smart 2x2 sends 24 letters with white on top and green in front. flip it over so yellow's on top
  const OTHER = { U: "D", D: "U", R: "L", L: "R", F: "F", B: "B" };
  function fromFacelets(f) {
    if (!/^[URFDLB]{24}$/.test(f || "")) return null;
    const spots = {
        U: (r, k) => [2 * k - 1, 1, 2 * r - 1],
        R: (r, k) => [1, 1 - 2 * r, 1 - 2 * k],
        F: (r, k) => [2 * k - 1, 1 - 2 * r, 1],
        D: (r, k) => [2 * k - 1, -1, 1 - 2 * r],
        L: (r, k) => [-1, 1 - 2 * r, 2 * k - 1],
        B: (r, k) => [1 - 2 * k, 1 - 2 * r, -1],
      },
      pieces = {},
      st = [];
    [...f].forEach((color, i) => {
      const face = "URFDLB"[(i / 4) | 0],
        [x, y, z] = spots[face](((i % 4) / 2) | 0, i % 2),
        p = [-x, -y, z];
      (pieces[p] ||= []).push({ p, n: N[OTHER[face]], h: OTHER[color] });
    });
    for (const list of Object.values(pieces)) {
      const home = [0, 1, 2].map((a) => list.reduce((s, q) => s + N[q.h][a], 0));
      for (const q of list) st[at[key(q.p, q.n)]] = at[key(home, N[q.h])];
    }
    return st.length === 24 && !st.includes(undefined) && new Set(st).size === 24 ? st : null;
  }

  // ---------- step 1: one side ----------
  // every way the four white stickers can sit, worked out backwards from white being done on any side
  const whites = (st) => st.reduce((m, h, i) => (FL[h] === "D" ? m | (1 << i) : m), 0),
    TURNS = ["U", "R", "F"].flatMap((f) => [f, f + "'", f + "2"]),
    far = new Map();
  const shift = (w, m) => {
    let r = w;
    for (let k = val(m); k--;) {
      let n = 0;
      PERM[m[0]].forEach((from, to) => {
        if ((r >> from) & 1) n |= 1 << to;
      });
      r = n;
    }
    return r;
  };
  {
    let q = FACES.map((f) => FL.reduce((m, x, i) => (x === f ? m | (1 << i) : m), 0));
    q.forEach((w) => far.set(w, 0));
    while (q.length) {
      const next = [];
      for (const w of q)
        for (const m of TURNS) {
          const t = shift(w, m);
          if (!far.has(t)) {
            far.set(t, far.get(w) + 1);
            next.push(t);
          }
        }
      q = next;
    }
  }
  // ---------- any color ----------
  // the steps above are all worked out with white on the bottom. to start from another color, call that color white, work it out, then
  // call it its real name again when it's drawn. as[c].to = swap the names over, as[c].back = put them back
  const as = {};
  for (const [c, m] of [["D", ""], ["U", "x2"], ["F", "x'"], ["B", "x"], ["R", "z"], ["L", "z'"]]) {
    const from = m ? turn(HOME, m) : HOME,
      to = [];
    from.forEach((h, i) => (to[h] = i));
    as[c] = { to, back: from };
  }
  const rename = (st, c) => st.map((h) => as[c].to[h]),
    unname = (st, c) => st.map((h) => as[c].back[h]),
    // how many turns each color's side is away
    away = (st) => Object.fromEntries(FACES.map((c) => [c, far.get(whites(rename(st, c)))])),
    // the easiest color to start with. white then yellow if it's a draw, and it sticks with the one you're on unless another's clearly better
    easiest = (st, now) => {
      const a = away(st),
        best = ["D", "U", "F", "B", "R", "L"].reduce((x, c) => (a[c] < a[x] ? c : x));
      return now && a[best] && a[now] - a[best] < 2 ? now : best;
    };
  // ---------- steps 2 and 3: the algs, in the same order as the pages in the Ortega guide ----------
  const TOP = [
      ["Sune", "R U R' U R U2 R'"],
      ["Anti-Sune", "R U2 R' U' R U' R'"],
      ["Bow tie", "F R' F' R U R U' R'"],
      ["T shape", "R U R' U' R' F R F'"],
      ["U shape", "R2 D R' U2 R D' R' U2 R'"],
      ["Pi", "R U2 R2 U' R2 U' R2 U2 R"],
      ["H shape", "R2 U2 R U2 R2"],
    ],
    BOTH = [
      ["headlights on top, bottom solved", "R U R' F' R U R' U' R' F R2 U' R' U'"],
      ["no bars on top, bottom solved", "R U' R' U' F2 U' R U R' U F2"],
      ["one bar on both", "R2 U' B2 U2 R2 U' R2"],
      ["no bars at all", "R2 F2 R2"],
      ["bar on top, none below", "U2 R' U R' F2 R F' R"],
      ["bar below, none on top", "R' D R' F2 R D' R"],
    ];
  const US = [[], ["U"], ["U'"], ["U2"]],
    YS = [[], ["y"], ["y'"], ["y2"]],
    cost = (ms) => ms.reduce((n, m) => n + ("xyz".includes(m[0]) ? 1.3 : 1) + (val(m) === 2 ? 0.4 : 0), 0);

  // the moves left to finish stage s, with a hint for each. page = which page of the Ortega guide it's on.
  // things that have come undone get fixed first
  function plan(st, s) {
    const out = [];
    let page = 0;
    const go = (ms, h, g) => {
      for (const m of ms) {
        out.push({ m, h, g });
        st = turn(st, m);
      }
    };
    if (solved(st)) return { moves: out, page };
    if (!whiteAt(st)) {
      while (!whiteAt(st)) {
        const w = whites(st);
        go([TURNS.find((m) => far.get(shift(w, m)) < far.get(w))], "Get all four white stickers onto one side. Ignore every other color.", 1);
      }
    }
    if (s < 2) return { moves: out, page };
    const f = whiteAt(st);
    if (f !== "D")
      go(
        [["x", "x'", "z", "z'", "x2"].find((m) => whiteAt(turn(st, m)) === "D")],
        "Turn the whole cube so the white side's on the bottom.",
        2,
      );
    if (!ready[2](st)) {
      let best = null;
      TOP.forEach(([n, a], i) =>
        US.forEach((u) => {
          const c = cost(u);
          if ((!best || c < best.c) && ready[2](run(st, [...u, ...alg(a)]))) best = { u, a, n, i, c };
        }),
      );
      page = 1 + best.i;
      go(best.u, `This one's ${/shape|tie|Pi/.test(best.n) ? "the " : "a "}${best.n}. Turn the top until it looks like the picture.`, 3);
      go(alg(best.a), `Now do the ${best.n} alg.`, 3);
    }
    if (s < 3 || solved(st)) return { moves: out, page };
    if (s === 3) {
      const lined = US.find((u) => solved(run(st, u)));
      if (lined) {
        go(lined, "Turn the top to line it up.", 5);
        return { moves: out, page: page || 8 };
      }
      let best = null;
      for (const flip of [[], ["x2"]])
        BOTH.forEach(([n, a], i) =>
          YS.forEach((y) =>
            US.forEach((u) => {
              const pre = [...flip, ...y, ...u],
                base = cost(pre) + alg(a).length * 0.2 + (flip.length ? 3 : 0);
              if (best && base >= best.c) return;
              const t = run(st, [...pre, ...alg(a)]),
                end = US.find((e) => solved(run(t, e)));
              if (end) best = { turnIt: [...flip, ...y], u, a, n, i, end, c: base };
            }),
          ),
        );
      page = 8 + best.i;
      go(best.turnIt, `Look at the sides: ${best.n}. Turn the whole cube until it matches the picture.`, 4);
      go(best.u, "Turn the top so it's lined up like the picture.", 4);
      go(alg(best.a), "Now do the alg.", 4);
      go(best.end, "Turn the top to line it up, and that's it solved.", 5);
    }
    return { moves: out, page };
  }

  // ---------- keeping up with a real one ----------
  // a 2x2 has no centers, so the cube can only report U, R and F. turning the left side looks exactly like turning the right side
  // plus turning the whole cube. so which one you did comes from what you were meant to be doing
  const spin = (m) => {
    // where each side ends up after turning everything the way m goes
    const o = {};
    FACES.forEach((f) => {
      let v = N[f];
      for (let k = val(m); k--;) v = rot(v, ...AX[m[0]]);
      o[f] = letter(v);
    });
    return o;
  };
  // grip = which side of the picture each side of the cube's own view is on
  const newGrip = () => Object.fromEntries(FACES.map((f) => [f, f])),
    regrip = (grip, m) => {
      const s = spin(m);
      return Object.fromEntries(FACES.map((f) => [f, s[grip[f]]]));
    };
  // put a state the cube sent into the way you're holding it
  function held(st, grip) {
    const o = [];
    S.forEach((s, i) => {
      const p = [...FACES].filter((f) => N[f].some((v, a) => v && v === s.p[a])).map((f) => N[grip[f]]),
        q = [0, 1, 2].map((a) => p.reduce((x, v) => x + v[a], 0));
      o[at[key(q, N[grip[FL[i]]])]] = st[i];
    });
    return o;
  }

  window.two = { S, N, FL, HOME, FACES, turn, run, alg, val, name, solved, ready, whole, whiteAt, whiteAnySide, bothSides, plan, fromFacelets, OTHER, OPP, newGrip, regrip, held, rename, unname, away, easiest, as, TOP, BOTH, far };
})();
