// The coach: what it says after a solve. one good thing, then one thing to work on, or nothing if there's nothing worth saying.
// rule for this file: it only ever says what the numbers show. if you add a line, make sure there's a number behind it
(() => {
  const sec = (ms) => (ms / 1000).toFixed(1),
    mean = (a) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0),
    mid = (a) => (a.length ? a.slice().sort((x, y) => x - y)[a.length >> 1] : 0),
    // drop the best and worst, like a normal average
    trim = (a) => mean(a.length >= 5 ? a.slice().sort((x, y) => x - y).slice(1, -1) : a),
    pick = (a) => a[(Math.random() * a.length) | 0];
  const ORD = ["", "", "first", "second", "third", "last"], // rows count the cross as 1, so the first pair is 2
    NAME = { 1: "cross", 2: "F2L", 3: "F2L", 4: "F2L", 5: "F2L", 6: "OLL", 7: "PLL" },
    real = (r) => r && r.name !== "Already solved";
  const good = (s) => s.pen !== "DNF" && !s.hand && s.rows && s.rows.length && s.rows.every(real);
  const stage = (s, k) =>
    s.rows.filter((r) => real(r) && (k === "cross" ? r.L === 1 : k === "f2l" ? r.L > 1 && r.L < 6 : k === "oll" ? r.L === 6 : r.L === 7)).reduce((a, r) => a + r.time, 0);

  // the longest you went without turning, and where it was
  function longest(sv) {
    const ts = sv.ts;
    if (!ts || ts.length < 3) return null;
    let g = null;
    for (let i = 1; i < ts.length; i++) {
      const ms = ts[i] - ts[i - 1];
      if (g && ms <= g.ms) continue;
      const row = sv.rows.find((r) => real(r) && r.i0 != null && i >= r.i0 && i <= r.i1);
      if (row) g = { ms, from: ts[i - 1], to: ts[i], L: row.L, before: i === row.i0 };
    }
    return g;
  }
  // how fast you turn while you're turning. stops over 0.3s don't count, same as Flow in the breakdown
  function rate(sv) {
    if (!sv.ts || sv.ts.length < 20) return null;
    let stop = 0;
    for (let i = 1; i < sv.ts.length; i++) stop += Math.max(0, sv.ts[i] - sv.ts[i - 1] - 300);
    const t = sv.ts[sv.ts.length - 1] - stop;
    return t > 0 ? sv.n / (t / 1000) : null;
  }
  // stops between pairs: before the second, third and fourth
  const gaps = (s) => mean(s.rows.filter((r) => r.L > 2 && r.L < 6).map((r) => r.pause || 0));

  // ---------- something good ----------
  function praise(sv, before, today) {
    const out = [],
      say = (n, t) => out.push({ n, t }),
      r = (L) => sv.rows.find((x) => x.L === L);
    // perfect crosses and xcrosses already get a line of their own under the timer (lines.js), so they're not in here
    for (const [k, n] of [["f2l", "F2L"], ["pll", "PLL"], ["oll", "OLL"], ["cross", "cross"]]) {
      const t = stage(sv, k),
        skip = (k === "oll" || k === "pll") && /skip/i.test((r(k === "oll" ? 6 : 7) || {}).name || "");
      if (!t || skip) continue;
      const all = before.map((s) => stage(s, k)).filter(Boolean),
        day = today.map((s) => stage(s, k)).filter(Boolean);
      if (all.length >= 20 && t < Math.min(...all)) say(10, `Your fastest ${n} yet!`);
      else if (day.length >= 4 && t < Math.min(...day)) say(6, `Your fastest ${n} today!`);
    }
    // things you did better even if the time wasn't great
    const near = before.slice(-12);
    if (near.length >= 5) {
      const g = gaps(sv),
        was = mean(near.map(gaps));
      if (was - g > 400 && g < was * 0.7) say(8, `You kept moving through F2L. You usually stop for ${sec(was)} seconds between pairs, and this time it was ${sec(g)}.`);
      const n = mean(near.map((s) => s.n));
      if (sv.n < n * 0.88) say(5, `Only ${sv.n} turns. You usually need about ${Math.round(n)}.`);
      const t = rate(sv),
        tw = mean(near.map(rate).filter(Boolean));
      if (t && tw && t > tw * 1.12) say(4, "Your turning was quicker than usual there.");
      for (const L of [6, 7]) {
        const x = r(L),
          two = near.filter((s) => (s.rows.find((q) => q.L === L) || {}).two).length;
        if (x && x.key && !x.two && !x.slip && two >= near.length / 2) say(7, `One look ${NAME[L]}. You usually need two for that.`);
      }
    }
    out.sort((a, b) => b.n - a.n);
    return out[0] ? out[0].t : "";
  }

  // ---------- one thing from this solve ----------
  // each one comes with roughly how much it cost, so the biggest wins. that number's only for choosing, it never gets said
  function oneThing(sv, before) {
    const out = [],
      T = sv.t,
      g = longest(sv);
    if (g && g.ms >= 1200) {
      const usual = mid(before.slice(-30).map((s) => (s.rows.find((r) => r.L === g.L) || {}).pause || 0)),
        s = sec(g.ms),
        o = ORD[g.L];
      let t, p;
      if (!g.before) {
        t = `You stopped for ${s} seconds in the middle of your ${g.L > 1 && g.L < 6 ? o + " pair" : NAME[g.L]}. ${g.L > 5 ? "Do that one slowly a few times and it'll come back to you." : "Try going a bit slower and see if you can do it without stopping."}`;
        p = g.L;
      } else if (g.L === 2) {
        t = `You paused for ${s} seconds between your cross and your first pair. Next time, see if you can spot that pair before you start the timer.`;
        p = 2;
      } else if (g.L < 6) {
        t = `You paused for ${s} seconds before your ${o} pair. Try spotting your next pair while you're still inserting the previous one.`;
        p = g.L - 1;
      } else if (g.L === 6) {
        t = `You paused for ${s} seconds before OLL. Have a look at the top while your last pair's going in.`;
        p = 5;
      } else {
        t = `You paused for ${s} seconds before PLL. Try looking at the sides while your OLL's finishing.`;
        p = 6;
      }
      out.push({ k: "pause", cost: g.ms - Math.min(usual, g.ms * 0.6), t, hot: g.L, gap: g, from: p });
    }
    const cx = sv.cx,
      c = sv.rows.find((r) => r.L === 1);
    if (cx && cx.b != null && cx.m - cx.b >= 3 && c && c.n)
      out.push({
        k: "cross",
        cost: ((cx.m - cx.b) * c.time) / c.n,
        t: `Your cross took ${cx.m} moves, and it could be done in ${cx.b}. Have another go and see if you can find it.`,
        hot: 1,
      });
    for (const r of sv.rows) {
      if (r.L < 6 || !r.key) continue;
      if (r.slip) out.push({ k: "slip", cost: r.time * 0.6, t: `Your ${NAME[r.L]} went wrong and you had to go back. It happens to everybody. Fancy a few goes at it?`, hot: r.L, key: r.key });
      else if (r.two) out.push({ k: "two", cost: r.time * 0.4, t: `That ${NAME[r.L]} took you two goes. There's one alg that does it all, whenever you want to learn it.`, hot: r.L, key: r.key });
    }
    const floor = Math.max(700, T * 0.03);
    return out.filter((x) => x.cost >= floor).sort((a, b) => b.cost - a.cost)[0] || null;
  }

  // ---------- something it's noticed over lots of solves ----------
  // needs at least 20 to go on, and says how many it's looked at
  function habit(all) {
    const L = all.slice(-50),
      N = L.length,
      out = [];
    if (N < 20) return out;
    const half = N >> 1,
      old = L.slice(0, half),
      now = L.slice(half),
      p = mean(L.map(gaps)),
      up = (f) => {
        const a = old.map(f).filter(Boolean),
          b = now.map(f).filter(Boolean);
        return a.length > 7 && b.length > 7 ? mean(b) / mean(a) : 1;
      },
      span = `your last ${N} solves`;
    if (p >= 1000) {
      const quicker = up(rate) >= 1.05,
        less = mean(now.map(gaps)) < mean(old.map(gaps)) * 0.85;
      // don't tell someone to fix the thing they're busy fixing
      if (!less)
        out.push({
          k: "gaps",
          t: `${quicker ? "Your turning's getting faster, but you're still averaging" : "You're averaging"} ${sec(p)} second pauses between F2L pairs across ${span}. Try slowing your turning down slightly and keeping it moving the whole way through.`,
          hot: 3,
          bpm: Math.max(50, Math.min(150, Math.round((mean(L.map(rate).filter(Boolean)) * 60 * 0.6) / 5) * 5)),
        });
    }
    const cx = L.filter((s) => s.cx && s.cx.b != null && !s.cx.x);
    if (cx.length >= 20) {
      const m = mean(cx.map((s) => s.cx.m)),
        b = mean(cx.map((s) => s.cx.b));
      if (m - b >= 2.5) out.push({ k: "crosses", t: `Your crosses are averaging ${m.toFixed(1)} moves across your last ${cx.length}, and they could've been ${b.toFixed(1)}. Want to spend some time practicing just the cross?`, hot: 1 });
    }
    // a case that keeps catching you out
    const by = {};
    for (const s of L) for (const r of s.rows) if (r.L > 5 && r.key && !r.slip && !/skip/i.test(r.name)) (by[r.key] ||= { L: r.L, name: r.name, a: [] }).a.push(r.pause || 0);
    for (const L2 of [6, 7]) {
      const all2 = Object.values(by).filter((x) => x.L === L2),
        usual = mean(all2.flatMap((x) => x.a));
      for (const key in by) {
        const x = by[key];
        if (x.L === L2 && x.a.length >= 4 && mid(x.a) > Math.max(900, usual * 1.6))
          out.push({ k: "case:" + key, t: `${x.name} keeps catching you out. You've had it ${x.a.length} times in ${span}, and it usually takes you ${sec(mid(x.a))} seconds to spot.`, hot: L2, key });
      }
    }
    return out;
  }
  // and the good ones. these can turn up even when the solve was slow
  function better(all) {
    const L = all.slice(-50),
      N = L.length;
    if (N < 30) return null;
    const half = N >> 1,
      a = mean(L.slice(0, half).map(gaps)),
      b = mean(L.slice(half).map(gaps));
    if (a >= 700 && b < a * 0.85) return { k: "less", t: `You're stopping less. It was ${sec(a)} seconds between pairs, and over your last ${N - half} solves it's down to ${sec(b)}.` };
    return null;
  }

  // solve = the one you just did, before = the full solves before it, oldest first. seen = when it last said each thing, so it doesn't nag
  function read(solve, before, seen = {}, quiet) {
    // quiet = only this solve, nothing about habits (for looking at it again later)
    if (!good(solve)) return null;
    const list = before.filter(good),
      all = [...list, solve],
      n = all.length,
      near = before.filter((s) => s.pen !== "DNF").slice(-12).map((s) => s.t + (s.pen === "+2" ? 2000 : 0)),
      out = { usual: near.length >= 5 ? trim(near) : null, good: "", bad: null, gap: longest(solve) };
    if (out.gap && out.gap.ms < 1000) out.gap = null; // too short to bother drawing
    const rested = (k, w) => seen[k] == null || n - seen[k] >= w || seen[k] > n;
    const today = list.filter((s) => s.d && solve.d && s.d.slice(0, 10) === solve.d.slice(0, 10));
    out.good = praise(solve, list, today);
    const nice = !quiet && !out.good && better(all);
    if (nice && rested(nice.k, 25)) {
      out.good = nice.t;
      seen[nice.k] = n;
    }
    // a habit's worth more than one solve, but only once in a while or it turns into nagging
    const h = !quiet && rested("habit", 10) && habit(all).find((x) => rested(x.k, 25));
    if (h) {
      out.bad = h;
      seen.habit = seen[h.k] = n;
    } else out.bad = oneThing(solve, list);
    return out;
  }
  window.facetCoach = { read, longest, rate, gaps, stage, habit, better, oneThing, praise };
})();
