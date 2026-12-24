// Hand-cut silhouettes and contour marks. A fixed seed keeps the skyline still on refresh.
(() => {
  const random = (seed) => () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const rand = random(28);
  let hills = "";
  function ridge(points, base, light, trees) {
    let d = "",
      stripes = "",
      forest = "";
    for (let k = 1; k < points.length; k++) {
      const [x, y] = points[k - 1],
        [xx, yy] = points[k];
      for (let i = x; i < xx; i += 2) {
        let h = y + ((yy - y) * (i - x)) / (xx - x) + Math.sin(i / 7) * 2 + Math.sin(i / 21) * 3 + rand() * 4;
        d += (i ? "L" : "M") + i + " " + Math.round(h);
        if (trees && rand() > 0.49) {
          let s = (0.35 + rand() * 0.9) * trees * (0.45 + Math.abs(i - 600) / 650);
          forest +=
            '<path transform="translate(' +
            i +
            " " +
            Math.round(h + 4) +
            ") scale(" +
            s.toFixed(2) +
            ')" d="M-6 1L-1 -5 -5 -4 -1 -10 -4 -9 -1 -15 -3 -14 0 -24 3 -14 1 -15 4 -9 1 -10 5 -4 1 -5 6 1Z"/>';
        } else if (rand() > 0.57) {
          let end = 5 + rand() * 38,
            tx = (yy < y ? -1 : 1) * end * 0.85;
          stripes += "M" + i + " " + Math.round(h) + "l" + Math.round(tx) + " " + Math.round(end) + " -3 -2Z";
        }
      }
    }
    hills +=
      '<g fill="' +
      base +
      '"><path d="' +
      d +
      'L1200 500H0Z"/>' +
      forest +
      '<path opacity=".42" fill="' +
      light +
      '" d="' +
      stripes +
      '"/></g>';
  }
  ridge(
    [
      [0, 245],
      [105, 281],
      [220, 230],
      [274, 252],
      [319, 238],
      [424, 299],
      [489, 264],
      [525, 268],
      [621, 199],
      [665, 244],
      [710, 220],
      [823, 308],
      [981, 225],
      [1088, 157],
      [1121, 182],
      [1200, 147],
    ],
    "#426365",
    "#8daa95",
    0,
  );
  ridge(
    [
      [0, 155],
      [45, 192],
      [88, 187],
      [138, 244],
      [209, 284],
      [245, 273],
      [335, 330],
      [440, 295],
      [502, 316],
      [586, 264],
      [662, 315],
      [759, 237],
      [836, 302],
      [993, 290],
      [1116, 221],
      [1200, 187],
    ],
    "#265055",
    "#77aba1",
    0,
  );
  ridge(
    [
      [0, 224],
      [120, 295],
      [252, 354],
      [361, 320],
      [529, 368],
      [654, 310],
      [799, 365],
      [891, 340],
      [982, 346],
      [1127, 262],
      [1200, 258],
    ],
    "#18363c",
    "#336061",
    0.6,
  );
  ridge(
    [
      [0, 263],
      [112, 346],
      [263, 420],
      [421, 401],
      [527, 431],
      [717, 376],
      [835, 418],
      [982, 392],
      [1120, 335],
      [1200, 295],
    ],
    "#10242b",
    "#285358",
    1.2,
  );
  ridge(
    [
      [0, 344],
      [130, 413],
      [243, 470],
      [514, 489],
      [716, 444],
      [899, 480],
      [1080, 423],
      [1200, 362],
    ],
    "#0b161d",
    "#122b31",
    2.2,
  );
  let sky = "";
  for (let i = 0; i < 184; i++)
    sky +=
      '<circle fill="#fbe1bd" opacity="' +
      (0.18 + rand() * 0.55).toFixed(2) +
      '" r="' +
      (rand() * 1.3).toFixed(1) +
      '" cx="' +
      Math.round(rand() * 1200) +
      '" cy="' +
      Math.round(rand() * 290) +
      '"/>';
  for (let i = 0; i < 24; i++)
    sky +=
      '<rect fill="#ffdb9a" opacity=".21" rx="2" width="' +
      Math.round(rand() * 135 + 23) +
      '" height="' +
      Math.round(rand() * 3 + 1) +
      '" x="' +
      Math.round(rand() * 1200) +
      '" y="' +
      Math.round(rand() * 145 + 104) +
      '"/>';
  const scene =
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 500" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="dusk" x2="0" y2="1"><stop stop-color="#0e171e"/><stop offset=".36" stop-color="#20404a"/><stop offset=".66" stop-color="#d98564"/><stop offset="1" stop-color="#15212a"/></linearGradient><linearGradient id="sun" x2="0" y2="1"><stop stop-color="#ffdb91"/><stop offset="1" stop-color="#fc684b"/></linearGradient></defs><rect width="1200" height="500" fill="url(#dusk)"/><circle cx="1044" cy="131" r="75" fill="url(#sun)"/><circle cx="1044" cy="131" r="86" fill="none" stroke="#ffc47e" opacity=".3"/>' +
    sky +
    hills +
    '<g fill="none" stroke="#ffe4ba" stroke-width="2" stroke-linecap="round"><path d="M680 111q8 1 12 6q3-8 10-10M723 90q4 0 8 4q2-5 6-6M661 136q6 0 8 3q1-5 5-6"/></g></svg>';
  window.inkScene = scene;
  let hits = 0,
    last = 0,
    previous,
    beat = 0;
  window.inkHit = (title, kind = "oll", anchor, style = "ink", manualCount) => {
    const t = performance.now(),
      quiet = matchMedia("(prefers-reduced-motion: reduce)").matches || style === "quiet";
    if (!anchor || !anchor.offsetWidth) return null;
    hits = manualCount ?? (t - last < 4800 ? hits + 1 : 1);
    if (manualCount == null) last = t;
    else last = -5000;
    const count = hits,
      big = count % 5 === 0,
      colors = { perf: "#ffcb63", pll: "#c3a2ff", oll: "#ffce65", f2l: "#6ff6ce", trig: "#ff8967", win: "#a6ebff" };
    const hue = big ? "#ffd878" : colors[kind] || "#73fbd3";
    let rect = anchor.getBoundingClientRect(),
      x = Math.max(144, Math.min(innerWidth - 144, rect.left + rect.width * 0.5)),
      y = Math.max(86, Math.min(innerHeight - 134, rect.top + (anchor.id === "fxStage" ? 70 : 25)));
    const el = document.createElement("div");
    el.className = "inkHit " + style + (big ? " major" : "");
    const origin = document.querySelector("dialog[open]") || document.body;
    if (previous?.isConnected) previous.remove();
    previous = el;
    el.style.cssText = "--hit:" + hue + ";left:" + x + "px;top:" + y + "px;--slant:" + (beat++ % 2 ? "-4deg" : "3deg");
    const tag = document.createElement("div");
    tag.className = "brush";
    tag.innerHTML = "<em></em><strong></strong><b></b>";
    tag.querySelector("strong").textContent = title;
    tag.querySelector("em").textContent = big
      ? count % 10
        ? "ON FIRE"
        : "UNSTOPPABLE"
      : { trig: "TRIGGER", perf: "PERFECT", win: "CLEAN" }[kind] || kind.toUpperCase();
    tag.querySelector("b").textContent = count > 1 ? "×" + count : "✦";
    el.append(tag);
    origin.append(el);
    if (!quiet) {
      const duration = big ? 1900 : 1480;
      tag.animate(
        [
          { transform: "scale(.28,1.7) rotate(12deg)", opacity: 0 },
          { transform: "scale(1.18,.86) rotate(-6deg)", opacity: 1, offset: 0.08 },
          { transform: "scale(.95,1.07)", offset: 0.15 },
          { transform: "scale(1)", offset: 0.22 },
          { transform: "translateY(-8px)", offset: 0.77, opacity: 1 },
          { transform: "translateY(-40px) scale(.83)", opacity: 0 },
        ],
        { duration, easing: "ease-out", fill: "forwards" },
      );
      for (let i = 0; i < (big ? 36 : 18); i++) {
        const s = document.createElement("i"),
          a = i * 2.4,
          r = (0.45 + Math.random() * 0.55) * (big ? 205 : 163);
        s.style.background = i % 3 ? hue : "#fffae3";
        el.append(s);
        s.animate(
          [
            { transform: "rotate(" + a + "rad) translateX(8px) scale(.2)" },
            { offset: 0.28, opacity: 1 },
            { transform: "translateY(42px) rotate(" + a + "rad) translateX(" + r + "px) scale(.25)", opacity: 0 },
          ],
          { duration: 480 + Math.random() * 510, easing: "cubic-bezier(.15,.65,.15,1)", fill: "forwards" },
        );
      }
      if (big || style === "orbit") {
        const ring = document.createElement("span");
        el.append(ring);
        ring.animate([{ transform: "scale(.3)" }, { transform: "scale(3.5)", opacity: 0 }], {
          duration: 630,
          fill: "forwards",
        });
      }
      if (navigator.vibrate && window.feedbackVibe?.()) navigator.vibrate(big ? [18, 30, 24] : 12);
    }
    setTimeout(() => el.remove(), quiet ? 1000 : 1950);
    return el;
  };
})();
