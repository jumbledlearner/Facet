// The funny lines: what shows under the timer after a solve, and what shows while you're spamming an alg.
// Change, add or bin any of them, just keep each one in quotes with a comma at the end.
// ~~like this~~ gets crossed out. DAY turns into whatever day it is.
(() => {
  // ========== after a solve ==========
  const LINES = {
    pb: [
      "Oh, you absolute beauty",
      "You smashed it",
      "Congratulations, you have just set a new version of yourself to beat",
      "Remember when you thought that was impossible?",
      "Someone's been practising.!!",
      "That deserves a particularly smug sip of tea.",
      "Screenshot it before anyone questions your integrity.",
      "EXCELLENT DO IT AGAIN",
      "A most satisfactory performance, Number One.",
    ],
    average: [
      "One good solve is luck. This is becoming a habit.",
      "Your consistency is showing.",
      "Evidence of serious improvement. How inconvenient for your self doubt.",
      "This is getting much harder to blame on a lucky scramble.",
      "Your average is catching up with your ambition.",
      "You're becoming the sort of cuber you used to be impressed by.",
      "Your old PB is becoming your new average.",
    ],
    close: [
      "I wouldn't look at the milliseconds.",
      "Oh, that's just rude.",
      "A statistically insignificant emotional catastrophe.",
      "You were one mildly inconvenient finger trick away.",
      "Somewhere in that solve was a particularly expensive blink.",
      "That's close enough to be encouraging and far enough to be infuriating.",
      "The timer and I have had words.",
    ],
    hundred: ["Captain's log. We're still doing this."],
    dnf: ["We appear to have encountered a temporal anomaly."],
    double: [
      "Oh, get out. That's beautiful.",
      "Leave some F2L for the rest of us.",
      "Half your F2L is already done. Ridiculous.",
      "Are you quite finished showing off?",
      "The cube barely had time to introduce itself.",
      "I'm going to need to see that again.",
      "An unexpected development, but a welcome one.",
    ],
    ollskip: [
      "Yellow appears to have sorted itself out.",
      "57 algorithms and you needed precisely none of them.",
    ],
    pllskip: [
      "Pure skill, obviously.",
      "Calculated",
      "You've earned this entirely random occurrence.",
      "Congratulations on your exceptional ~~luck~~ skill",
      "We'll leave that detail out of the reconstruction.",
      "A perfectly legitimate sporting achievement.",
      "Nobody needs to know.",
      "The universe has issued a small apology.",
      "Quick. Tell everyone your time before anyone asks",
      "The Borg have conceded.",
    ],
    xcross: [
      "Oh, we're doing X-crosses now?",
      "A cross AND a pair? In this economy?",
      "You've accidentally become competent.",
      "Two birds, one unnecessarily expensive piece of plastic.",
      "That first pair came complimentary.",
      "You appear to have started F2L prematurely. Excellent.",
      "An outrageous display of forward planning.",
      "The remaining three pairs are visibly terrified",
      "Two objectives accomplished simultaneously. Fascinating.",
    ],
    cross: [
      "Mathematically, you couldn't have done that cross in fewer moves.",
      "Not a single unnecessary turn. Disgustingly efficient.",
      "That cross was perfect, that is all",
      "You and the solver agree. Historic.",
      "That's going on the fridge.",
      "The computer couldn't find a shorter cross. Have that.",
      "Muscle memory has entered the chat.",
      "Your efficiency is highly logical.",
    ],
    lookahead: [
      "When exactly did you do the thinking?",
      "Suspicious lack of existential pauses.",
      "Your hands appear to know something we don't.",
      "That was smoother than it had any right to be.",
      "You found the next pair before losing the current one.",
      "Lookahead detected. Nature is healing.",
      "Your brain and fingers appear to be communicating.",
      "Remember when you had to stop and stare at this thing while solving?",
    ],
    norots: [
      "You remembered the back slots exist.",
      "Finally, some respect for the rear.",
      "The cube appreciates not being spun like a rotisserie chicken.",
      "Four pairs without rearranging the universe which contains them",
      "Your wrists have expressed gratitude.",
    ],
    fast: ["She's going as fast as she can, Captain!"],
    oll: [
      "Look at you, knowing things.",
      "One look. Who even are you?",
      "That algorithm finally paid rent.",
      "You just made 2look OLL/PLL feel redundant",
      "All that repetition has apparently done something.",
    ],
    pll: ["That PLL/OLL never stood a chance.", "One look and NO mercy"],
    recog: [
      // you spotted the case a lot quicker than you normally do
      "You recognised that suspiciously quickly.",
      "Recognition faster than my ability to congratulate you.",
    ],
    rotations: ["Mr Sulu, stabilise our orientation."],
    pause: ["Captain, we've lost forward momentum."],
    slow: [
      "We took the scenic route, but we got there.",
      "You solved it. Everything else is statistics.",
      "Even the professionals have a bad DAY",
      "That one had character development.",
      "This could be your villain origin story",
      "We shall file that under experience.",
      "An excellent demonstration of perseverance.",
      "The cube put up a respectable fight.",
      "Somewhere in there was a learning opportunity.",
      "Your average has requested privacy.",
      "Let's pretend that was deliberate slow solving.",
    ],
  };
  // ========== while you're spamming ==========
  const SPAM = [
    "I require elaboration.A brief explanation would be splendid.",
    "Requesting additional context.",
    "Kindly justify your existence.",
    "I have concerns.",
    "I just wanted to watch you solve a cube.",
    "Is this another algorithm I have to learn?",
    "I thought this was a hobby.",
    "They said this was going to be fun",
    "What ever happened to actually  matching the colors?",
    "Is this why your times aren't improving?",
    "How many more algs, Captain?",
    "Is this going to get us to sub-10?",
    "Captain, I require clarification.",
    "In some hypothetical universe, a bald starship commander has firmly put his face in his palm watching this",
    "We get it, you can spam",
    "This series of repetitive moves reminds me of a kind of mass produced canned meat",
    "You have unlocked absolutely nothing",
    "I once described a cube as buttery and meant it",
    "If you are reading this the randomiser works",
  ];
  const NOTHING = "You have unlocked absolutely nothing"; // this one also pops up like a real unlock
  // [how often, the line]. the first one is telling the truth
  const RARE = [
    [1 / 10000, "This message has a 0.01% chance of appearing. Congratulations, or whatever"],
    [1 / 200, "Nobody was supposed to see this"],
    [1 / 200, "I HAVE A CRUSH ON SPOCK (remember to remove this before release)"],
  ];

  // ---------- picking one ----------
  // like a bag: a line doesn't come back until you've had all the others in its list
  const bags = {};
  function draw(name, list) {
    let bag = bags[name];
    if (!bag || !bag.left.length) {
      const last = bag && bag.last;
      bag = bags[name] = { left: list.slice(), last };
      if (list.length > 1) bag.left = bag.left.filter((x) => x !== last);
    }
    const i = Math.floor(Math.random() * bag.left.length);
    bag.last = bag.left.splice(i, 1)[0];
    return bag.last;
  }
  const day = () => ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"][new Date().getDay()];
  const from = (name) => draw(name, LINES[name]).replace("DAY", day());

  // ---------- what happened in that solve? ----------
  const row = (s, L) => (s.rows || []).find((r) => r.L === L && r.name !== "Already solved"),
    f2l = (s) => (s.rows || []).filter((r) => r.L > 1 && r.L < 6 && r.name !== "Already solved"),
    sum = (a) => a.reduce((x, y) => x + y, 0),
    mean = (a) => (a.length ? sum(a) / a.length : null),
    skip = (r) => !!r && (r.n === 0 || /skip/i.test(r.name)),
    oneLook = (r) => !!r && !!r.key && !r.two && !r.slip && !skip(r);
  const STAGE = { cross: "cross", f2l: "F2L", oll: "OLL", pll: "PLL" };
  const stages = (s) => {
    const o = {},
      put = (k, rs) => {
        const t = sum(rs.map((r) => r.time));
        if (rs.length && t > 0) o[k] = t;
      };
    put("cross", [row(s, 1)].filter(Boolean));
    put("f2l", f2l(s));
    put("oll", [row(s, 6)].filter((r) => r && !skip(r)));
    put("pll", [row(s, 7)].filter((r) => r && !skip(r)));
    return o;
  };

  // solves = every solve in this mode, oldest first, with the new one last. was = your old PB if you just beat it
  function after({ solve, solves, was, eff, aoN, random = Math.random }) {
    const before = solves.filter((s) => s !== solve && s.pen !== "DNF"),
      t = eff(solve),
      lately = before.slice(-20),
      chance = (p) => random() < p;
    if (solve.pen === "DNF") return from("dnf");

    // 1. a new PB. the screenshot line is saved for when you've smashed it by a lot
    if (was != null) {
      if ((was - t) / was > 0.1 && chance(0.5)) return "Screenshot it before anyone questions your integrity.";
      return from("pb");
    }
    // 2. a new best average
    for (const n of [100, 12, 5]) {
      if (solves.length < n + 5) continue;
      const now = aoN(solves, n);
      if (now == null || !Number.isFinite(now)) continue;
      let best = Infinity;
      const from0 = Math.max(n, solves.length - 1500);
      for (let i = from0; i < solves.length; i++) {
        const a = aoN(solves.slice(i - n, i), n);
        if (a != null && a < best) best = a;
      }
      if (Number.isFinite(best) && now < best) return from("average");
    }
    if (solves.length % 100 === 0) return from("hundred");
    // 3. so close
    const pb = before.length >= 5 ? Math.min(...before.map(eff)) : null;
    if (pb != null && t > pb && t - pb < 200) return from("close");

    // 4. the lucky and the clever stuff
    const o = row(solve, 6),
      p = row(solve, 7),
      cx = solve.cx || {};
    if (cx.pairs > 1) return from("double");
    if (skip(o)) return from("ollskip");
    // doing the last layer the beginner way always finishes PLL at the same time as OLL, and that's not a skip
    if (skip(p) && (!o || (!o.two && o.n <= 18))) return from("pllskip");
    if (cx.x) return from("xcross");
    if (cx.p) return from("cross");

    // 5. the normal good things, only now and then so they don't get old. on a slow solve they always show, see below
    const avg = lately.length >= 5 ? mean(lately.map(eff)) : null,
      slow = avg != null && t > avg * 1.2,
      often = (p) => slow || chance(p);
    const pauses = (s) => sum(f2l(s).map((r) => r.pause || 0)),
      hadF2L = lately.filter((s) => f2l(s).length === 4),
      usualPause = hadF2L.length >= 5 ? mean(hadF2L.map(pauses)) : null;
    const rots = (s) => sum(f2l(s).map((r) => r.rots || 0)),
      withGyro = hadF2L.filter((s) => s.gyro),
      usualRots = withGyro.length >= 5 ? mean(withGyro.map(rots)) : null;
    if (f2l(solve).length === 4) {
      if (usualPause != null && pauses(solve) < usualPause * 0.6 && often(0.6)) return from("lookahead");
      if (solve.gyro && rots(solve) === 0 && (usualRots == null || usualRots > 0.8) && often(0.6)) return from("norots");
    }
    const tps = (s) => (s.n && s.t ? s.n / (s.t / 1000) : 0),
      topTps = before.length >= 5 ? Math.max(...before.map(tps)) : null;
    if (topTps && tps(solve) > topTps) return from("fast");

    if (slow) return slowLine({ solve, solves, o, p, eff, usualRots, rots });

    const quick = (r, L) => {
      const usual = lately.map((s) => row(s, L)).filter(oneLook);
      return usual.length >= 5 && r.pause < mean(usual.map((x) => x.pause)) * 0.6;
    };
    if (oneLook(p) && quick(p, 7) && chance(0.35)) return from("recog");
    if (oneLook(o) && quick(o, 6) && chance(0.35)) return from("recog");
    if (oneLook(o) && oneLook(p) && chance(0.2)) return from(chance(0.6) ? "oll" : "pll");
    return null;
  }

  // a solve that went badly: find the best thing in it first, and only then have a wee laugh about it
  function slowLine({ solve, solves, o, p, eff, usualRots, rots }) {
    const session = solves.filter((s) => s.sess === solve.sess && s !== solve && s.pen !== "DNF"),
      mine = stages(solve);
    // the stage that ran away from you, next to your normal time for it
    let worst = null;
    for (const k in mine) {
      const usual = mean(solves.slice(-21, -1).map((s) => stages(s)[k]).filter(Boolean));
      if (usual && mine[k] > usual * 1.35 && (!worst || mine[k] - usual > worst.by)) worst = { k, by: mine[k] - usual };
    }
    const shame = (good) =>
      worst && worst.k !== good ? ` Shame about the absolute expedition you went on during ${STAGE[worst.k]}.` : "";
    if (session.length >= 3)
      for (const k of ["f2l", "pll", "oll", "cross"]) {
        const old = session.map((s) => stages(s)[k]).filter(Boolean);
        if (mine[k] && old.length >= 3 && mine[k] < Math.min(...old))
          return `Your fastest ${STAGE[k]} of the session.${shame(k)}`;
      }
    if (oneLook(o)) {
      let n = 0;
      for (let i = solves.length - 1; i >= 0; i--) {
        const r = row(solves[i], 6);
        if (!r || skip(r)) continue; // nothing to look at, so it doesn't break the streak
        if (!oneLook(r)) break;
        n++;
      }
      const words = ["", "", "", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];
      // only worth saying if it's not just how you always do it
      if (n >= 3 && n <= 10) return `You solved OLL in one look. That's ${words[n]} consecutive solves without two-looking it. You're getting there.`;
      if (n < 3) return `You solved OLL in one look.${shame("oll")}`;
    }
    if (solve.gyro && usualRots != null && rots(solve) > Math.max(5, usualRots * 1.7) && Math.random() < 0.5)
      return from("rotations");
    if ((solve.rows || []).some((r) => (r.pause || 0) > 5000) && Math.random() < 0.5) return from("pause");
    return from("slow");
  }

  // a new one every so often while you keep going
  function spam() {
    const r = Math.random();
    let at = 0;
    for (const [odds, line] of RARE) if (r < (at += odds)) return line;
    return draw("spam", SPAM);
  }
  const strike = (html) => html.replace(/~~(.+?)~~/g, "<s>$1</s>");
  const api = { after, spam, strike, NOTHING, LINES, SPAM, RARE };
  if (typeof window !== "undefined") window.facetLines = api;
  if (typeof module !== "undefined") module.exports = api;
})();
