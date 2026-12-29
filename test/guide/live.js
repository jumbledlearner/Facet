// Follow my cube: with a smart cube connected, the guide page shows your real cube, picks the step you're on and gives you your own moves.
// ../howto.js works out the 3x3 moves and ../two.js does the 2x2. FaceT hands the turns over through window.facetGuide
(() => {
  const app = (() => {
      try {
        return window.parent !== window && window.parent.facetGuide;
      } catch {
        return null; // opened somewhere else, so there's no cube to follow
      }
    })(),
    H = window.howSolve,
    W = window.two;
  let on = 0, // 0 = not following, 3 or 2 = which cube
    mine = null, // your cube right now, the way it is in the picture
    grip = null, // 2x2 only: which way round you're holding it
    stage = 1,
    queue = [], // the moves left for this step
    trail = [], // the ones you've done for this piece
    done = false,
    page = '', // the page it's put you on
    finishT = 0,
    animating = false,
    turnedAt = 0,
    waiting = []
  const B = () => (on === 2 ? W : H),
    who = () => (on === 2 ? app.two : app.three)

  // ---------- drawing your cube with the guide's own pieces ----------
  // which spot in the guide's cube goes with which spot in mine
  const maps = {}
  function mapFor(n) {
    if (maps[n]) return maps[n]
    const home = model(n),
      S = (n === 2 ? W : H).S
    return (maps[n] = {
      home,
      to: home.map(b => S.findIndex(s => s.n.every((v, a) => v === Math.round(b.n[a])) && s.p.every((v, a) => v === Math.sign(Math.round(b.p[a] * 2))))),
    })
  }
  function picture() {
    const { home, to } = mapFor(on), FL = B().FL, lit = lights()
    return home.map((b, i) => ({ ...b, c: FL[mine[to[i]]], match: lit(mine[to[i]], to[i]) }))
  }
  // what to look at: glow = the pieces this step's about, muted = ignore it, plain = already done or just useful to see
  function lights() {
    const FL = B().FL
    if (done) return () => 'plain'
    if (on === 2) {
      return h => stage === 3 ? 'plain' : FL[h] === (stage === 1 ? 'D' : 'U') ? 'glow' : stage === 2 && FL[h] === 'D' ? 'plain' : 'muted'
    }
    const { S, SIDES, CORN, spot, c, cen, petal, sideOk, placed, flipped } = H, st = mine, glow = new Set(),
      put = (pos, fs) => { for (const f of fs) glow.add(spot(pos, f)) }
    if (stage === 1 || flipped(st)) ;
    else if (stage === 2) { for (const f of SIDES) if (petal(st, f) && c(st, 'U' + f, f) === cen(st, f)) put('U' + f, [f, 'U']), put(f, [f]) }
    else if (stage === 3) {
      for (const k of CORN) {
        const has = ['U', ...k].map(f => c(st, 'U' + k, f))
        if (has.includes('D') && has.sort() + '' === ['D', ...[...k].map(f => cen(st, f))].sort() + '') { put('U' + k, ['U', ...k]); for (const f of k) put(f, [f]) }
      }
    } else if (stage === 4) { for (const f of SIDES) if (c(st, 'U' + f, 'U') !== 'U' && c(st, 'U' + f, f) === cen(st, f)) put('U' + f, ['U', f]), put(f, [f]) }
    else if (stage === 6) for (const f of sideOk(st)) put('U' + f, [f]), put(f, [f])
    else if (stage === 7) for (const k of CORN) if (placed(st, k)) put('U' + k, ['U', ...k])
    return (h, i) => {
      if (glow.has(i)) return 'glow'
      const { p } = S[h], kind = p.filter(Boolean).length, y = p[1], f = FL[h]
      if (stage === 8) return y === 1 && kind === 3 ? 'glow' : 'plain'
      if (kind === 1) return stage === 1 && f !== 'U' ? 'muted' : 'plain'
      if (stage === 1) return kind === 2 && y === -1 ? 'glow' : 'muted'
      if (stage === 2) return kind === 2 && y === -1 ? 'plain' : 'muted'
      if (stage === 3) return y === -1 ? (kind === 3 ? 'glow' : 'plain') : 'muted'
      if (stage === 4) return y === 1 ? 'muted' : 'plain'
      if (y < 1) return 'plain'
      if (stage === 5) return kind === 2 && f === 'U' ? 'glow' : 'muted'
      if (stage === 6) return kind === 2 ? 'plain' : 'muted'
      return kind === 3 ? 'plain' : 'muted'
    }
  }
  function show() {
    frames = [picture()]
    index = 0
    activeTurn = null
    paint()
  }
  // your turns get played on the picture. if you're miles ahead it just jumps to where you are
  async function follow(m) {
    waiting.push([frames[0], m, picture()])
    if (animating) return
    animating = true
    while (waiting.length) {
      if (waiting.length > 4) { waiting = []; break }
      const [from, m, to] = waiting.shift(), ms = ('xyz'.includes(m[0]) ? 260 : 150) / (1 + waiting.length), t0 = performance.now(), me = on
      await new Promise(ok => {
        const go = t => {
          const q = Math.min(1, Math.max(0, (t - t0) / ms))
          if (!on || on !== me) return ok()
          // the pieces keep the lights they had until the turn's finished
          activeTurn = move(on, from, m, q)
          paint()
          q < 1 ? requestAnimationFrame(go) : ok()
        }
        requestAnimationFrame(go)
      })
      if (!on) break
      frames = [to]
    }
    animating = false
    if (on) show()
  }

  // ---------- which step are you on? ----------
  function plan(s) {
    if (on === 2) return W.plan(mine, s)
    return { moves: H.plan(mine, s) }
  }
  const last = () => (on === 2 ? 3 : 8),
    isDone = s => (on === 2 ? W.ready[s](mine) : H.finished(mine, s))
  function firstStage() {
    for (let s = 1; s <= last(); s++) if (!(on === 2 ? W.ready[s](mine) : H.ready[s](mine) || (s === 1 && H.cross(mine) === 4))) return s
    return 1
  }
  const solvedNow = () => B().solved(mine)
  function begin(s) {
    clearTimeout(finishT)
    stage = s
    done = false
    trail = []
    work()
    openPage()
  }
  function work() {
    const p = solvedNow() ? { moves: [] } : plan(stage)
    queue = p.moves
    if (on === 2 && p.page != null && queue.length) twoPage = p.page
  }
  let twoPage = 0
  // turn to the page for this step. on the 2x2 every case has its own page, so it goes to the one you've got
  function openPage() {
    const k = on === 2 ? '2:1:' + (stage === 1 ? 0 : twoPage) : '3:0:' + stage
    if (k !== keyNow || !$('player').classList.contains('live')) {
      page = k
      choose(k, page !== keyNow)
    } else draw()
  }
  // one of your turns, already turned into how you're holding it
  function step(m) {
    const { val, name, turn } = B()
    mine = turn(mine, m)
    follow(m)
    if (done) {
      if (solvedNow() || isDone(stage)) return draw()
      return begin(firstStage())
    }
    const q = queue[0]
    if (q && q.m[0] === m[0]) {
      const left = (val(q.m) - val(m) + 4) % 4
      if (!left) {
        queue.shift()
        trail = !trail.length || trail[0].g === q.g ? [...trail, q] : [q]
      } else queue[0] = { ...q, m: name(m[0], left), h: val(q.m) === 2 && !'Uxyz'.includes(m[0]) ? 'One more turn in the same direction.' : q.h }
    } else if (solvedNow() || !q || stage === 1 || (on === 3 && stage === 2 && 'Uy'.includes(m[0])) || queue.filter(x => x.back).length > 4) {
      work()
      trail = []
    } else
      queue.unshift({
        m: name(m[0], 4 - val(m)),
        g: q.g,
        back: 1,
        h: 'xyz'.includes(m[0]) ? "You've turned the whole cube. Turn it back and carry on from there." : 'That turn went off track. Turn it back and carry on from there.',
      })
    if (queue[0] && trail[0] && trail[0].g !== queue[0].g) trail = []
    if (isDone(stage) || solvedNow() && stage === last()) return finish()
    if (!queue.length) work()
    // gone off and scrambled it, or skipped ahead? go to the step that you're really on
    const s = firstStage()
    if (!queue.filter(x => x.back).length && !queue.length && s !== stage) return begin(s)
    if (on === 2) openPage()
    else draw()
  }
  function finish() {
    done = true
    queue = []
    trail = []
    draw()
    try { app.party($('player')) } catch {}
    if (method) { data.done[keyNow] = true; save(); sidebar() }
    if (solvedNow()) return
    finishT = setTimeout(() => on && done && begin(firstStage()), 2600)
  }

  // ---------- the page ----------
  const nice = m => ({ y: 'Whole cube ←', "y'": 'Whole cube →', y2: 'Whole cube, half turn', x: 'Tip it back', "x'": 'Tip it towards you', x2: 'Flip it upside down', z: 'Tip it right', "z'": 'Tip it left', z2: 'Flip it upside down' })[m] || m.replace("'", '′')
  const COUNT = {
    1: () => H.petals(mine) + ' of 4 petals',
    2: () => H.cross(mine) + ' of 4 edges in',
    3: () => H.low(mine) + ' of 4 white corners in',
    4: () => H.mid(mine) + ' of 4 middle edges in',
    5: () => H.yel(mine).length + ' of 4 yellow edges on top',
    6: () => H.sideOk(mine).length + ' of 4 edges matching',
    7: () => H.CORN.filter(k => H.placed(mine, k)).length + ' of 4 corners in the right place',
    8: () => H.CORN.filter(k => H.flipped(mine) ? H.c(mine, 'D' + k, 'D') === 'U' : H.c(mine, 'U' + k, 'U') === 'U').length + ' of 4 yellow corners done',
  }
  function where() {
    if (solvedNow()) return done ? 'Solved! Scramble it when you want another go' : "Your cube's solved, so give it a good scramble"
    const n = lesson.name
    if (done) return n + ' done'
    if (on === 2) return stage === 1 ? 'Hold it yellow on top, with the yellow, blue and orange corner at the back right' : stage === 2 ? 'Making the top yellow: ' + n : 'Last step: ' + n
    return n + ', ' + COUNT[stage]()
  }
  const HOLD2 = "Hold it with yellow on top. The yellow, blue and orange corner goes at the back right."
  function bar() {
    const can = app && (pid === 3 && +routeNo === 0 || pid === 2 && +routeNo < 2)
    let el = $('liveBar')
    if (!can && !on) return el && el.remove()
    if (!el) {
      el = document.createElement('div')
      el.id = 'liveBar'
      $('coachBar').before(el)
    }
    el.className = on ? 'on' : ''
    el.innerHTML = on
      ? '<i></i><span><b>Following your cube</b>' + where() + '</span>' + (on === 2 ? '<button data-live="hold">Not matching?</button>' : '') + '<button data-live="stop">Stop</button>'
      : '<button data-live="start">' + ic('Box', 22) + '<span><b>Follow my cube</b>Got a smart ' + (pid === 2 ? '2x2' : 'cube') + '? Get your own moves as you solve</span>' + chev + '</button>'
  }
  function draw() {
    bar()
    if (!on) return
    $('coachBar').innerHTML = ''
    $('counter').textContent = ''
    const g = queue[0] && queue[0].g, list = queue.filter(x => x.g === g)
    $('moves').className = 'liveMoves'
    $('moves').innerHTML = trail.map(x => '<b class="move done">' + nice(x.m) + '</b>').join('') + list.map((x, i) => '<b class="move ' + (i ? '' : 'active') + '">' + nice(x.m) + '</b>').join('')
    $('moves').hidden = !queue.length
    $('caption').textContent = done ? (solvedNow() ? "You've just solved it." : lesson.done || 'Done it.') : queue[0] ? queue[0].h : ''
    $('phase').textContent = ''
    if (!animating) show()
  }
  // choose() calls this every time a page opens
  window.livePage = () => {
    if (on && keyNow !== page) stop(true) // you've gone to look at a different page, so it lets you
    $('player').classList.toggle('live', !!on)
    if (on) {
      lesson.green = true
      lesson.colors = null
      lesson.lit = lesson.partLit = null
      if (on === 2) [yaw, pitch] = viewDefault(2)
      draw()
    } else bar()
  }
  window.liveOn = () => !!on

  // ---------- starting and stopping ----------
  let wants = 0 // tapped Follow my cube with nothing connected: start as soon as one turns up
  function read() {
    const f = who().facelets(), st = f && B().fromFacelets(f)
    if (!st) return false
    if (on === 2) mine = W.held(st, grip)
    else {
      mine = st
      const g = gripTurn(st)
      if (g) mine = H.run(st, g)
    }
    return true
  }
  function start2(n) {
    if (!app) return
    if (!app[n === 2 ? 'two' : 'three'].connected()) {
      wants = n
      app.connect(n)
      note(n === 2 ? 'Connect your smart 2x2' : 'Connect your smart cube')
      return
    }
    wants = 0
    on = n
    grip = n === 2 ? W.newGrip() : null
    mine = B().HOME
    if (!read()) { on = 0; note("Couldn't read your cube. Turn it once and try again"); return }
    waiting = []
    animating = false
    app.following(true)
    begin(firstStage())
    $('liveBar').scrollIntoView({ block: 'nearest' })
  }
  function stop(quiet) {
    clearTimeout(finishT)
    on = 0
    waiting = []
    animating = false
    activeTurn = null
    page = ''
    $('player').classList.remove('live')
    $('moves').hidden = false
    app.following(false)
    if (!quiet) choose(keyNow, false)
  }
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-live]')
    if (!b) return
    if (b.dataset.live === 'start') start2(pid)
    if (b.dataset.live === 'stop') stop()
    if (b.dataset.live === 'hold') { grip = W.newGrip(); read(); begin(firstStage()); note(HOLD2) }
  })

  // ---------- turns from the real cube ----------
  // gyro cubes: turn the whole picture to match how you're holding it
  function gripTurn(st) {
    const G = app.three.grip()
    if (!G) return null
    const { N, OTHER, YS, run, cen } = H
    const facing = row => { for (const f in N) if (Math.round(G[row * 3] * N[f][0] + G[row * 3 + 1] * N[f][1] + G[row * 3 + 2] * N[f][2]) === 1) return OTHER[f] }
    const top = facing(1), front = facing(2)
    if (top !== 'U' && top !== 'D') return null // on its side, you're just looking round it
    for (const flip of [[], ['z2']]) for (const y of YS) {
      const t = run(st, [...flip, ...y])
      if (cen(t, 'U') === top && cen(t, 'F') === front) return [...flip, ...y]
    }
    return null
  }
  const whereIs = (st, h) => Object.keys(H.N).find(f => H.cen(st, f) === h)
  window.facetLive = {
    on: () => on,
    peek: () => ({ stage, done, page: keyNow, queue: queue.map(x => x.m), mine }), // for testing
    // a turn from the 3x3. true = it's been dealt with
    move(face, prime) {
      if (on !== 3) return false
      turnedAt = performance.now()
      const h = H.OTHER[face], tick = prime ? "'" : ''
      // no gyro means it can't tell when you turn the whole cube. so if it's waiting for that, and your turn only makes sense after it,
      // then you must have done it
      if (!app.three.grip()) {
        let after = mine, k = 0
        while (queue[k] && 'yz'.includes(queue[k].m[0])) after = H.turn(after, queue[k++].m)
        if (k && queue[k] && queue[k].m[0] === whereIs(after, h)) for (const x of queue.slice(0, k)) step(x.m)
      }
      step(whereIs(mine, h) + tick)
      return true
    },
    // a turn from the 2x2, which only ever says U, R or F
    move2(face, prime) {
      if (on !== 2) return false
      turnedAt = performance.now()
      const core = W.OTHER[face], tick = prime ? "'" : ''
      let g = grip, k = 0
      while (queue[k] && 'xyz'.includes(queue[k].m[0])) g = W.regrip(g, queue[k++].m)
      const want = queue[k] && queue[k].m[0], fits = x => want && (want === x[core] || want === W.OPP[x[core]])
      if (k && fits(g)) for (const x of queue.slice(0, k)) { grip = W.regrip(grip, x.m); step(x.m) }
      const d = grip[core], other = W.OPP[d]
      if (queue[0] && queue[0].m[0] === other) {
        grip = W.regrip(grip, other + tick) // you turned the other side, which the cube sees as itself turning round
        step(other + tick)
      } else step(d + tick)
      return true
    },
    grip() {
      if (on !== 3) return
      const ms = gripTurn(mine)
      if (ms) for (const m of ms) step(m)
    },
    // the cube's told us where it really is. only matters if a turn got missed
    state() {
      if (!on) return false
      if (!who().connected()) { stop(); return true }
      if (performance.now() - turnedAt < 220) return true // it can be a turn behind
      const was = mine.join(), g = on === 3 && !app.three.grip()
      const old = mine
      if (!read()) return true
      if (g) { // no gyro: keep the picture the way round it was
        const st = mine
        for (const flip of [[], ['z2']]) for (const y of H.YS) {
          const t = H.run(st, [...flip, ...y])
          if (H.cen(t, 'U') === H.cen(old, 'U') && H.cen(t, 'F') === H.cen(old, 'F')) mine = t
        }
      }
      if (mine.join() !== was) { waiting = []; begin(firstStage()) }
      return true
    },
    connected(n) { if (wants === n) { if (pid !== n) choose(n === 2 ? '2:1:0' : '3:0:0'); start2(n) } else if (!on) bar() },
    // the Learn it button and How to solve
    open(k, go) { if (k && all[k]) choose(k); if (go) start2(pid) },
    theme(light, acc) {
      document.body.classList.toggle('light', light)
      document.body.style.setProperty('--mint', acc)
    },
  }
})();
