// races, Coach, the case sprints, sharing a solve, csTimer import and the artwork settings.
// index.html calls mountStudio once at the end and hands over the bits it needs. ink.js has to load before this one
window.mountStudio = function ({
  $,
  mk,
  esc,
  fmt,
  eff,
  aoN,
  nav,
  icon,
  showView,
  popup,
  modal,
  store, // where the solves get saved. FaceTest has its own, so never write to a storage name by hand in here
  read: D,
  save,
  loadData,
  cases,
  casePic,
  spot,
  goal,
  train,
  algKey,
  stageVal,
}) {
  const btn = (id, text, extra = "") => `<button class="btn ${extra}" id="${id}">${text}</button>`;
  const small = (t) => `<p class="muted">${t}</p>`;
  const bind = (id, fn) => {
    if ($(id)) $(id).onclick = fn;
  };
  const prefs = () => (D().settings ||= {});

  // ---------- the two new tabs ----------
  const raceView = mk("section", { id: "race", class: "view", hidden: "" }),
    coach = mk("section", { id: "coach", class: "view", hidden: "" });
  $("vAlgs").after(raceView, coach);
  function newTab(key, path, name) {
    nav.append(mk("button", { "data-v": key }, icon(path) + "<span>" + name + "</span>"));
  }
  newTab("race", "M5 21V4M5 4h13l-3 4 3 4H5", "Race");
  newTab("coach", "M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0M12 12l9-9", "Coach");

  // ---------- phones: four tabs and More ----------
  // eight don't fit, so you pick the four you use and the rest go in More. computers and tablets still show them all
  const PINS = ["solve", "train", "guides", "stats"],
    pins = () => (Array.isArray(prefs().pins) && prefs().pins.length ? prefs().pins : PINS),
    tabs = () => [...nav.querySelectorAll("[data-v]")],
    more = mk("button", { id: "moreTab", "aria-haspopup": "dialog" }, icon("M5 12h.01M12 12h.01M19 12h.01") + "<span>More</span>");
  nav.append(more);
  function drawPins() {
    const on = pins(),
      now = document.body.dataset.view;
    tabs().forEach((b) => b.classList.toggle("unpinned", !on.includes(b.dataset.v)));
    more.toggleAttribute("data-here", tabs().some((b) => b.dataset.v === now) && !on.includes(now));
  }
  function moreSheet(edit) {
    const on = pins(),
      list = tabs().filter((b) => edit || !on.includes(b.dataset.v));
    popup(
      edit ? "Pick your tabs" : "More",
      (edit ? small("Up to four go along the bottom. The rest stay in More.") : "") +
        `<div class="moreList">${list
          .map((b) => {
            const p = on.includes(b.dataset.v);
            return `<button data-go="${b.dataset.v}" ${edit ? `role="switch" aria-checked="${p}"` : ""} ${edit && !p && on.length > 3 ? "disabled" : ""}>${b.innerHTML}${edit ? "<i></i>" : ""}</button>`;
          })
          .join("")}</div><div class="row">${btn("pinEdit", edit ? "Done" : "Change tabs")}</div>`,
    );
    $("pinEdit").onclick = () => (edit ? modal.close() : moreSheet(true));
    modal.querySelectorAll("[data-go]").forEach(
      (b) =>
        (b.onclick = () => {
          const v = b.dataset.go;
          if (!edit) {
            modal.close();
            return showView(v);
          }
          const next = on.includes(v) ? on.filter((x) => x !== v) : [...on, v];
          if (!next.length) return toast("Keep at least one");
          prefs().pins = next;
          save();
          drawPins();
          moreSheet(true);
          modal.querySelector(`[data-go="${v}"]`).focus();
        }),
    );
  }
  more.onclick = () => moreSheet(false);
  new MutationObserver(drawPins).observe(document.body, { attributes: true, attributeFilter: ["data-view"] });
  drawPins();

  // ---------- scenery and alg pop ups ----------
  // the mountains behind the dial. every copy needs its own gradient names or they share one
  let sceneN = 0;
  const landscape = () => {
    const id = ++sceneN;
    return window.inkScene.replaceAll("dusk", "dusk" + id).replaceAll("sun", "sun" + id);
  };
  $("handPad").after(mk("div", { class: "landscape" }, landscape()));
  const PLACES = ["ardfern", "brodick", "craignish", "lochranza"];
  const updateSkin = () => {
    // the four places are the mint look with their own colors and picture. mint on its own is the mountains, violet is the old look
    const pick = prefs().skin || "ardfern",
      place = PLACES.includes(pick) ? pick : "",
      skin = pick === "violet" ? "violet" : "mint";
    document.documentElement.dataset.skin = skin;
    document.documentElement.dataset.place = place;
    document.body.dataset.print = (prefs().print === "place" && !place ? "" : prefs().print) || (place ? "place" : skin === "mint" ? "summit" : "off"); // the scenery comes with the theme
    // the browser bar goes the same color as the page
    const meta = document.querySelector("meta[name=theme-color]");
    if (meta) meta.content = getComputedStyle(document.documentElement).getPropertyValue("--bg").trim();
    document.body.dataset.split = prefs().manualSplit ? "on" : "off";
  };
  updateSkin();
  window.feedbackVibe = () => !!prefs().vibe;
  const INK = ["ink", "orbit", "quiet"]; // the alg pop up styles that live in ink.js, the rest are in index.html
  const effects = mk(
    "section",
    { class: "card effects" },
    `<div class="studioTitle"><h3>Look</h3>${btn("testFx", "Try a pop up", "pri")}</div>
    <div id="fxStage">${landscape()}<span>Tap to try the alg pop ups</span></div>
    <div class="sets">
      <label><span>Theme</span><select id="skinSel"><option value="ardfern">Ardfern (blue)</option><option value="brodick">Brodick (mint)</option><option value="craignish">Craignish (amber)</option><option value="lochranza">Lochranza (pink)</option><option value="mint">Mountains (mint)</option><option value="violet">Violet</option></select></label>
      <label><span>Scenery behind the timer</span><select id="scenery"><option value="off">Off</option><option value="place">Goes with your theme</option><option value="summit">Sunset</option><option value="ice">Moonrise</option><option value="mono">Black and white</option></select></label>
      <label><span>Buzz on alg pop ups (phones)</span><input type="checkbox" id="vibration"></label>
    </div>`,
  );
  $("setPanel").after(effects);
  $("skinSel").onchange = (e) => {
    prefs().skin = e.target.value;
    updateSkin();
    $("scenery").value = document.body.dataset.print;
    save();
  };
  $("scenery").onchange = (e) => {
    prefs().print = e.target.value;
    updateSkin();
    save();
  };
  $("vibration").onchange = (e) => {
    prefs().vibe = e.target.checked;
    save();
  };
  // shows you a pop up in whatever style you've picked
  let previewN = 0,
    previewT = 0;
  function preview() {
    if (performance.now() - previewT > 4500) previewN = 0;
    previewT = performance.now();
    const tries = [
      ["Sune", "oll"],
      ["T perm", "pll"],
      ["Sledgehammer", "trig"],
      ["F2L pair", "f2l"],
      ["Perfect!", "perf"],
    ];
    const [name, type] = tries[previewN++ % 5],
      style = prefs().floatStyle || "pop";
    if (style === "off") return toast("Alg pop ups are off");
    if (INK.includes(style)) window.inkHit(name, type, $("fxStage"), style, previewN);
    else {
      const el = spot(name, type);
      if (el) $("fxStage").append(el);
    }
  }
  bind("fxStage", preview);
  bind("testFx", preview);
  let toastT;
  function toast(t) {
    let n = $("studioNotice");
    if (!n) {
      n = mk("div", { id: "studioNotice", role: "status" });
      document.body.append(n);
    }
    n.textContent = t;
    n.hidden = false;
    clearTimeout(toastT);
    toastT = setTimeout(() => (n.hidden = true), 3100);
  }
  // a big pop up for a card, sprint or clean case. only if you've picked one of the ink styles, the others do their own thing
  function hit(name, kind, anchor, count) {
    const style = prefs().floatStyle || "pop";
    if (INK.includes(style)) window.inkHit(name, kind, anchor, style, count);
  }

  // ---------- races: the same five scrambles for everyone each week, or pass the cube round ----------
  // it all stays on this device. your unfinished race waits for you, so you can stop halfway
  const RACE_STORE = store + ".race";
  const WEEK = 604800000,
    MONDAY = 345600000; // the first Monday after 1 Jan 1970, so the weeks start on Mondays
  const week = () => Math.floor((Date.now() - MONDAY) / WEEK);
  const weekName = () =>
    new Date(MONDAY + week() * WEEK).toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
      timeZone: "UTC",
    });
  const time = (t) => (t < 0 ? "DNF" : fmt(t));
  const average = (a) =>
    a.length === 5
      ? aoN(
          a.map((t) => ({ t, pen: t < 0 ? "DNF" : "" })),
          5,
        )
      : null;
  // the scrambles come from the week number, so everyone's app makes the same ones without talking to each other
  function roundMoves(seed) {
    let s = seed | 0;
    const rand = (n) => {
      s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
      return Math.floor((s / 4294967296) * n);
    };
    return Array.from({ length: 5 }, () => {
      let axis = -1;
      return Array.from({ length: 21 }, () => {
        let next;
        do next = rand(6);
        while (axis === next >> 1);
        axis = next >> 1;
        return "UDFBRL"[next] + ["", "'", "2"][rand(3)];
      }).join(" ");
    });
  }
  let race = null,
    frame = 0;
  function readRound() {
    try {
      return JSON.parse(localStorage.getItem(RACE_STORE) || "null");
    } catch (e) {
      return null;
    }
  }
  function storeRound() {
    try {
      localStorage.setItem(RACE_STORE, JSON.stringify(race));
    } catch (e) {}
  }
  function renderRace() {
    const last = readRound();
    raceView.innerHTML =
      `<div class="raceHero"><small>Week of ${weekName()} · 3x3</small><h2>Five solves.<br>One average.</h2>${btn("weekly", "This week's race", "pri")}${btn("localRace", "Pass and play")}</div>` +
      small(
        "Everyone gets the same five scrambles this week, new ones every Monday. Scramble with white on top and green in front, on any cube you like.",
      ) +
      (last
        ? `<div class="flexline">${btn("resumeRace", last.done ? "Last results" : "Carry on", "pri")}${small(esc(last.players.map((p) => p.name).join(" · ")))}</div>`
        : "") +
      `<div class="flexline">${btn("copyInvite", "Copy race for Discord")}</div>` +
      small("Copies this week's scrambles as text, so your pals can race you on any timer.");
    bind("copyInvite", () =>
      copy(
        `FaceT race, week of ${weekName()}, 3x3 ao5\n` +
          roundMoves(week())
            .map((s, i) => i + 1 + ". " + s)
            .join("\n") +
          "\n" +
          location.href.split(/[?#]/)[0] +
          "#race",
      ),
    );
    bind("weekly", () => begin(["You"], true));
    bind("resumeRace", () => {
      race = readRound();
      launch();
    });
    bind("localRace", () => {
      popup(
        "Pass and play",
        `<form id="players"><label>Who's playing? One name per line<textarea required rows="5" id="names" maxlength="190" placeholder="Player 1&#10;Player 2"></textarea></label>${small("2 to 8 people. Everyone does the same scramble before you move on to the next one, five solves each.")}<button class="btn pri">Start</button></form>`,
      );
      $("players").onsubmit = (e) => {
        e.preventDefault();
        const names = $("names")
          .value.split("\n")
          .map((x) => x.trim().slice(0, 22))
          .filter(Boolean);
        if (names.length < 2 || names.length > 8 || new Set(names).size !== names.length) {
          $("names").setCustomValidity("It needs 2 to 8 different names.");
          $("names").reportValidity();
          $("names").oninput = () => $("names").setCustomValidity("");
          return;
        }
        modal.close();
        begin(names, false);
      };
    });
  }
  async function copy(t) {
    try {
      await navigator.clipboard.writeText(t);
      toast("Copied");
    } catch (e) {
      popup("Copy this", '<textarea readonly rows="7">' + esc(t) + "</textarea>");
      modal.querySelector("textarea").select();
    }
  }
  function begin(names, weekly) {
    const start = () => {
      modal.close();
      race = {
        weekly,
        seed: weekly ? week() : Date.now(),
        players: names.map((name) => ({ name, times: [] })),
        index: 0,
        done: false,
      };
      storeRound();
      launch();
    };
    const old = readRound();
    if (old && !old.done) {
      popup(
        "You've got a race on the go",
        small("Starting a new one throws it away.") + btn("newMatch", "Start a new one"),
      );
      bind("newMatch", start);
    } else start();
  }
  const arena = mk("dialog", { id: "arena" });
  document.body.append(arena);
  function launch() {
    if (!arena.open) arena.showModal();
    renderArena();
  }
  function leaveRace() {
    cancelAnimationFrame(frame);
    arena.close();
    renderRace();
  }
  arena.oncancel = (e) => {
    e.preventDefault();
    leaveRace();
  };
  function renderArena() {
    arena.onkeyup = arena.onkeydown = null;
    const n = race.players.length,
      player = race.players[race.index % n],
      round = Math.floor(race.index / n);
    arena.innerHTML = `<div class="studioTitle"><h2>${race.weekly ? "Weekly race" : "Pass and play"}</h2>${btn("exitArena", race.done ? "Done" : "Save and leave")}</div><div id="play"></div>`;
    bind("exitArena", leaveRace);
    if (race.done) return raceResults();
    $("play").innerHTML =
      `<div class="muted">Solve ${round + 1} of 5 · ${esc(player.name)}</div><p class="raceMoves">${roundMoves(race.seed)[round]}</p>` +
      `<button id="racePad"><strong>0.00</strong><span>Hold it, then let go when it's green</span></button>` +
      `<div class="flexline" id="judge"></div><p class="muted">${player.times.map(time).join(" · ")}</p>`;
    const pad = $("racePad"),
      clock = pad.firstElementChild,
      tip = pad.lastElementChild;
    let state = "idle", // idle, hold (too early), armed (let go to start), run, result
      start = 0,
      armT = 0,
      result;
    function down() {
      if (state === "run") {
        cancelAnimationFrame(frame);
        result = Math.max(1, Math.round(performance.now() - start));
        state = "result";
        clock.textContent = fmt(result);
        // under 0.3 is a slip, over an hour you've gone for your tea
        if (result < 300 || result >= 3600000) {
          tip.textContent = result < 300 ? "That was a slip, have another go" : "That's an hour, have another go";
          $("judge").innerHTML = btn("redo", "Try again", "pri");
          bind("redo", renderArena);
          return;
        }
        tip.textContent = "How was that?";
        $("judge").innerHTML =
          btn("okTime", "Keep it", "pri") + btn("addTwo", "+2") + btn("markDnf", "DNF") + btn("redo", "Try again");
        const accept = (t) => {
          player.times.push(t);
          race.index++;
          race.done = race.index === 5 * n;
          storeRound();
          renderArena();
        };
        bind("okTime", () => accept(result));
        bind("addTwo", () => accept(result + 2000));
        bind("markDnf", () => accept(-1));
        bind("redo", renderArena);
        return;
      }
      if (state !== "idle") return;
      state = "hold";
      pad.style.color = "var(--red)";
      armT = setTimeout(() => {
        state = "armed";
        pad.style.color = "var(--grn)";
        tip.textContent = "Let go!";
      }, 300);
    }
    function up() {
      clearTimeout(armT);
      pad.style.color = "";
      if (state === "hold") {
        state = "idle";
        return;
      }
      if (state !== "armed") return;
      state = "run";
      start = performance.now();
      tip.textContent = "Tap or press space to stop";
      const tick = () => {
        clock.textContent = fmt(performance.now() - start);
        frame = requestAnimationFrame(tick);
      };
      tick();
    }
    pad.onpointerdown = (e) => {
      e.preventDefault();
      pad.setPointerCapture(e.pointerId);
      down();
    };
    pad.onpointerup = up;
    pad.onpointercancel = () => {
      clearTimeout(armT);
      if (state === "hold" || state === "armed") renderArena();
    };
    arena.onkeydown = (e) => {
      if (e.code === "Space" && state !== "result") {
        e.preventDefault();
        if (!e.repeat) down();
      }
    };
    arena.onkeyup = (e) => {
      if (e.code === "Space") {
        e.preventDefault();
        up();
      }
    };
    arena.onclose = () => clearTimeout(armT);
    pad.focus();
  }
  function raceResults() {
    const results = [...race.players].sort((a, b) => average(a.times) - average(b.times)),
      winner = results[0];
    $("play").innerHTML =
      "<h3>Results</h3>" +
      results
        .map(
          (r) =>
            `<div class="member flexline"><b>${esc(r.name)}</b><span>${r.times.map(time).join(" · ")}</span><strong>${fmt(average(r.times))}</strong></div>`,
        )
        .join("") +
      `<div class="flexline">${btn("copyRace", "Copy results")}${btn("saveRace", "Save image")}</div>`;
    bind("copyRace", () => {
      const t = results
        .map((r) => `${r.name} · ${fmt(average(r.times))} ao5 · ${r.times.map(time).join(" / ")}`)
        .join("\n");
      navigator.clipboard
        .writeText(t)
        .then(() => ($("copyRace").textContent = "Copied"))
        .catch(() => $("play").insertAdjacentHTML("beforeend", `<textarea readonly>${esc(t)}</textarea>`));
    });
    bind("saveRace", () =>
      poster(winner.name, fmt(average(winner.times)), "3x3 average of 5", winner.times.map(time).join("   ")),
    );
  }

  // ---------- 10 case sprint: name the case as fast as you can ----------
  let quizToken = 0;
  function sprint(deck) {
    const list = cases(deck),
      limit = 10,
      tag = ++quizToken;
    let q = 0,
      streak = 0,
      best = 0,
      correct = 0,
      active = true,
      start;
    const elapsed = [],
      misses = [];
    if (list.length < 4) return toast("Add at least four algs for this set first.");
    const shuffle = (a) => {
      const b = a.slice();
      for (let i = b.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [b[i], b[j]] = [b[j], b[i]];
      }
      return b;
    };
    const order = shuffle(list);
    function finish() {
      const ms = elapsed.length ? Math.round(elapsed.reduce((a, b) => a + b, 0) / elapsed.length) : null,
        history = (prefs().sprints ||= []);
      history.push({ d: Date.now(), deck, correct, ms, best, misses: misses.map((c) => c.key) });
      prefs().sprints = history.slice(-100);
      save();
      popup(
        deck + " sprint",
        `<div class="quizFinal">${correct} / ${limit}</div>` +
          small(`Best streak ×${best}${ms ? ` · ${fmt(ms)}s for each one you got` : ""}`) +
          (misses.length
            ? "<h3>Have another look at</h3>" +
              [...new Set(misses)]
                .map(
                  (c) =>
                    `<div class="flexline missed">${casePic(c)}<div><b>${esc(c.name)}</b><br>${esc(D().algs[c.key]?.alg || "")}</div></div>`,
                )
                .join("")
            : "") +
          btn("sprintAgain", "Go again", "pri"),
      );
      bind("sprintAgain", () => sprint(deck));
    }
    function step() {
      if (tag !== quizToken || !modal.open || !active) return;
      if (q >= limit) return finish();
      const c = order[q % order.length],
        options = shuffle([c, ...shuffle(list.filter((a) => a.key !== c.key)).slice(0, 3)]);
      popup(
        deck + " sprint",
        `<div class="flexline"><span>Case ${q + 1} of ${limit}</span><b>Streak ×${streak}</b></div><div id="quizPic">${casePic(c)}</div><div id="answers">${options.map((a, i) => btn("answer" + i, esc(a.name))).join("")}</div><div id="quizNote" aria-live="polite"></div>`,
      );
      start = performance.now();
      options.forEach((a, i) =>
        bind("answer" + i, () => {
          const good = a === c,
            ms = performance.now() - start;
          $("answers")
            .querySelectorAll("button")
            .forEach((b, j) => {
              b.disabled = true;
              b.classList.toggle("right", options[j] === c);
            });
          if (good) {
            correct++;
            streak++;
            best = Math.max(streak, best);
            elapsed.push(ms);
            hit(c.name, deck.toLowerCase(), $("quizPic"), streak);
          } else {
            misses.push(c);
            streak = 0;
            $("answer" + i).classList.add("wrong");
          }
          $("quizNote").innerHTML = good ? fmt(ms) + "s" : esc(c.name) + "<br>" + esc(D().algs[c.key]?.alg || "");
          q++;
          setTimeout(step, good ? 800 : 2250); // longer if you missed it, so you can read the alg
        }),
      );
    }
    modal.addEventListener("close", () => (active = false), { once: true });
    popup("Ready?", "");
    step();
  }

  // ---------- share a solve: as text, or as an image ----------
  function poster(name, bigTime, label, detail) {
    const canvas = document.createElement("canvas"),
      img = new Image(),
      font = 'system-ui, "Segoe UI", Roboto, sans-serif';
    canvas.width = 1200;
    canvas.height = 700;
    const g = canvas.getContext("2d");
    const write = (text, x, y, size, color, max) => {
      g.fillStyle = color;
      g.font = `700 ${size}px ${font}`;
      g.fillText(text, x, y, max);
    };
    img.onload = () => {
      g.drawImage(img, 0, 0, 1200, 700);
      g.fillStyle = "#14121999";
      g.fillRect(0, 0, 1200, 700);
      write("FaceT", 66, 86, 46, "#c6b8f2");
      write(label, 66, 220, 28, "#c6b8f2", 1050);
      write(bigTime, 53, 406, 176, "#ffffff", 1090);
      write(detail, 67, 499, 36, "#ffffff", 1050);
      write(name, 67, 631, 32, "#ffffff", 860);
      write(new Date().toLocaleDateString("en-GB"), 980, 632, 24, "#ffffff");
      canvas.toBlob((blob) => download(blob, "FaceT-result.png"));
    };
    img.src =
      "data:image/svg+xml;charset=utf-8," +
      encodeURIComponent(window.inkScene.replace("<svg ", '<svg width="1200" height="700" '));
  }
  function download(blob, file) {
    const a = mk("a", { download: file, href: URL.createObjectURL(blob) });
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 30000);
  }
  function share(s, title) {
    const turns = s.n ? `${s.n} moves · ${((s.n * 1000) / s.t).toFixed(2)} TPS` : "";
    const text =
      title + " · " + fmt(eff(s)) + (s.pen === "+2" ? "+" : "") + "\n" + (s.scr || "") + (turns ? "\n" + turns : "");
    popup(
      "Share solve",
      `<p class="sharePreview">${esc(text)}</p><div class="flexline">${btn("copySolve", "Copy text")}${btn("png", "Save image", "pri")}${navigator.share ? btn("nativeShare", "Share…") : ""}</div>`,
    );
    bind("copySolve", () => {
      modal.close();
      copy(text);
    });
    bind("png", () => poster("", fmt(eff(s)), title, turns || s.d));
    bind("nativeShare", () => navigator.share({ text }).catch(() => {}));
  }

  // ---------- Coach: what's costing you the most time ----------
  let windowSize = 12; // how many solves it looks at
  const stages = ["Cross", "F2L", "OLL", "PLL"],
    shares = [0.133, 0.517, 0.15, 0.2], // about how a solve splits up
    colors = ["#5db08a", "#d4a65e", "#6e9be8", "#dd7480"];
  const avg = (a) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0);
  const TIPS = [
    "Try planning the whole cross before your first turn.",
    "Slow down while you put a pair in, and find the next one before it's done.",
    "Name the shape before you start the alg.",
    "Look at two sides next to each other for blocks first.",
  ];
  function renderCoach() {
    const session = D().curBy?.full || D().cur,
      list = D().solves.filter((s) => s.mode === "full" && s.sess === session && s.pen !== "DNF"),
      sample = list.slice(-windowSize),
      times = sample.map(eff),
      target = goal() * 1000,
      mean = avg(times),
      under = times.filter((t) => t < target).length;
    // stage times come from the smart cube, or from splits you tapped yourself
    const split = sample.flatMap((s) => {
      if (s.manualCFOP) return [s.manualCFOP];
      if (s.hand || !s.rows?.length) return [];
      const t = ["cross", "f2l", "oll", "pll"].map((k) => stageVal(s, k) || 0);
      return t.some(Boolean) ? [t] : [];
    });
    const breakdown = stages.map((name, i) => ({
      name,
      i,
      now: avg(split.map((r) => r[i])),
      aim: shares[i] * (target || mean),
    }));
    const focus = breakdown.slice().sort((a, b) => b.now - b.aim - (a.now - a.aim))[0];
    // how long you stop before each F2L pair
    const smart = sample.filter((s) => !s.hand && s.rows?.length),
      pairs = Array.from({ length: 4 }, (_, i) =>
        smart.flatMap((s) =>
          s.rows.filter((r) => r.L === 2 + i && r.name !== "Already solved").map((r) => r.pause || 0),
        ),
      ),
      slow = pairs.map((a, i) => ({ i, ms: avg(a) })).sort((a, b) => b.ms - a.ms)[0];
    // the cases you stop and stare at the longest
    const weak = new Map();
    for (const s of smart)
      for (const r of s.rows) {
        if (!r.key || !r.name || r.slip || !algKey(r.key)) continue;
        const a = weak.get(r.key) || { name: r.name, key: algKey(r.key), pauses: [] };
        a.pauses.push(r.pause || 0);
        weak.set(r.key, a);
      }
    const drills = [...weak.values()].sort((a, b) => avg(b.pauses) - avg(a.pauses)).slice(0, 5),
      last = (prefs().sprints || []).at(-1);

    const stageRows = breakdown
      .map(
        (a) =>
          `<div class="flexline"><b>${a.name}</b><span>${split.length ? fmt(a.now) : "–"}${a.aim ? " / " + fmt(a.aim) : ""}</span></div><div class="meter"><i style="background:${colors[a.i]};width:${Math.min(100, (70 * a.now) / (a.aim || 1000))}%"></i></div>`,
      )
      .join("");
    const stageTip = split.length
      ? focus.now > focus.aim
        ? `${focus.name}'s about ${fmt(focus.now - focus.aim)}s over. ${TIPS[focus.i]}`
        : "Every stage is on pace, nice."
      : "Connect a smart cube to see your stages, or turn on splits and tap as you finish each one.";
    const pairRows = pairs.some((a) => a.length)
      ? small(`You stop the longest before pair ${slow.i + 1}, about ${fmt(slow.ms)}s`) +
        pairs
          .map(
            (a, i) =>
              `<div class="flexline"><span>Pair ${i + 1}</span><b>${a.length ? fmt(avg(a)) + "s" : "–"}</b></div><div class="meter plain"><i style="width:${(100 * avg(a)) / (slow.ms || 1)}%"></i></div>`,
          )
          .join("")
      : small(
          "A smart cube can see how long you stop before each pair. No smart cube? Try a slow solve at 90 BPM, one turn per beat, and don't stop between pairs.",
        );
    const drillRows = drills
      .map(
        (a, i) =>
          `<div class="flexline"><span>${esc(a.name)} · ${fmt(avg(a.pauses))}s stopped</span>${btn("drill" + i, "Drill")}</div>`,
      )
      .join("");

    coach.innerHTML =
      `<div class="studioTitle"><h2>Coach</h2><select id="windowSize" aria-label="How many solves">${[5, 12, 50, 100].map((n) => `<option ${n === windowSize ? "selected" : ""} value="${n}">Last ${n}</option>`).join("")}</select></div>` +
      `<div class="coachHero"><small>${sample.length} ${sample.length === 1 ? "solve" : "solves"}</small><h2>${times.length ? fmt(mean) + " mean" : "No solves yet"}</h2><p>${target ? (times.length ? `${under} under ${fmt(target)}, that's ${Math.round((under / times.length) * 100)}%` : `Your goal's ${fmt(target)}`) : "Set a goal and every stage gets its own target."}</p>${btn("coachGoal", target ? "Change goal" : "Set a goal", "pri")}</div>` +
      `<div class="columns"><section><h3>Your stages</h3>${small(`From ${split.length} ${split.length === 1 ? "solve" : "solves"}, next to ${target ? "your goal" : "a usual split"}`)}${stageRows}${small(stageTip)}${btn("switchSplit", prefs().manualSplit ? "Turn off splits" : "Turn on splits")}</section>` +
      `<section><h3>F2L lookahead</h3>${pairRows}${btn("practiceBpm", "Open metronome")}<h3>Cases to go over</h3>${drillRows || small("The cases you're slowest to spot show up here.")}</section></div>` +
      `<section class="studioBox"><h3>10 case sprint</h3>${small(last ? `Last one: ${esc(last.deck)}, ${last.correct} out of 10, best streak ×${last.best}` : "Ten cases. Pick the right name before the next one shows up.")}<div class="flexline">${["F2L", "OLL", "PLL"].map((k) => btn("sprint" + k, k + " sprint")).join("")}</div></section>`;

    $("windowSize").onchange = (e) => {
      windowSize = +e.target.value;
      renderCoach();
    };
    bind("coachGoal", () => $("sGoal").click());
    bind("switchSplit", () => {
      prefs().manualSplit = !prefs().manualSplit;
      save();
      updateSkin();
      renderCoach();
      if (!prefs().manualSplit) return;
      popup(
        "Splits",
        small(
          "On the normal timer, press S or tap the split button when you finish the cross, F2L and OLL. Then stop like you usually do after PLL. Missed one? Your time still counts, it just won't have splits.",
        ) + btn("backTimer", "Go to timer", "pri"),
      );
      bind("backTimer", () => {
        modal.close();
        showView("solve");
      });
    });
    bind("practiceBpm", () => {
      showView("solve");
      $("beat").click();
    });
    drills.forEach((a, i) => bind("drill" + i, () => train(a.key)));
    stages.slice(1).forEach((k) => bind("sprint" + k, () => sprint(k)));
  }

  // ---------- splits: tap or press S as you finish each stage on the normal timer ----------
  const splitBtn = mk("button", { id: "markPhase", class: "btn", hidden: "" });
  $("handPad").append(splitBtn);
  let marks = [];
  function showMark() {
    splitBtn.hidden = marks.length >= 3;
    splitBtn.textContent = stages[marks.length] + " done (S)";
  }

  // ---------- backup file and csTimer import ----------
  const vault = mk(
    "section",
    { class: "card", id: "vault" },
    `<h3>Files</h3>${small("Save everything to a file, or bring your 3x3 times over from csTimer.")}<div class="flexline">${btn("localOut", "Download backup")}${btn("csIn", "Import csTimer")}<input type="file" id="csFile" hidden accept=".json,.txt"></div>`,
  );
  $("bOut").closest(".card").after(vault);
  bind("localOut", () =>
    download(
      new Blob([JSON.stringify(D())], { type: "application/json" }),
      "FaceT-" + new Date().toISOString().slice(0, 10) + ".json",
    ),
  );
  bind("csIn", () => $("csFile").click());
  // csTimer keeps each solve as [[penalty, time], scramble, comment, when]. anything that isn't a normal 3x3 solve gets skipped
  function fromCsTimer(rows, id) {
    const solves = [];
    for (const row of rows) {
      if (!Array.isArray(row) || !Array.isArray(row[0])) continue;
      const [[pen, t], scr, , when] = row;
      if (![-1, 0, 2000].includes(pen)) continue;
      if (!Number.isSafeInteger(t) || t <= 0 || t > 86400000) continue;
      if (typeof scr !== "string" || scr.length > 300 || !/^([URFDLB][2']?\s*)*$/.test(scr.trim())) continue;
      if (!Number.isFinite(when) || when < 0 || when > 1e11) continue;
      const date = new Date(when * 1000);
      solves.push({
        t,
        pen: pen === -1 ? "DNF" : pen ? "+2" : "",
        scr,
        rows: [],
        hand: true,
        rots: 0,
        n: 0,
        cube: "",
        d: new Date(+date - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16).replace("T", " "),
        mode: "full",
        sess: id,
      });
    }
    return solves;
  }
  $("csFile").onchange = async (e) => {
    const f = e.target.files[0];
    e.target.value = "";
    if (!f) return;
    try {
      const items = Object.entries(JSON.parse(await f.text())).filter(
        ([k, v]) => /^session\d+$/.test(k) && Array.isArray(v) && v.length,
      );
      if (!items.length) throw Error("no sessions");
      popup(
        "Import from csTimer",
        small("Pick a 3x3 session. It goes into its own session here, so it won't mix with your other times.") +
          `<select id="csChoice">${items.map(([k, v], i) => `<option value="${i}">${k} · ${v.length} solves</option>`).join("")}</select>` +
          btn("doImport", "Import", "pri"),
      );
      bind("doImport", () => {
        const [name, rows] = items[+$("csChoice").value],
          id = "cs" + Date.now(),
          solves = fromCsTimer(rows, id);
        modal.close();
        if (!solves.length) return toast("Couldn't find any 3x3 times in that session.");
        const d = D();
        d.solves.push(...solves);
        d.sessions.push({ id, name: "csTimer " + name, mode: "full" });
        d.cur = id;
        d.curBy = { ...d.curBy, full: id };
        save();
        toast(`Brought over ${solves.length} solves`);
        setTimeout(() => location.reload(), 900); // easiest way to get every list to pick them up
      });
    } catch (err) {
      toast("That's not a csTimer export. Use Export to file in csTimer.");
    }
  };

  return {
    share,
    sprint,
    hit,
    view(v) {
      raceView.hidden = v !== "race";
      coach.hidden = v !== "coach";
      if (v === "race") renderRace();
      if (v === "coach") renderCoach();
      if (v === "settings") {
        $("skinSel").value = prefs().skin || "ardfern";
        $("scenery").value = document.body.dataset.print;
        $("vibration").checked = !!prefs().vibe;
      }
    },
    updated() {
      updateSkin();
      if (!coach.hidden) renderCoach();
    },
    startSplit(enabled) {
      marks = [];
      splitBtn.hidden = true;
      if (enabled && prefs().manualSplit) showMark();
    },
    mark(t) {
      if (splitBtn.hidden || marks.length >= 3) return;
      marks.push(Math.round(t));
      showMark();
    },
    finish(t) {
      splitBtn.hidden = true;
      return marks.length === 3 && marks[2] <= t
        ? [marks[0], marks[1] - marks[0], marks[2] - marks[1], t - marks[2]]
        : undefined;
    },
  };
};
