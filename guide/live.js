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
    W = window.two,
    C = window.cfop; // CFOP. it's the same cube as H with different steps
  let on = 0, // 0 = not following, 3 or 2 = which cube
    mine = null, // your cube right now, the way it is in the picture
    grip = null, // 2x2 only: which way round you're holding it
    color = 'D', // 2x2 only: the color you're building first. mine has that color down as white, so it needs its real name to be drawn or talked about
    stage = 1,
    queue = [], // the moves left for this step
    trail = [], // the ones you've done for this piece
    done = false,
    page = '', // the page it's put you on
    finishT = 0,
    animating = false,
    turnedAt = 0,
    waiting = []
  let cf = false, // following the CFOP guide, not the beginner one
    info = {}, // which pair or case it is
    cfPage = null,
    part = null, // half way through an M: one side's turned and the other hasn't
    free = false, // you're doing your own alg, so it's waiting for you to finish
    off = 0,
    had = 0,
    level = 0, // extra help you've asked for on this piece
    levelFor = '',
    find = null // the piece you tapped on in the lights
  const B = () => (on === 2 ? W : cf ? C : H),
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
    return home.map((b, i) => ({ ...b, c: FL[on === 2 || cf ? B().as[color].back[mine[to[i]]] : mine[to[i]]], match: lit(mine[to[i]], to[i]) }))
  }
  // what to look at: glow = the pieces this step's about, muted = ignore it, plain = already done or just useful to see
  function lights() {
    const FL = B().FL
    if (find) return (h, i) => (find[find.show].has(i) ? 'glow' : 'muted')
    if (done || help() < 2) return () => 'plain'
    if (on === 2) {
      return h => stage === 3 ? 'plain' : FL[h] === (stage === 1 ? 'D' : 'U') ? 'glow' : stage === 2 && FL[h] === 'D' ? 'plain' : 'muted'
    }
    if (cf) {
      const { S } = C, st = mine
      if (stage === 1) return h => { const p = S[h].p, kind = p.filter(Boolean).length; return kind === 1 ? 'plain' : kind === 2 && p[1] === -1 ? 'glow' : 'muted' }
      if (stage === 2) {
        const want = info.slot ? C.pieces(st, info.slot) : new Set(), ok = new Set(C.pairs(st).flatMap(k => [...C.pieces(st, k)]))
        return (h, i) => want.has(i) ? 'glow' : ok.has(i) || S[h].p.filter(Boolean).length === 1 || (S[h].p[1] === -1 && S[h].p.filter(Boolean).length === 2) ? 'plain' : 'muted'
      }
      if (stage === 3) return h => (FL[h] === 'U' ? 'glow' : S[h].p[1] === 1 ? 'muted' : 'plain')
      return () => 'plain'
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
    if (cf) return C.plan(mine, s, { oneLook: data.oneLook === true })
    return { moves: H.plan(mine, s) }
  }
  const last = () => (on === 2 ? 3 : cf ? 4 : 8),
    isDone = s => (on === 2 ? W.ready[s](mine) : B().finished(mine, s))
  function firstStage() {
    for (let s = 1; s <= last(); s++) if (!(on === 2 || cf ? B().ready[s](mine) : H.ready[s](mine) || (s === 1 && H.cross(mine) === 4))) return s
    return 1
  }
  const solvedNow = () => B().solved(mine)
  function begin(s) {
    clearTimeout(finishT)
    stage = s
    done = false
    trail = []
    part = null
    free = false
    off = 0
    find = null
    if ((on === 2 || cf) && s === 1) {
      pick()
      stage = firstStage() // one color might already be done
    }
    work()
    openPage()
  }
  function work() {
    const p = solvedNow() ? { moves: [] } : plan(stage)
    queue = p.moves
    if (cf) {
      info = p.info
      if (p.page) cfPage = p.page
      had = C.pairs(mine).length
      since = []
      free = false
      off = 0
    }
    // nothing left but turning the whole cube round? a 2x2 can't tell when you've done that, so carry straight on into the next step
    if (on === 2 && stage < 3 && queue.length && queue.every(x => 'xyz'.includes(x.m[0]))) {
      stage++
      return work()
    }
    if (on === 2 && p.page != null && queue.length) twoPage = p.page
  }
  let twoPage = 0
  // ---------- 2x2: start from any color ----------
  const COLORS = { U: 'yellow', D: 'white', F: 'green', B: 'blue', R: 'orange', L: 'red' }
  const whiteOnly = () => (cf ? data.anyCross !== true : data.twoWhite === true) // CFOP starts on white unless you change it
  // the guide's words with your colors in them
  const say = s => typeof s !== 'string' ? s : color === 'D' || !(on === 2 || cf) ? s.replace(/[{}]/g, '') : s.replace(/[{}]/g, '').replace(/\b(white|yellow)(s?)\b/gi, (w, x, s) => {
    const c = COLORS[x.toLowerCase() === 'white' ? color : W.OPP[color]] + s
    return w[0] === w[0].toUpperCase() ? c[0].toUpperCase() + c.slice(1) : c
  })
  // which color's easiest from here? once a side's made it stays with that one
  function pick(keep) {
    const T = B(), real = T.unname(mine, color)
    color = whiteOnly() ? 'D' : T.easiest(real, keep ? color : null)
    mine = T.rename(real, color)
  }
  // turn to the page for this step. on the 2x2 every case has its own page, so it goes to the one you've got
  function openPage() {
    const k = on === 2 ? '2:1:' + (stage === 1 ? 0 : twoPage) : cf ? cfPage || '3:1:0' : '3:0:' + stage
    if (k !== keyNow || !$('player').classList.contains('live')) {
      page = k
      choose(k, page !== keyNow)
    } else draw()
  }
  // ---------- CFOP: it knows its own alg, but you might know a different one ----------
  // put a turn on your cube and on the picture
  let since = [] // everything you've turned since the last time it was all fine
  const put = m => { mine = C.turn(mine, m); since.push(m); follow(m) },
    end = k => ['', '', '2', "'"][k]
  // nothing you'd already finished is broken
  const safe = () => stage === 2 ? C.crossOk(mine) && C.pairs(mine).length >= had : stage === 3 ? C.f2l(mine) : stage === 4 ? C.oll(mine) : true
  // gone off and broken something? this is the short way back to where it was still fine
  function back() {
    const out = []
    for (const m of [...since].reverse()) {
      const b = C.base(m)
      let k = (4 - C.amount(m)) % 4, j = out.length - 1
      // R L R is the same as R2 L, so look past the opposite side
      if (j > 0 && out[j].b !== b && W.OPP[out[j].b] === b && out[j - 1].b === b) j--
      if (out[j] && out[j].b === b) { k = (out[j].k + k) % 4; if (k) out[j].k = k; else out.splice(j, 1) }
      else if (k) out.push({ b, k })
    }
    trail = []
    free = false
    off = 0
    // been turning it for ages? then it's quicker to carry on from what you've got now
    if (!out.length || out.length > 16) return begin(firstStage())
    queue = out.map(x => ({ m: x.b + end(x.k), g: 99, back: 1, h: out.length > 1 ? 'This gets you back to where it was all fine.' : 'One turn and you’re back.' }))
    draw()
  }
  function stepC(m) {
    find = null
    if (done) { put(m); return begin(firstStage()) }
    const q = queue[0]
    if (q && !whole(q.m)) {
      const b = C.base(q.m), rs = C.real(q.m), k = C.amount(m)
      if (C.MID[b]) {
        const two = rs.slice(0, 2)
        if (two.some(x => x[0] === m[0])) {
          part = part || {}
          part[m[0]] = ((part[m[0]] || 0) + k) % 4
          if (two.every(x => (part[x[0]] || 0) === C.amount(x))) { part = null; put(q.m); return did(q) }
          return draw()
        }
      } else if (rs[0][0] === m[0]) {
        const left = (C.amount(rs[0]) - k + 4) % 4
        put(b + end(k))
        if (!left) return did(q)
        queue[0] = { ...q, m: b + end(left), h: C.amount(q.m) === 2 ? 'One more, same way.' : q.h }
        return draw()
      }
    }
    // not what it was expecting
    if (part) { const p = part; part = null; for (const f in p) if (p[f]) { mine = C.turn(mine, f + end(p[f])); since.push(f + end(p[f])) } }
    put(m)
    if (isDone(stage)) return finish()
    if (stage === 1 || safe()) { trail = []; work(); return openPage() }
    if (free || help() < 3 || ++off > 3) { free = true; queue = []; trail = []; return draw() }
    queue.unshift({ m: m[0] + end(4 - C.amount(m)), g: q ? q.g : 0, back: 1, h: 'That’s not the one I had in mind. Turn it back, or carry on if you’ve got your own way.' })
    draw()
  }
  function did(q) {
    queue.shift()
    if (q.back) off = Math.max(0, off - 1)
    else trail = !trail.length || trail[0].g === q.g ? [...trail, q] : [q]
    // only turning the cube left? that doesn't change anything, so it's as good as done
    if (stage > 1 && queue.length && queue.every(x => whole(x.m))) while (queue.length) put(queue.shift().m)
    if (queue[0] && trail[0] && trail[0].g !== queue[0].g) trail = []
    if (isDone(stage)) return finish()
    if (!queue.length) { trail = []; work(); return openPage() }
    draw()
  }
  // the whole cube's been turned round
  function wholeC(m) {
    const q = queue[0]
    put(m)
    if (q && q.m === m) return did(q)
    trail = []
    work()
    openPage()
  }
  // one of your turns, already turned into how you're holding it
  function step(m) {
    if (cf) return whole(m) ? wholeC(m) : stepC(m)
    find = null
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
      } else queue[0] = { ...q, m: name(m[0], left), h: val(q.m) === 2 && !'Uxyz'.includes(m[0]) ? 'One more, same way.' : q.h }
    } else if (solvedNow() || !q || stage === 1 || help() < 3 || (on === 3 && stage === 2 && 'Uy'.includes(m[0])) || queue.filter(x => x.back).length > 4) {
      if (on === 2 && stage === 1) pick(true)
      work()
      trail = []
    } else
      queue.unshift({
        m: name(m[0], 4 - val(m)),
        g: q.g,
        back: 1,
        h: 'xyz'.includes(m[0]) ? "You've turned the whole cube round. Turn it back and we'll carry on." : 'Oops, not that one. Turn it back and we’ll carry on.',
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
    clean()
    queue = []
    trail = []
    draw()
    try { app.party($('player')) } catch {}
    if (method) { data.done[keyNow] = true; save(); sidebar() }
    if (solvedNow()) return
    finishT = setTimeout(() => on && done && begin(firstStage()), 2600)
  }

  // ---------- the page ----------
  const nice = m => ({ y: 'Turn it left', "y'": 'Turn it right', y2: 'Turn it halfway round', x: 'Tip it back', "x'": 'Tip it towards you', x2: 'Flip it over', z: 'Tip it right', "z'": 'Tip it left', z2: 'Flip it over' })[m] || m.replace("'", '′')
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
    if (cf) {
      if (done) return ['', 'Cross', 'All four pairs', 'The top', ''][stage] + ' done'
      if (stage === 1) return say('{white} cross, ').replace(/^./, x => x.toUpperCase()) + C.cross(C.run(mine, C.down(mine))) + ' of 4 edges in'
      if (stage === 2) return free ? 'Doing it your way' : 'Pair ' + (C.pairs(mine).length + 1) + ' of 4' + (info.name && help() > 1 ? ', ' + info.name : '')
      return free ? 'Doing it your way' : (stage === 3 ? 'OLL' : 'PLL') + (help() && info.name ? ': ' + say(info.name) : '')
    }
    if (done) return n + ' done'
    if (on === 2) return stage === 1 ? 'Going for ' + COLORS[color] + '. Hold the yellow, blue and orange corner at the top, back right' : stage === 2 ? say('Making the top yellow') + (help() ? ': ' + n : '') : 'Last step: ' + n
    return n + ', ' + COUNT[stage]()
  }
  // ---------- the wee picture next to it: one light for each piece this step's about, seen from above ----------
  // it's read off your cube every time, so a piece goes out again if you break it
  const INK = { U: '#ffdc45', D: '#faf8ef', F: '#24d89d', B: '#379bff', R: '#ff9633', L: '#ff534d' },
    AT = { F: [30, 50], B: [30, 10], R: [50, 30], L: [10, 30], FR: [50, 50], RB: [50, 10], BL: [10, 10], LF: [10, 50] },
    SPIN = { F: 0, L: 90, B: 180, R: 270, FR: 0, LF: 90, BL: 180, RB: 270 }
  const sq = (x, y, w, h, c, r = 4) => '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + r + '" fill="' + c + '"/>',
    // draw it as if it's at the front (or front right), then swing it round to where it goes
    at = (k, s) => '<g transform="rotate(' + SPIN[k] + ' 30 30)">' + s + '</g>'
  function lightsOf() {
    if (cf && stage > 1) {
      const { c, cen, CORN, SIDES } = C, st = mine, tint = h => INK[H.FL[C.as[color].back[h]]], ink = f => tint(C.spot(f, f)), real = (p, f) => tint(st[C.spot(p, f)]), mid = f => real(f, f)
      if (stage === 2) return { // a corner and its edge for each spot
        base: '<g opacity=".3">' + sq(20, 20, 20, 20, ink('D'), 5) + '</g>',
        bits: CORN.map(k => ({ id: cen(st, k[0]) + cen(st, k[1]), cols: [['D', cen(st, k[0]), cen(st, k[1])], [cen(st, k[0]), cen(st, k[1])]], on: C.pair(st, k), s: at(k, sq(44, 44, 15, 15, ink('D')) + sq(36, 51, 8, 8, mid(k[0]), 2) + sq(51, 36, 8, 8, mid(k[1]), 2)) })),
      }
      const who = p => [...p].map(f => c(st, p, f)), id = p => who(p).sort().join('')
      if (stage === 3) return { base: sq(22, 22, 16, 16, ink('U')), bits: C.TOP.map(p => { const k = p.slice(1); return { id: id(p), here: p, on: c(st, p, 'U') === 'U', s: at(k, k.length === 1 ? sq(22, 42, 16, 16, ink('U')) : sq(42, 42, 16, 16, ink('U'))) } }) }
      const ok = C.placedTop(st)
      return { base: sq(22, 22, 16, 16, ink('U')), bits: C.TOP.map(p => { const k = p.slice(1); return { id: id(p), cols: [who(p)], on: ok.has(p), s: at(k, k.length === 1 ? sq(22, 40, 16, 12, ink('U'), 3) + sq(22, 53, 16, 6, real(p, k), 3) : sq(42, 42, 16, 16, ink('U')) + sq(42, 54, 11, 4, real(p, k[0]), 2) + sq(54, 42, 4, 11, real(p, k[1]), 2)) } }) }
    }
    if (on === 2) {
      const { S, FL } = W, one = W.as[color].back, ink = h => INK[FL[one[h]]]
      const side = f => S.map((s, i) => i).filter(i => FL[i] === f)
      if (stage < 3) {
        // the side with the most of your color on it, or the top once that's done
        const want = stage === 1 ? 'D' : 'U', n = f => side(f).filter(i => FL[mine[i]] === want).length,
          f = stage === 2 ? 'U' : W.FACES.reduce((a, b) => (n(b) > n(a) ? b : a)), ax = W.N[f].findIndex(v => v), [a, b] = [[2, 1], [0, 2], [0, 1]][ax]
        return { base: '', bits: side(f).map(i => ({ id: mine[i], spots: S.map((_, j) => j).filter(j => FL[mine[j]] === want && FL[j] !== f), on: FL[mine[i]] === want, s: sq(S[i].p[a] < 0 ? 5 : 32, (ax === 1 ? S[i].p[b] < 0 : S[i].p[b] > 0) ? 5 : 32, 23, 23, FL[mine[i]] === want || stage === 1 ? INK[want === 'D' ? color : W.OPP[color]] : ink(mine[i]), 6) })) }
      }
      // both layers: a bar lights up when the two stickers match. top layer above, bottom layer below
      const bits = []
      for (const y of [1, -1]) for (const [q, f] of ['L', 'F', 'R', 'B'].entries()) {
        const [i, j] = side(f).filter(i => S[i].p[1] === y)
        bits.push({ id: y + f, on: FL[mine[i]] === FL[mine[j]], s: sq(2 + q * 14.5, y > 0 ? 8 : 34, 12.5, 18, ink(mine[i])) })
      }
      return { base: '', bits }
    }
    const { SIDES, CORN, c, cen } = H, st = cf ? C.run(mine, C.down(mine)) : mine, // on CFOP your cross color might not be on the bottom yet
      tint = h => INK[H.FL[cf ? C.as[color].back[h] : h]], mid = f => tint(st[H.spot(f, f)]),
      top = '<g opacity=".28">', yellow = INK.U, white = cf ? tint(H.spot('D', 'D')) : INK.D
    const E = (f, isOn, s, id) => ({ id: id || cen(st, f), cols: [['D', cen(st, f)]], on: isOn, s: at(f, s) }),
      K = (k, isOn, main, l, r) => ({ id: cen(st, k[0]) + cen(st, k[1]), cols: [[main === white ? 'D' : 'U', cen(st, k[0]), cen(st, k[1])]], on: isOn, s: at(k, sq(42, 42, 16, 16, main) + sq(42, 54, 11, 4, l, 2) + sq(54, 42, 4, 11, r, 2)) }),
      flat = f => sq(22, 42, 16, 16, f)
    if (stage === 1 && !cf) return {
      base: '',
      bits: SIDES.map(f => E(f, H.petal(st, f), '<ellipse cx="30" cy="47" rx="9.5" ry="11.5" fill="' + white + '"/>', H.petal(st, f) ? 'p' + c(st, 'U' + f, f) : 'x' + f)).map((b, i) => ({ ...b, cols: null, petal: SIDES[i] })),
      over: '<circle cx="30" cy="30" r="9.5" fill="' + yellow + '"/>',
    }
    if (stage === 2 || cf) return { base: sq(22, 22, 16, 16, white), bits: SIDES.map(f => E(f, H.armOk(st, f), sq(22, 40, 16, 12, white, 3) + sq(22, 53, 16, 6, mid(f), 3))) }
    const cross = c => SIDES.map(f => at(f, flat(c))).join('') + sq(22, 22, 16, 16, c)
    if (stage === 3) return { base: top + cross(white) + '</g>', bits: CORN.map(k => K(k, [...('D' + k)].every(f => c(st, 'D' + k, f) === cen(st, f)), white, mid(k[0]), mid(k[1]))) }
    if (stage === 4) return { base: top + sq(17, 17, 26, 26, white) + '</g>', bits: CORN.map(k => ({ id: cen(st, k[0]) + cen(st, k[1]), cols: [[cen(st, k[0]), cen(st, k[1])]], on: [...k].every(f => c(st, k, f) === cen(st, f)), s: at(k, sq(40, 46, 11, 11, mid(k[0])) + sq(48, 38, 11, 11, mid(k[1]))) })) }
    if (stage === 5) return { base: sq(22, 22, 16, 16, yellow), bits: SIDES.map(f => E(f, c(st, 'U' + f, 'U') === 'U', flat(yellow), c(st, 'U' + f, f) + c(st, 'U' + f, 'U'))).map((b, i) => ({ ...b, cols: null, here: 'U' + SIDES[i] })) }
    if (stage === 6) return { base: sq(22, 22, 16, 16, yellow), bits: SIDES.map(f => ({ ...E(f, c(st, 'U' + f, f) === cen(st, f), sq(22, 40, 16, 12, yellow, 3) + sq(22, 53, 16, 6, mid(f), 3)), cols: [['U', cen(st, f)]] })) }
    if (stage === 7) return { base: top + cross(yellow) + '</g>', bits: CORN.map(k => K(k, H.placed(st, k), yellow, mid(k[0]), mid(k[1]))) }
    const y = H.flipped(st) ? 'D' : 'U'
    return { base: top + cross(yellow) + '</g>', bits: CORN.map(k => ({ id: [...(y + k)].map(f => c(st, y + k, f)).sort().join(''), here: y + k, on: c(st, y + k, y) === 'U', s: at(k, sq(42, 42, 16, 16, yellow)) })) }
  }
  const box = document.createElement('div')
  box.id = 'liveLights'
  let wasOn = null, wasStage = 0, wasHTML = ''
  function lightUp() {
    const all = solvedNow() || done, L = lightsOf(), fresh = wasStage !== on + ':' + stage
    const html = '<svg viewBox="0 0 60 60" role="group" aria-label="Tap a piece to find it on your cube">' + L.base + L.bits.map((b, i) => {
      const yes = b.on || all
      return '<g data-bit="' + i + '" class="bit' + (yes ? ' lit' : '') + (yes && !fresh && wasOn && !wasOn.has(b.id) ? ' pop' : '') + '">' + b.s + '</g>'
    }).join('') + (L.over || '') + '</svg>'
    wasOn = new Set(L.bits.filter(b => b.on || all).map(b => b.id))
    wasStage = on + ':' + stage
    // only redraw it when something's changed, or it'd cut the wee pop short
    const plain = html.replaceAll(' pop', '')
    if (plain !== wasHTML) box.innerHTML = html
    wasHTML = plain
    box.classList.toggle('all', !!all)
  }

  // tap one of the lights: the real piece pulses on the picture, then the spot it goes in
  const thereItIs = b => 'There it is. ' + (b.petal ? 'Can you bring it up without losing a petal?' : stage === (cf ? 1 : 2) ? 'Can you get it down without knocking the others out?' : on === 3 && !cf && stage === 3 ? 'Now, which way’s the white facing?' : cf && stage === 2 ? 'Can you get the two of them together?' : '')
  function seek(b) {
    const { S, N, cen, spot, SIDES, CORN } = H, st = mine, now = new Set(), to = new Set()
    if (b.spots) b.spots.forEach(i => now.add(i))
    if (on === 3) {
      const lettersAt = i => Object.keys(N).filter(f => N[f].some((v, a) => v && v === S[i].p[a])),
        all = [...SIDES.flatMap(f => ['U' + f, 'D' + f]), ...CORN, ...CORN.flatMap(k => ['U' + k, 'D' + k])],
        same = (a, b) => [...a].sort().join() === [...b].sort().join(), light = (set, p) => [...p].forEach(f => set.add(spot(p, f)))
      if (b.here) light(now, b.here)
      if (b.petal) { // any white edge that isn't a petal yet will do
        for (const p of all) if (p.length === 2 && [...p].some(f => H.c(st, p, f) === 'D') && !(p[0] === 'U' && H.petal(st, p[1]))) { light(now, p); break }
        light(to, 'U' + b.petal)
      }
      for (const cols of b.cols || []) for (const p of all) if (p.length === cols.length) {
        if (same([...p].map(f => H.c(st, p, f)), cols)) light(now, p)
        if (same([...p].map(f => cen(st, f)), cols)) light(to, p)
      }
      void lettersAt
    }
    if (!now.size) return
    const home = !to.size || [...now].every(i => to.has(i)), me = (find = { now, to, show: 'now' })
    let n = 0
    const beat = () => {
      if (find !== me || !on) return
      if (++n > 9) { find = null; return draw() }
      // three pulses where it is, then three where it goes
      me.show = n % 2 ? (n < 6 || home ? 'now' : 'to') : 'none'
      if (!animating) show()
      $('caption').textContent = b.petal && n >= 6 ? 'It can go in this gap here.' : home ? (b.on ? 'That one’s sorted.' : b.here || b.spots ? 'That’s the one.' : 'So close! It’s in the right spot, it’s just the wrong way round.') : n < 6 ? thereItIs(b) : 'And that’s where it wants to go.'
      setTimeout(beat, n % 2 ? 560 : 260)
    }
    me.none = new Set()
    beat()
  }

  // ---------- how much help you get ----------
  const HELP = ['I’ve got this', 'Give me a nudge', 'Show me the pieces', 'One move at a time', 'Walk me through it'],
    stepKey = () => on + (cf ? 'c' : 'b') + stage,
    // each step can have its own, for when you've got good at one bit before the rest
    base = () => Math.min(data.help ?? 4, data.helpAt?.[stepKey()] ?? 4),
    help = () => Math.min(4, base() + level)
  const slider = document.createElement('div')
  slider.id = 'liveHelp'
  slider.innerHTML = '<label><span>Help</span><b></b><input type="range" min="0" max="4" step="1" aria-label="How much help you get"></label><div class="ask" hidden></div>'
  const knob = slider.querySelector('input')
  knob.oninput = () => {
    data.help = +knob.value
    data.helpAt = {}
    level = 0
    ask = null
    save()
    if (free && help() > 2) back()
    draw()
  }
  knob.onkeydown = e => e.stopPropagation() // the arrow keys step through the moves everywhere else on the page
  let ask = null, opts = false
  // did that step without asking for a hint? five times in a row and it asks if you want less help
  function clean() {
    const k = stepKey(), n = (data.clean ||= {})
    n[k] = level ? 0 : (n[k] || 0) + 1
    if (n[k] >= 5 && base() > 0) ask = k
    save()
  }
  const STEP = { '3b1': 'the daisy', '3b2': 'the white cross', '3b3': 'the white corners', '3b4': 'the middle layer', '3b5': 'the yellow cross', '3b6': 'matching the yellow cross', '3b7': 'placing the yellow corners', '3b8': 'the last corners', '3c1': 'the cross', '3c2': 'all four pairs', '3c3': 'the top', '3c4': 'the last step', '2b1': 'the first side', '2b2': 'the top', '2b3': 'both layers' },
    LESS = ['without any hints', 'without the highlights', 'without being shown the moves', 'one move at a time']
  function drawHelp() {
    knob.value = base()
    slider.querySelector('b').textContent = HELP[base()]
    const a = slider.querySelector('.ask')
    a.hidden = !ask
    if (ask) {
      const to = Math.min(data.help ?? 4, data.helpAt?.[ask] ?? 4) - 1, html = '<p>That’s ' + STEP[ask] + ' five times in a row without a hint. Fancy trying it ' + LESS[to] + '?</p><button data-live="less" class="primary">Go on then</button><button data-live="notyet">Not yet</button>'
      if (a.dataset.html !== html) a.innerHTML = a.dataset.html = html
    }
  }

  // ---------- turning the whole cube: the picture does it over and over until you have ----------
  let showing = '', showN = 0
  const whole = m => !!m && 'xyz'.includes(m[0])
  function showTurn() {
    const m = on && !done && !find && help() > 2 && queue[0] && whole(queue[0].m) ? queue[0].m : ''
    if (m === showing) return
    showing = m
    const me = ++showN
    if (!m) return
    let t0 = 0
    const GO = m.endsWith('2') ? 1250 : 850, REST = 900
    const tick = t => {
      if (me !== showN || !on) return
      requestAnimationFrame(tick)
      if (animating) return (t0 = 0) // your turns come first
      t0 ||= t + 350
      const q = (t - t0) / GO
      if (q < 0) return
      if (q > 1 + REST / GO) return (t0 = t + 450), (activeTurn = null), paint()
      const e = Math.min(1, q)
      activeTurn = move(on, frames[0], m, e < 0.5 ? 2 * e * e : 1 - (2 - 2 * e) ** 2 / 2)
      paint()
    }
    requestAnimationFrame(tick)
  }
  const HOLD2 = "Hold it with yellow on top. The yellow, blue and orange corner goes at the back right."
  // Learn the sexy move and friends count your turns, so they only turn up with a smart cube connected
  const cubeHere = () => {
    document.body.classList.toggle('cubeOn', window.cubeOn())
    document.body.classList.toggle('cubeLive', !!on)
  }
  setInterval(cubeHere, 1000)
  function bar() {
    cubeHere()
    const can = app && (pid === 3 && +routeNo < 2 || pid === 2 && +routeNo < 2)
    let el = $('liveBar')
    if (!can && !on) return el && el.remove(), slider.remove()
    if (!on) slider.remove()
    if (!el) {
      el = document.createElement('div')
      el.id = 'liveBar'
      $('coachBar').before(el)
    }
    el.className = on ? 'on' : ''
    if (on) lightUp()
    // the bits you hardly touch are behind the dots
    const extras = on ? ((on === 2 || cf) && stage === 1 ? '<button data-live="color">Start with: <b>' + (whiteOnly() ? 'white' : 'any color') + '</b></button>' : '') + (cf && stage === 3 ? '<button data-live="look">OLL in: <b>' + (data.oneLook ? 'one look' : 'two looks') + '</b></button>' : '') + (on === 2 ? '<button data-live="hold">Picture not matching?</button>' : '') : ''
    el.innerHTML = on
      ? '<span><b>Following your cube</b>' + where() + '</span><div class="liveBtns">' + (extras ? '<button data-live="opts" class="dots" aria-label="Options" aria-expanded="' + opts + '"><i></i><i></i><i></i></button>' : '') + '<button data-live="stop">Stop</button></div>' + (extras && opts ? '<div class="liveOpts">' + extras + '</div>' : '')
      : '<button data-live="start">' + ic('Box', 22) + '<span><b>Follow my cube</b>Got a smart ' + (pid === 2 ? '2x2' : 'cube') + '? Get your own moves as you solve</span>' + chev + '</button>'
    if (on) {
      el.prepend(box)
      if (el.nextSibling !== slider) el.after(slider)
      drawHelp()
    }
  }
  function draw() {
    bar()
    if (!on) return
    $('coachBar').innerHTML = ''
    $('counter').textContent = ''
    const g = queue[0] && queue[0].g, next = help() === 3, list = queue.filter(x => x.g === g).slice(0, next ? 1 : 99)
    // moved on to the next piece? then you're back to the help you picked
    const key = stepKey() + (done ? 'd' : lightsOf().bits.filter(b => b.on).length)
    if (key !== levelFor) { levelFor = key; level = 0 }
    $('moves').className = 'liveMoves'
    $('moves').innerHTML = trail.map(x => '<b class="move done">' + nice(x.m) + '</b>').join('') + list.map((x, i) => '<b class="move ' + (i ? '' : 'active') + (whole(x.m) ? ' whole' : '') + '">' + (whole(x.m) ? ic('Rotate3d', 20) : '') + nice(x.m) + '</b>').join('')
    $('moves').hidden = !queue.length
    $('caption').textContent = done ? (solvedNow() ? "You solved it! Look at that." : say(lesson.done) || 'Done it.') : queue[0] ? say(queue[0].h) : ''
    $('phase').textContent = ''
    const h = help()
    if (!done && !solvedNow()) {
      // doing your own alg: it keeps quiet until you've finished
      if (free && h > 2) $('caption').textContent = 'Doing your own? Go for it, I’ll catch up when you’re done.'
      if (free) $('phase').innerHTML = '<button data-live="back" class="nudge">Get me back</button>'
      if (h < 3) {
        $('moves').innerHTML = ''
        $('moves').hidden = true
        $('caption').textContent = $('caption').textContent.replace(/You can do this one in (\d+).*/, 'There’s a way to do this one in $1. See if you can work it out before you start.')
        if (!h) $('caption').textContent = 'All yours. I’m here if you get stuck.'
        else if (free) $('caption').textContent = 'Go on, you’ve got this.'
        $('phase').innerHTML = free ? '<button data-live="back" class="nudge">Get me back</button>' : '<button data-live="more" class="nudge">' + ['Give me a nudge', 'Show me the pieces', 'Show me the next move'][h] + '</button>'
      }
    }
    if (!animating) show()
    showTurn()
  }
  // the page's own words say white and yellow, so put your colors in
  function words2() {
    const w = document.createTreeWalker($('instruct'), NodeFilter.SHOW_TEXT, n => (n.parentElement.closest('.pro') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT))
    while (w.nextNode()) w.currentNode.nodeValue = say(w.currentNode.nodeValue)
  }
  // choose() calls this every time a page opens
  window.livePage = () => {
    app?.page?.(pid)
    if (on) document.body.classList.add('busy') // puts the banner away on phones
    if (on && keyNow !== page) stop(true) // you've gone to look at a different page, so it lets you
    $('player').classList.toggle('live', !!on)
    if (on) {
      lesson.green = true
      lesson.colors = null
      lesson.lit = lesson.partLit = null
      if (on === 2) [yaw, pitch] = viewDefault(2)
      if (on === 2 || cf) words2()
      draw()
    } else bar()
  }
  window.liveOn = () => !!on
  window.cubeOn = () => !!app && app.three.connected()
  // finished practicing: your cube's not where it was, so catch up
  window.cubeBack = () => { if (!app) return; if (on === 3) { if (read()) begin(firstStage()) } else app.following(false) }

  // ---------- starting and stopping ----------
  let wants = 0 // tapped Follow my cube with nothing connected: start as soon as one turns up
  function read() {
    const f = who().facelets(), st = f && B().fromFacelets(f)
    if (!st) return false
    if (on === 2) {
      mine = W.rename(W.held(st, grip), color)
      if (!W.whiteAt(mine)) pick(true)
    }
    else {
      mine = cf ? C.rename(st, color) : st
      const g = cf ? gripC(mine) : gripTurn(st)
      if (g) mine = B().run(mine, g)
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
    color = 'D'
    cf = n === 3 && +routeNo === 1 && !!C
    cfPage = null
    level = 0
    levelFor = ''
    ask = find = null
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
    cf = false
    find = null
    waiting = []
    animating = false
    activeTurn = null
    page = ''
    showTurn()
    wasOn = null
    wasHTML = ''
    $('player').classList.remove('live')
    $('moves').hidden = false
    app.following(false)
    if (!quiet) choose(keyNow, false)
  }
  document.addEventListener('click', e => {
    const bit = on && e.target.closest('[data-bit]')
    if (bit) return seek(lightsOf().bits[+bit.dataset.bit])
    const b = e.target.closest('[data-live]')
    if (!b) return
    if (b.dataset.live === 'start') start2(pid)
    if (b.dataset.live === 'stop') stop()
    if (b.dataset.live === 'opts') { opts = !opts; bar() }
    if (b.dataset.live === 'more') { level++; draw() }
    if (b.dataset.live === 'back') { level = Math.max(level, 3 - base()); back() }
    if (b.dataset.live === 'less') { (data.helpAt ||= {})[ask] = Math.min(data.help ?? 4, data.helpAt[ask] ?? 4) - 1; data.clean[ask] = 0; ask = null; save(); draw() }
    if (b.dataset.live === 'notyet') { data.clean[ask] = 0; ask = null; save(); draw() }
    if (b.dataset.live === 'look') {
      data.oneLook = !data.oneLook
      save()
      if (!trail.length && !free) work()
      openPage()
      note(data.oneLook ? 'All 57 OLLs, in one go' : 'Cross first, then the corners')
    }
    if (b.dataset.live === 'color') {
      if (cf) data.anyCross = whiteOnly()
      else data.twoWhite = !whiteOnly()
      save()
      begin(1)
      note(whiteOnly() ? 'Always starting with white' : 'Starting with whichever color is easiest')
    }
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
  // the same for CFOP, any way up. it only has to be right about the sides, so it tries all 24
  const EVERYWAY = [[], ['x'], ["x'"], ['x2'], ['z'], ["z'"]].flatMap(a => H.YS.map(y => [...a, ...y]))
  const lab = h => cf ? H.FL[C.as[color].to[H.spot(h, h)]] : h
  function gripC(st) {
    const G = app.three.grip()
    if (!G) return null
    const { N, OTHER, cen } = H
    const facing = row => { for (const f in N) if (Math.round(G[row * 3] * N[f][0] + G[row * 3 + 1] * N[f][1] + G[row * 3 + 2] * N[f][2]) === 1) return lab(OTHER[f]) }
    const top = facing(1), front = facing(2)
    return EVERYWAY.find(w => { const t = C.run(st, w); return cen(t, 'U') === top && cen(t, 'F') === front }) || null
  }
  const whereIs = (st, h) => Object.keys(H.N).find(f => H.cen(st, f) === h)
  window.facetLive = {
    on: () => on,
    peek: () => ({ stage, done, page: keyNow, queue: queue.map(x => x.m), mine, color, cf, free, help: help() }), // for testing
    // a turn from the 3x3. true = it's been dealt with
    move(face, prime) {
      if (window.triggerTurn?.(face, prime)) return true // practicing a trigger
      if (on !== 3) return false
      turnedAt = performance.now()
      const h = lab(H.OTHER[face]), tick = prime ? "'" : ''
      // no gyro means it can't tell when you turn the whole cube. so if it's waiting for that, and your turn only makes sense after it,
      // then you must have done it
      if (!app.three.grip()) {
        let after = mine, k = 0
        while (queue[k] && 'xyz'.includes(queue[k].m[0])) after = H.turn(after, queue[k++].m)
        const next = queue[k] && (cf ? C.real(queue[k].m).filter(x => !whole(x)).map(x => x[0]) : [queue[k].m[0]])
        if (k && next && next.includes(whereIs(after, h))) for (const x of queue.slice(0, k)) step(x.m)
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
      if (cf) {
        const w = gripC(mine)
        if (!w || !w.length || part) return
        const q = queue[0]
        if (q && whole(q.m) && C.turn(mine, q.m).join() === C.run(mine, w).join()) return wholeC(q.m)
        // turned round to do the next bit from another side: fine, work it out again from there. in the middle of an alg it's just you moving about
        if (w.length === 1 && w[0][0] === 'y' && !trail.length && !free && safe()) wholeC(w[0])
        return
      }
      const ms = gripTurn(mine)
      if (ms) for (const m of ms) step(m)
    },
    // the cube's told us where it really is. only matters if a turn got missed
    state() {
      if (!on) return false
      if (!who().connected()) { stop(); return true }
      if (performance.now() - turnedAt < 220 || part) return true // it can be a turn behind
      const was = mine.join(), g = on === 3 && !app.three.grip()
      const old = mine
      if (!read()) return true
      if (g) { // no gyro: keep the picture the way round it was
        const st = mine
        for (const w of EVERYWAY) {
          const t = H.run(st, w)
          if (H.cen(t, 'U') === H.cen(old, 'U') && H.cen(t, 'F') === H.cen(old, 'F')) mine = t
        }
      }
      if (mine.join() !== was) { waiting = []; begin(firstStage()) }
      return true
    },
    connected(n) { if (wants === n) { if (pid !== n) choose(n === 2 ? '2:1:0' : '3:0:0'); start2(n) } else if (!on) bar() },
    // the Learn it button and How to solve
    open(k, go) { if (k && all[k]) choose(k); if (go) start2(pid) },
    theme(light, acc, place = '') {
      if (document.body.dataset.place !== place) {
        document.body.dataset.place = place
        $('banner').src = (place || 'banner') + '.webp'
        $('bannerPhone').srcset = (place || 'banner') + '-phone.webp'
      }
      document.body.classList.toggle('light', light)
      document.body.style.setProperty('--mint', acc)
    },
  }
})();
