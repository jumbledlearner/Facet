// Notes mode (FaceTest only). Click, or press and hold, anything on screen to change its wording or leave a note about it.
// The wee lock next to the Notes button is for when you want the app to work as normal: locked on = pressing things adds notes, open = it doesn't.
// Everything's kept on this device under its own name (facet.notes), so app updates and resetting your solves don't touch it.
// Nothing gets sent anywhere. Copy or save the list from the Notes button when you want to pass it on.
// It does nothing at all until it's switched on in Settings.
(() => {
  const KEY = "facet.notes",
    CATS = ["Wording", "Bug", "Design", "Teaching", "Suggestion"];
  let S = { on: false, add: true, list: [] }; // add = the lock
  try {
    S = Object.assign(S, JSON.parse(localStorage.getItem(KEY)) || {});
  } catch (e) {}
  const save = () => {
    try {
      localStorage.setItem(KEY, JSON.stringify(S));
    } catch (e) {}
  };
  const live = () => S.list.filter((n) => !n.gone),
    norm = (t) => (t || "").replace(/\s+/g, " ").trim(),
    esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]),
    mine = (el) => !!(el && el.closest && el.closest("#ntPop,#ntPill,#ntPanel"));
  const docs = new Map(); // each page it's watching (the app, and the guides inside it) -> its observer
  const guideWin = () => {
    try {
      return document.getElementById("guideFrame")?.contentWindow || null;
    } catch (e) {
      return null;
    }
  };

  // ---------- which thing did you press? ----------
  const WORDS = ".pieceWord,.tapMove";
  function pickEl(t) {
    if (!t || t.nodeType !== 1) t = t && t.parentElement;
    if (!t) return null;
    const svg = t.closest("svg");
    if (svg) t = svg.closest("button,a") || svg;
    // a word or a move you can tap inside a sentence: you mean the sentence
    const word = t.closest(WORDS);
    if (word) t = word.parentElement.closest("p,li,span,div") || word.parentElement;
    return /^(BODY|HTML)$/.test(t.tagName) ? null : t;
  }
  const kindOf = (el) =>
    el.tagName === "CANVAS" || el.closest("#cube,.cubie")
      ? "Picture or animation"
      : el.closest("button,a,select,input,summary")
        ? "Button"
        : /\b(alg|seq|move)\b/i.test(el.className + " " + (el.parentElement?.className || "")) || el.tagName === "CODE"
          ? "Algorithm"
          : el.tagName === "svg"
            ? "Icon"
            : "Text";
  // can its words be swapped? only plain bits of text, never something with buttons or pictures inside it
  const wordy = (el) => {
    const t = norm(el.textContent);
    return !!t && t.length <= 600 && !/^(CANVAS|INPUT|SELECT|TEXTAREA|svg|IFRAME|BODY|HTML)$/.test(el.tagName) && !el.querySelector(`button:not(${WORDS}),input,select,canvas,iframe,textarea`);
  };
  function pathOf(el) {
    const out = [];
    for (let e = el; e && e.nodeType === 1 && e.tagName !== "BODY"; e = e.parentElement) {
      if (e.id) {
        out.unshift("#" + CSS.escape(e.id));
        break;
      }
      let n = 1;
      for (let s = e.previousElementSibling; s; s = s.previousElementSibling) if (s.tagName === e.tagName) n++;
      out.unshift(e.tagName.toLowerCase() + ":nth-of-type(" + n + ")");
    }
    return out.join(" > ");
  }
  // where you were, in words, so the note makes sense later
  function whereNow(inGuide) {
    const cap = (s) => (s ? s[0].toUpperCase() + s.slice(1) : "");
    const view = cap(document.body.dataset.view || "");
    if (!inGuide) return view || "App";
    try {
      return guideWin().eval(
        "(()=>{let s='Guides › '+puzzle.name+' '+lesson.tag+' › '+(step+1)+'. '+lesson.name;" +
          "if(lesson.cases&&lesson.cases.length>1){const c=lesson.cases.find(c=>c.id===lesson.shape);if(c)s+=' › '+c.name}" +
          "if(typeof parting==='function'&&parting())s+=' › part '+(partNo+1)+' of '+partList.length+' ('+part().n+')';return s})()",
      );
    } catch (e) {
      return "Guides";
    }
  }

  // ---------- showing your notes and wording on the page ----------
  function findAll(n, doc) {
    const out = [];
    let el = null;
    try {
      el = doc.querySelector(n.path);
    } catch (e) {}
    const fits = (e) => e.dataset.nt === n.id || (n.orig ? norm(e.textContent) === n.orig : true);
    if (el && fits(el)) out.push(el);
    if (n.orig && n.repl != null)
      for (const e of doc.getElementsByTagName(n.tag)) if (e !== el && e.childElementCount < 9 && !mine(e) && fits(e)) out.push(e);
    return out;
  }
  function refresh(doc) {
    const inGuide = doc !== document;
    doc.querySelectorAll(".nt-has").forEach((e) => {
      e.classList.remove("nt-has");
      if (e.dataset.nt && !live().some((n) => n.id === e.dataset.nt)) putBack(e);
    });
    for (const n of live()) {
      if (!!n.frame !== inGuide) continue;
      for (const el of findAll(n, doc)) {
        el.classList.add("nt-has");
        if (n.repl != null && n.repl !== n.orig && norm(el.textContent) !== norm(n.repl)) {
          if (el._ntWas == null) el._ntWas = el.innerHTML;
          el.textContent = n.repl;
        }
        el.dataset.nt = n.id;
      }
    }
    docs.get(doc)?.takeRecords(); // those were our own changes, don't react to them
  }
  function putBack(el) {
    if (el._ntWas != null) {
      el.innerHTML = el._ntWas;
      el._ntWas = null;
    }
    delete el.dataset.nt;
    el.classList.remove("nt-has");
  }
  const refreshAll = () => {
    hook();
    for (const d of docs.keys()) refresh(d);
    pill();
  };
  let rT = 0;
  const soon = () => {
    clearTimeout(rT);
    rT = setTimeout(refreshAll, 250);
  };

  // ---------- press and hold, or right click ----------
  const CSS_PAGE =
    ".nt-has{outline:1.5px dashed #f2b63d!important;outline-offset:2px}" +
    ".nt-on,.nt-on *{-webkit-touch-callout:none}.nt-on :not(input):not(textarea){-webkit-user-select:none;user-select:none}";
  function watch(doc) {
    if (docs.has(doc) || !doc.body) return;
    const st = doc.createElement("style");
    st.id = "ntStyle";
    st.textContent = CSS_PAGE;
    doc.head.append(st);
    doc.body.classList.toggle("nt-on", S.add);
    let hold = null,
      down = null, // where the mouse went down, so dragging a puzzle round doesn't count as a click
      swallow = 0;
    const off = () => {
      clearTimeout(hold?.t);
      hold = null;
    };
    const H = {
      contextmenu: (e) => {
        if (!S.add || mine(e.target)) return;
        e.preventDefault();
        if (Date.now() - swallow > 800) open(e.target, doc, e.clientX, e.clientY);
      },
      pointerdown: (e) => {
        off();
        down = e.pointerType === "mouse" ? [e.clientX, e.clientY] : null;
        if (!S.add || e.pointerType === "mouse" || mine(e.target)) return;
        const x = e.clientX,
          y = e.clientY,
          t = e.target;
        hold = {
          x,
          y,
          t: setTimeout(() => {
            hold = null;
            swallow = Date.now();
            open(t, doc, x, y);
          }, 550),
        };
      },
      pointermove: (e) => {
        if (hold && Math.hypot(e.clientX - hold.x, e.clientY - hold.y) > 10) off();
      },
      pointerup: off,
      pointercancel: off,
      // a dropdown opens on the way down, before there's been a click
      mousedown: (e) => {
        if (!S.add || !down || e.button || mine(e.target) || !e.target.closest?.("select")) return;
        e.preventDefault();
        down = null;
        swallow = Date.now();
        open(e.target, doc, e.clientX, e.clientY);
      },
      // the tap that ends a long press shouldn't press the button underneath as well
      click: (e) => {
        // with a mouse, one click is enough. e.detail is 0 when it came from the keyboard or from code, and those are left alone
        if (S.add && down && e.detail && !mine(e.target)) {
          e.preventDefault();
          e.stopPropagation();
          if (Math.hypot(e.clientX - down[0], e.clientY - down[1]) < 7) open(e.target, doc, e.clientX, e.clientY);
          return;
        }
        if (S.add && Date.now() - swallow < 800 && !mine(e.target)) {
          swallow = 0;
          e.preventDefault();
          e.stopPropagation();
        }
      },
    };
    for (const k in H) doc.addEventListener(k, H[k], true);
    const ob = new (doc.defaultView.MutationObserver)(soon);
    ob.observe(doc.body, { childList: true, subtree: true, characterData: true });
    ob._H = H;
    docs.set(doc, ob);
  }
  function unwatch(doc) {
    const ob = docs.get(doc);
    if (!ob) return;
    ob.disconnect();
    try {
      for (const k in ob._H) doc.removeEventListener(k, ob._H[k], true);
      doc.querySelectorAll("[data-nt]").forEach(putBack);
      doc.getElementById("ntStyle")?.remove();
      doc.body.classList.remove("nt-on");
    } catch (e) {}
    docs.delete(doc);
  }
  // the guides are a page inside the page, and it gets swapped for a new one now and then
  function hook() {
    for (const d of [...docs.keys()]) if (d !== document && !d.defaultView) docs.delete(d);
    if (!S.on) return;
    watch(document);
    const f = document.getElementById("guideFrame");
    if (!f) return;
    if (!f._nt) {
      f._nt = true;
      f.addEventListener("load", soon);
    }
    try {
      if (f.contentDocument?.readyState === "complete") watch(f.contentDocument);
    } catch (e) {}
  }

  // ---------- the wee box ----------
  const UI = document.createElement("style");
  UI.textContent = `
#ntPop,#ntPanel{position:fixed;z-index:2147483000;background:var(--panel,#1b1e23);color:var(--ink,#eef0f3);border:1px solid var(--line,#2e333b);border-radius:14px;box-shadow:0 14px 40px #0009;font:14px/1.4 Inter,system-ui,sans-serif}
#ntPop{width:min(330px,calc(100vw - 16px));padding:12px;max-height:calc(100vh - 16px);overflow:auto}
#ntPop *,#ntPanel *{box-sizing:border-box;font-family:inherit}
.nt-top{display:flex;gap:8px;align-items:flex-start;margin-bottom:8px}.nt-top b{font-size:12px;color:var(--soft,#9aa1ac);display:block}.nt-top span{flex:1;min-width:0}.nt-top i{font-style:normal;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.nt-x,.nt-up{background:none;border:1px solid var(--line,#2e333b);color:inherit;border-radius:8px;min-width:34px;height:34px;cursor:pointer;font-size:13px;padding:0 8px}
.nt-cats{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 8px}.nt-cats button,.nt-b{background:none;border:1px solid var(--line,#2e333b);color:inherit;border-radius:99px;padding:6px 11px;font-size:13px;cursor:pointer;min-height:34px}
.nt-cats [aria-pressed=true]{background:#f2b63d;border-color:#f2b63d;color:#17130a;font-weight:650}
#ntPop label{display:block;font-size:12px;color:var(--soft,#9aa1ac);margin:6px 0 3px}
#ntPop textarea{width:100%;min-height:58px;resize:vertical;background:var(--bg,#101216);color:inherit;border:1px solid var(--line,#2e333b);border-radius:9px;padding:8px;font-size:15px;line-height:1.4}
.nt-row{display:flex;gap:8px;margin-top:10px;flex-wrap:wrap}.nt-row .nt-go{background:#f2b63d;border-color:#f2b63d;color:#17130a;font-weight:650}.nt-row .nt-sp{flex:1}
#ntPill{position:fixed;z-index:2147482000;left:10px;bottom:calc(84px + env(safe-area-inset-bottom));display:flex;background:var(--panel,#1b1e23);color:var(--ink,#eef0f3);border:1px solid #f2b63d;border-radius:99px;overflow:hidden;opacity:.9}
#ntPill button{background:none;border:0;border-radius:0;color:inherit;font:600 13px Inter,system-ui,sans-serif;padding:0 12px;min-height:40px;cursor:pointer}#ntPill .nt-lock{display:flex;align-items:center;justify-content:center;width:44px;padding:0;border-left:1px solid #f2b63d80}#ntPill .nt-lock[aria-pressed=true]{background:#f2b63d;color:#17130a}
@media(min-width:900px){#ntPill{bottom:14px}}
#ntPanel{inset:auto 8px calc(8px + env(safe-area-inset-bottom)) 8px;max-width:560px;margin:auto;max-height:min(78vh,640px);display:flex;flex-direction:column;padding:12px}
.nt-list{overflow:auto;margin:8px -4px;padding:0 4px;flex:1}.nt-it{border-top:1px solid var(--line,#2e333b);padding:9px 0}.nt-it small{color:var(--soft,#9aa1ac);display:block}.nt-it s{color:var(--soft,#9aa1ac)}.nt-it p{margin:3px 0}.nt-tag{font-size:11px;font-weight:700;color:#f2b63d;text-transform:uppercase;letter-spacing:.04em}
#ntPanel select{background:var(--bg,#101216);color:inherit;border:1px solid var(--line,#2e333b);border-radius:8px;min-height:34px;padding:0 8px;font-size:13px}`;
  let cur = null; // {el, doc, n} the thing the box is about
  function close() {
    document.getElementById("ntPop")?.remove();
    cur = null;
  }
  function open(target, doc, x, y, note) {
    let el = note ? null : pickEl(target);
    if (!note && (!el || mine(el))) return;
    const inGuide = doc !== document;
    const old = note || (el.dataset.nt && live().find((n) => n.id === el.dataset.nt)) || null;
    close();
    cur = { el, doc, n: old, cat: old ? old.cat : null };
    const p = document.createElement("div");
    p.id = "ntPop";
    p.setAttribute("role", "dialog");
    p.setAttribute("aria-label", "Note");
    document.body.append(p);
    const draw = () => {
      const e = cur.el,
        o = cur.n,
        orig = o ? o.orig : e && wordy(e) ? norm(e._ntWas != null ? divText(e._ntWas) : e.textContent) : "",
        kind = o ? o.kind : kindOf(e),
        cat = cur.cat || (kind === "Text" || kind === "Algorithm" ? "Wording" : "Suggestion");
      cur.cat = cat;
      cur.orig = orig;
      cur.kind = kind;
      p.innerHTML =
        `<div class="nt-top"><span><b>${esc(kind)}</b><i>${esc(orig || (o && o.label) || label(e))}</i></span>${o || !e || !e.parentElement || e.parentElement.tagName === "BODY" ? "" : '<button class="nt-up" title="Pick the bit around this instead">Wider</button>'}<button class="nt-x" aria-label="Close">✕</button></div>` +
        `<div class="nt-cats">${CATS.map((c) => `<button aria-pressed="${c === cat}">${c}</button>`).join("")}</div>` +
        (orig ? `<label for="ntRepl">Change the wording to</label><textarea id="ntRepl">${esc(o && o.repl != null ? o.repl : orig)}</textarea>` : "") +
        `<label for="ntNote">Note</label><textarea id="ntNote" placeholder="What needs changing?">${esc(o ? o.note : "")}</textarea>` +
        `<div class="nt-row">${o ? '<button class="nt-b nt-del">Delete</button>' : ""}<span class="nt-sp"></span><button class="nt-b nt-no">Cancel</button><button class="nt-b nt-go">Save</button></div>`;
      place();
    };
    const place = () => {
      let px = x,
        py = y;
      if (inGuide) {
        const r = document.getElementById("guideFrame").getBoundingClientRect();
        px += r.left;
        py += r.top;
      }
      const w = p.offsetWidth,
        h = p.offsetHeight;
      p.style.left = Math.max(8, Math.min(innerWidth - w - 8, px - w / 2)) + "px";
      p.style.top = Math.max(8, Math.min(innerHeight - h - 8, py + 18 + h < innerHeight - 8 ? py + 18 : py - h - 18)) + "px";
    };
    p.addEventListener("click", (ev) => {
      const b = ev.target.closest("button");
      if (!b) return;
      if (b.classList.contains("nt-x") || b.classList.contains("nt-no")) return close();
      if (b.classList.contains("nt-up")) {
        cur.el = cur.el.parentElement;
        cur.cat = null;
        return draw();
      }
      if (b.parentElement.classList.contains("nt-cats")) {
        cur.cat = b.textContent;
        p.querySelectorAll(".nt-cats button").forEach((x) => x.setAttribute("aria-pressed", x === b));
        return;
      }
      if (b.classList.contains("nt-del")) {
        cur.n.gone = Date.now();
        save();
        close();
        return refreshAll();
      }
      if (b.classList.contains("nt-go")) {
        const repl = p.querySelector("#ntRepl")?.value,
          text = p.querySelector("#ntNote").value.trim(),
          changed = repl != null && norm(repl) !== cur.orig;
        if (!text && !changed && !cur.n) return p.querySelector("#ntNote").focus();
        const n = cur.n || { id: "n" + Date.now().toString(36) + Math.floor(Math.random() * 1e3), t: Date.now(), frame: inGuide, tag: cur.el.tagName, path: pathOf(cur.el), orig: cur.orig, kind: cur.kind, label: label(cur.el), where: whereNow(inGuide) };
        n.cat = cur.cat;
        n.note = text;
        n.repl = changed ? repl.trim() : null;
        n.edited = Date.now();
        if (!cur.n) S.list.push(n);
        if (cur.el) cur.el.dataset.nt = n.id;
        save();
        close();
        refreshAll();
        if (document.getElementById("ntPanel")) panel();
      }
    });
    draw();
    if (matchMedia("(pointer:fine)").matches) p.querySelector("#ntNote").focus();
  }
  const divText = (html) => {
    const d = document.createElement("div");
    d.innerHTML = html;
    return d.textContent;
  };
  // something to call it when it has no words of its own
  const label = (el) =>
    !el ? "" : norm(el.getAttribute("aria-label") || el.title || el.alt || "") || (el.id ? "#" + el.id : "") || norm(el.textContent).slice(0, 80) || el.tagName.toLowerCase() + (el.className && typeof el.className === "string" ? "." + el.className.split(" ")[0] : "");

  // ---------- the list ----------
  function pill() {
    let b = document.getElementById("ntPill");
    if (!S.on) return b?.remove();
    if (!b) {
      b = document.createElement("div");
      b.id = "ntPill";
      b.innerHTML = '<button class="nt-open"></button><button class="nt-lock"></button>';
      b.firstChild.onclick = () => (document.getElementById("ntPanel") ? document.getElementById("ntPanel").remove() : panel());
      b.lastChild.onclick = () => lock(!S.add);
      document.body.append(b);
    }
    const n = live().length,
      l = b.lastChild;
    b.firstChild.textContent = n ? "Notes · " + n : "Notes";
    if (l.getAttribute("aria-pressed") === String(S.add)) return;
    l.setAttribute("aria-pressed", S.add);
    l.setAttribute("aria-label", "Press things to add notes");
    l.title = S.add ? "On: click or hold anything to add a note. Tap to use the app as normal" : "Off: the app works as normal. Tap to add notes";
    l.innerHTML = `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="${S.add ? "M8 11V7a4 4 0 0 1 8 0v4" : "M8 11V7a4 4 0 0 1 7.8-1.3"}"/></svg>`;
  }
  // the quick toggle. your notes and wording stay on the page either way
  function lock(v) {
    S.add = v;
    save();
    close();
    for (const d of docs.keys()) d.body?.classList.toggle("nt-on", v);
    pill();
  }
  let filt = "All";
  function panel() {
    document.getElementById("ntPanel")?.remove();
    const d = document.createElement("div");
    d.id = "ntPanel";
    d.setAttribute("role", "dialog");
    d.setAttribute("aria-label", "Your notes");
    const gone = S.list.filter((n) => n.gone),
      show = filt === "Deleted" ? gone : live().filter((n) => filt === "All" || n.cat === filt);
    d.innerHTML =
      `<div class="nt-top" style="align-items:center;margin:0"><span><strong>Your notes</strong></span><select aria-label="Show">${["All", ...CATS, "Deleted"].map((c) => `<option${c === filt ? " selected" : ""}>${c}</option>`).join("")}</select><button class="nt-x" aria-label="Close">✕</button></div>` +
      `<div class="nt-list">${
        show.length
          ? show
              .slice()
              .reverse()
              .map(
                (n) =>
                  `<div class="nt-it" data-id="${n.id}"><span class="nt-tag">${esc(n.cat)}</span><small>${esc(n.where)} · ${esc(n.kind)}</small>` +
                  (n.repl != null ? `<p><s>${esc(n.orig)}</s></p><p>${esc(n.repl)}</p>` : `<p><i>${esc(n.orig || n.label)}</i></p>`) +
                  (n.note ? `<p>${esc(n.note)}</p>` : "") +
                  `<div class="nt-row" style="margin-top:6px">${n.gone ? '<button class="nt-b" data-a="back">Restore</button><button class="nt-b" data-a="kill">Remove for good</button>' : '<button class="nt-b" data-a="edit">Edit</button><button class="nt-b" data-a="del">Delete</button>'}</div></div>`,
              )
              .join("")
          : `<p style="color:var(--soft,#9aa1ac);padding:14px 0">${filt === "Deleted" ? "Nothing deleted." : "Nothing here yet. Lock the padlock, then click or press and hold anything to add a note."}</p>`
      }</div>` +
      `<div class="nt-row" style="margin:0"><button class="nt-b nt-go" data-a="copy">Copy all</button><button class="nt-b" data-a="file">Save as a text file</button>${show.length ? `<button class="nt-b" data-a="clear">${filt === "Deleted" ? "Empty deleted" : "Clear notes"}</button>` : ""}<span class="nt-sp"></span><button class="nt-b" data-a="off">Turn Notes off</button></div>`;
    document.body.append(d);
    d.querySelector("select").onchange = (e) => {
      filt = e.target.value;
      panel();
    };
    d.addEventListener("click", async (ev) => {
      const b = ev.target.closest("button");
      if (!b) return;
      if (b.classList.contains("nt-x")) return d.remove();
      const a = b.dataset.a,
        n = S.list.find((x) => x.id === b.closest(".nt-it")?.dataset.id);
      if (a === "edit") return open(null, n.frame ? guideWin()?.document || document : document, innerWidth / 2, 60, n), (cur.doc = document);
      if (a === "del") n.gone = Date.now();
      if (a === "back") delete n.gone;
      if (a === "kill") S.list = S.list.filter((x) => x !== n);
      // clears what's in the list you're looking at. it asks first, and cleared notes stay in Deleted until you empty that too
      if (a === "clear") {
        if (!b.dataset.sure) {
          b.dataset.sure = "1";
          b.textContent = filt === "Deleted" ? `Remove ${show.length} for good?` : `Clear ${show.length}? Tap again`;
          setTimeout(() => {
            if (!b.isConnected) return;
            delete b.dataset.sure;
            b.textContent = filt === "Deleted" ? "Empty deleted" : "Clear notes";
          }, 4000);
          return;
        }
        if (filt === "Deleted") S.list = S.list.filter((x) => !x.gone);
        else for (const x of show) x.gone = Date.now();
      }
      if (a === "off") return api.set(false);
      if (a === "copy") {
        const t = await text();
        try {
          await navigator.clipboard.writeText(t);
          b.textContent = "Copied";
        } catch (e) {
          b.textContent = "Couldn't copy, save the file instead";
        }
        return;
      }
      if (a === "file") {
        const u = URL.createObjectURL(new Blob([await text()], { type: "text/plain" })),
          l = document.createElement("a");
        l.href = u;
        l.download = "FaceTest notes " + new Date().toISOString().slice(0, 10) + ".txt";
        l.click();
        setTimeout(() => URL.revokeObjectURL(u), 2000);
        return;
      }
      save();
      refreshAll();
      panel();
    });
  }
  // everything, as plain text. the original wording always goes next to what you changed it to
  async function text() {
    let ver = "";
    try {
      ver = ((await caches.keys()).filter((k) => /v\d+/.test(k)).sort().pop() || "").match(/v\d+/)?.[0] || "";
    } catch (e) {}
    const L = live(),
      out = [`FaceTest notes · ${new Date().toLocaleString("en-GB")}${ver ? " · " + ver : ""} · ${L.length} note${L.length === 1 ? "" : "s"}`, ""];
    for (const c of CATS) {
      const g = L.filter((n) => n.cat === c);
      if (!g.length) continue;
      out.push("== " + c.toUpperCase() + " (" + g.length + ") ==", "");
      g.forEach((n, i) => {
        out.push(`${i + 1}. ${n.where}`, `   ${n.kind}${n.orig ? "" : ": " + n.label}`);
        if (n.orig) out.push(`   Original: ${n.orig}`);
        if (n.repl != null) out.push(`   Change to: ${n.repl}`);
        if (n.note) out.push(`   Note: ${n.note}`);
        out.push(`   (${n.path})`, "");
      });
    }
    return out.join("\n");
  }

  const api = {
    isOn: () => S.on,
    set(v) {
      if (v && !S.on) S.add = true;
      S.on = !!v;
      save();
      if (S.on) {
        if (!UI.isConnected) document.head.append(UI);
        refreshAll();
      } else {
        close();
        document.getElementById("ntPanel")?.remove();
        for (const d of [...docs.keys()]) unwatch(d);
        pill();
      }
      document.dispatchEvent(new Event("facetnotes"));
    },
    text,
  };
  window.facetNotes = api;
  if (S.on) api.set(true);
})();
