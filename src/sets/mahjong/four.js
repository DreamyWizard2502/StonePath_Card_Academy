// The table for the Asian styles. Each style (hongkong.js, riichi.js, official.js, taiwan.js) says
// what a hand is worth, who pays and which plans lead there. This file deals, draws and claims.
//
// g.h hidden tiles, g.open claimed sets, g.river discards, g.thrown faces a player ever threw,
// g.bloom flowers, g.dealer who sits East, g.late the tile on offer, g.offer what you may do.
const styles = {},
  winds4 = ['East', 'South', 'West', 'North'],
  styleNow = () => styles[id],
  seatOf = (w) => (w - g.dealer + 4) % 4,
  setOf4 = (m) => ({ k: m.k, f: Math.min(...m.t.map(faceOf)), shut: !!m.shut }),
  closedHand = (w) => g.open[w].every((m) => m.shut)

// --- Plans. d(n, open) says how many good tiles away the plan is: 0 waits, -1 is complete.
const faraway = 99,
  facesOf = (s) => (s.k === 'chow' ? [s.f, s.f + 1, s.f + 2] : [s.f])
function maskGoal(name, val, ok, runs = true) {
  return {
    name,
    val,
    d: (n, open) =>
      open.some((s) => (!runs && s.k === 'chow') || !facesOf(s).every(ok))
        ? faraway
        : distance(
            n.map((c, f) => (ok(f) ? c : 0)),
            open.length,
            styleNow().need,
            runs,
          ),
  }
}
const plainGoal = (val) => ({ ...maskGoal('', val, () => true), plain: true })
// Some tiles are fixed, and one free set and the pair complete the hand.
function restGoal(name, val, starts, loose = []) {
  return {
    name,
    val,
    d(n, open) {
      const want = [...starts],
        rest = [...n]
      let spare = 0,
        miss = 0
      for (const s of open) {
        const i = s.k === 'chow' ? want.indexOf(s.f) : -1
        if (i >= 0) want.splice(i, 1)
        else spare++
      }
      if (spare > 1) return faraway
      for (const f of [...want.flatMap((f) => [f, f + 1, f + 2]), ...loose])
        if (rest[f]) rest[f]--
        else miss++
      return miss + distance(rest, spare, 1)
    },
  }
}
const fixedGoal = (name, val, starts) => restGoal(name, val, starts),
  knitGoal = (name, val, faces) => restGoal(name, val, [], faces),
  hiddenGoal = (name, val, d) => ({ name, val, d: (n, open) => (open.length ? faraway : d(n)) }),
  looseGoal = (name, val, knit) =>
    hiddenGoal(
      name,
      val,
      (n) => 13 - n.filter((c, f) => c && (honor(f) || knit.includes(f))).length,
    ),
  pairsGoal = (val) =>
    hiddenGoal(
      'seven pairs',
      val,
      (n) => 6 - n.filter((c) => c > 1).length + Math.max(0, 7 - n.filter((c) => c).length),
    ),
  orphanGoal = (val) => ({
    slow: 2,
    ...hiddenGoal(
      'thirteen orphans',
      val,
      (n) =>
        13 - outerFaces.filter((f) => n[f]).length - (outerFaces.some((f) => n[f] > 1) ? 1 : 0),
    ),
  })
// Winds and dragons that add to any hand.
const worthy = (w, f) => f > 30 || f === 27 + seatOf(w) || f === 27
function plans(w, open) {
  const s = styleNow(),
    unit2 = s.least > 3 ? 2 : 1,
    lift = (n) => {
      let v = 0
      for (const f of [27, 28, 29, 30, 31, 32, 33])
        if (worthy(w, f))
          v += open.some((m) => m.f === f) || n[f] > 2 ? unit2 : n[f] > 1 ? unit2 * 0.4 : 0
      return v
    },
    goals = s.goals({ closed: open.every((m) => m.shut) })
  return {
    // The cheapest plan for these tiles. A hand that is worth too little is no use.
    look(n) {
      const more = lift(n)
      let top = null
      for (const goal of goals) {
        const d = goal.d(n, open)
        if (d >= faraway) continue
        const val = goal.val + more,
          short = Math.max(0, s.least - val),
          cost =
            (goal.slow ?? 0) +
            d +
            short * (s.least > 3 ? 0.8 : 1.6) -
            Math.min(val, 16) * (s.least > 3 ? 0.03 : 0.1)
        if (!top || cost < top.cost) top = { goal, d, cost, short }
      }
      return top
    },
  }
}
const openSets = (w) => g.open[w].map(setOf4),
  lookAt = (w, tiles = g.h[w], open = openSets(w)) => plans(w, open).look(tallyOf(tiles))
// Throw the tile that leaves the best plan, and among equals the one with the most ways on.
function bestThrow(w) {
  const open = openSets(w),
    eye = plans(w, open),
    n = tallyOf(g.h[w]),
    seen = tallyOf([
      ...g.h[w],
      ...g.river.flat(),
      ...g.open.flat().flatMap((m) => m.t),
      ...(g.signs ?? []),
    ]),
    options = [...new Map(g.h[w].map((t) => [faceOf(t), t])).values()].map((t) => {
      n[faceOf(t)]--
      const plan = eye.look(n)
      n[faceOf(t)]++
      return { t, plan }
    }),
    low = Math.min(...options.map((o) => o.plan.cost)),
    close = options.filter((o) => o.plan.cost < low + 0.02)
  for (const o of close) {
    const f = faceOf(o.t)
    n[f]--
    o.help = 0
    for (let k = 0; k < 34; k++) {
      if (seen[k] > 3) continue
      n[k]++
      if (o.plan.goal.d(n, open) < o.plan.d) o.help += 4 - seen[k]
      n[k]--
    }
    n[f]++
    o.edge = f > 26 ? 5 : Math.abs((f % 9) - 4)
  }
  const pick = best(close, (o) => o.help * 10 + o.edge)
  // Somebody bet on their hand and ours is far off: throw what they cannot win with.
  const danger = arr(4).filter((p) => p !== w && g.bet?.[p])
  if (danger.length && pick.plan.d > 1) {
    const safe = options.filter((o) => danger.every((p) => g.thrown[p].includes(faceOf(o.t))))
    if (safe.length) return { ...best(safe, (o) => -o.plan.cost), help: 0, safe: danger[0] }
  }
  return pick
}

// --- Is it a finished hand, and is it enough?
function finished(n, open) {
  const s = styleNow()
  if (distance(n, open.length, s.need) < 0) return true
  return !!readings({ n, open, last: -1 }, s.shapes, s.need).length
}
function waitsOf(tiles, open) {
  const n = tallyOf(tiles)
  return arr(34).filter((f) => {
    if (n[f] > 3) return false
    n[f]++
    const ok = finished(n, open)
    n[f]--
    return ok
  })
}
// What the hand of w is worth with this last tile, or null when it is not complete.
function tryWin(w, last4, drawn, how = {}) {
  const s = styleNow(),
    open = openSets(w),
    tiles = drawn ? g.h[w] : [...g.h[w], last4],
    n = tallyOf(tiles)
  if (!finished(n, open)) return null
  const before = [...tiles]
  remove(before, last4)
  const f = faceOf(last4),
    shown = [...g.river.flat(), ...g.open.flat().flatMap((m) => m.t)].filter(
      (t) => faceOf(t) === f && t !== last4,
    ).length
  const h = {
      n,
      open,
      last: f,
      drawn,
      seat: seatOf(w),
      round: 0,
      flowers: g.bloom[w].map(faceOf),
      waits: waitsOf(before, open).length,
      end: g.wall.length <= (s.leave ?? 0) && !how.over,
      over: drawn && g.after,
      rob: how.rob,
      fourth: shown === 3,
      first: !g.open.flat().length && !g.thrown[w].length,
      riichi: !!g.bet?.[w],
      double: g.bet?.[w] === 2,
      quick: g.quick?.[w],
      signs: g.signs?.map(faceOf) ?? [],
      under: g.under?.slice(0, g.signs?.length).map(faceOf) ?? [],
    },
    found = s.worth(h)
  if (!found) return null
  const more = s.extra(h, found)
  return {
    n: found.n + sum(more.map((p) => p[0])),
    parts: [...found.parts, ...more],
    bare: found.n,
    ok: found.n >= s.least,
    found,
  }
}

// --- Dealing and drawing.
function dealStyle() {
  const s = styleNow(),
    d = shuffle(arr(s.flowers ? 144 : 136))
  Object.assign(g, {
    h: arr(4).map(() => d.splice(0, s.need * 3 + 1)),
    open: [[], [], [], []],
    river: [[], [], [], []],
    thrown: [[], [], [], []],
    bloom: [[], [], [], []],
    late: null,
    offer: null,
    queue: null,
    fresh: null,
    after: false,
    sheet: null,
    arm: false,
  })
  if (s.riichi) {
    const dead = d.splice(0, 14)
    Object.assign(g, {
      spare: dead.splice(0, 4),
      under: dead.splice(0, 5),
      hiddenSigns: dead,
      signs: [dead.pop()],
      bet: [0, 0, 0, 0],
      quick: [false, false, false, false],
      passed: [false, false, false, false],
    })
  }
  g.wall = d
  for (const k of arr(4)) layFlowers((g.dealer + k) % 4)
  g.h.forEach(sort)
  drawFor(g.dealer)
}
// Flowers go face up at once, and a tile from the far end replaces each.
function layFlowers(w) {
  let n = 0
  for (let t; (t = g.h[w].find((x) => x > 135)) != null; n++) {
    remove(g.h[w], t)
    g.bloom[w].push(t)
    if (!g.wall.length) break
    g.h[w].push(g.wall.shift())
  }
  return n
}
function drawFor(w, kong) {
  const s = styleNow()
  g.turn = w
  g.offer = g.late = g.queue = null
  g.after = !!kong
  if (g.passed && !g.bet[w]) g.passed[w] = false
  if (g.wall.length <= (s.leave ?? 0)) return noWinner()
  let t
  if (kong && g.spare) {
    // The price of a kong: one more bonus tile, and the wall gets one shorter.
    t = g.spare.pop()
    g.signs.push(g.hiddenSigns.pop())
    g.hiddenSigns.unshift(g.wall.shift())
  } else t = kong ? g.wall.shift() : g.wall.pop()
  while (t > 135) {
    g.bloom[w].push(t)
    if (!g.wall.length) return noWinner()
    t = g.wall.shift()
  }
  g.h[w].push(t)
  g.drawn4 = t
  g.fresh = w ? null : t
  g.phase = 'play'
  g.auto = w ? 650 : 0
  // After a bet the hand is locked. Only a winning tile stops the throwing.
  if (!w && g.bet?.[0] && !tryWin(0, t, true)?.ok) g.auto = 800
}
function noWinner() {
  const s = styleNow()
  g.auto = 0
  g.phase = 'next'
  g.log = 'The tiles ran out, so nobody wins this hand.'
  g.sheet = { parts: [], pay: [0, 0, 0, 0] }
  let stay = s.repeat
  if (s.riichi) {
    const ready = arr(4).filter((w) => waitsOf(g.h[w], openSets(w)).length),
      k = ready.length
    if (k && k < 4)
      g.sheet.pay = arr(4).map((w) => (ready.includes(w) ? 3000 / k : -3000 / (4 - k)))
    g.sheet.pay.forEach((v, w) => (g.score[w] += v))
    g.log += k
      ? ` ${ready.map((w) => players4[w]).join(', ')} ${k > 1 || ready[0] === 0 ? 'were' : 'was'} one tile away${k < 4 ? ' and share 3,000 points' : ''}.`
      : ' Nobody was one tile away.'
    stay = ready.includes(g.dealer)
  }
  g.stay = stay
  g.extend = s.repeat
}
function takeWin(w, tile4, drawn, from, how) {
  const s = styleNow(),
    won = tryWin(w, tile4, drawn, how)
  if (!drawn) g.h[w].push(tile4)
  sort(g.h[w])
  const pay = s.settle(w, won.n, drawn, from, won.found)
  pay[w] = -sum(pay)
  // A bet on the very tile that loses is taken back.
  if (!drawn && g.justBet && g.sticks) {
    g.sticks -= 1000
    g.score[from] += 1000
  }
  if (g.sticks) {
    pay[w] += g.sticks
    g.sticks = 0
  }
  pay.forEach((v, p) => (g.score[p] += v))
  Object.assign(g, {
    auto: 0,
    offer: null,
    phase: 'next',
    winner: w,
    stay: s.repeat && w === g.dealer,
    extend: s.repeat && w === g.dealer,
    sheet: {
      parts: won.parts,
      pay,
      name: s.name?.(won.n, won.found) ?? `${won.n} ${s.unit}`,
      tile: tile4,
    },
  })
  g.log = `${w ? players4[w] + ' wins' : 'You win'} ${drawn ? 'with a drawn tile' : 'with a tile from ' + (from ? players4[from] : 'you')}: ${g.sheet.name}.`
}
function nextHand() {
  if (!g.stay) g.dealer++
  g.repeats = g.extend ? g.repeats + 1 : 0
  delete g.winner
  if (g.dealer > 3 || (styleNow().riichi && g.score.some((n) => n < 0))) {
    g.dealer = Math.min(3, g.dealer)
    const top = Math.max(...g.score),
      first = g.score.indexOf(top)
    g.score[first] += g.sticks
    g.sticks = 0
    return finish(
      !first,
      `${first ? players4[first] + ' finishes' : 'You finish'} first with ${g.score[first].toLocaleString('en-US')} points. ${first ? `You have ${g.score[0].toLocaleString('en-US')}.` : ''}`,
    )
  }
  dealStyle()
  g.log = `New hand. ${g.dealer ? players4[g.dealer] + ' sits' : 'You sit'} East and ${g.dealer ? 'starts' : 'start'}.`
}

// --- Claims.
// A thrown tile never finishes a hand that could have been finished with one's own discards.
const barred = (w) =>
  !!g.bet && (g.passed[w] || waitsOf(g.h[w], openSets(w)).some((f) => g.thrown[w].includes(f)))
function claimsOf(w) {
  const { t, w: from, kong } = g.late,
    f = faceOf(t),
    hand4 = g.h[w],
    same = hand4.filter((x) => faceOf(x) === f),
    list = []
  if (w === from) return list
  const won = tryWin(w, t, false, { rob: kong })
  if (won?.ok && !barred(w)) list.push({ k: 'win' })
  else if (won && g.bet) g.pending = [...(g.pending ?? []), w]
  if (kong || g.bet?.[w] || g.wall.length <= (styleNow().leave ?? 0)) return list
  if (same.length > 2) list.push({ k: 'kong', use: same.slice(0, 3) })
  if (same.length > 1) list.push({ k: 'pung', use: same.slice(0, 2) })
  if (w === (from + 1) % 4 && f < 27)
    for (const start of [f - 2, f - 1, f]) {
      if (start < 0 || familyOf(start) !== familyOf(f) || start % 9 > 6) continue
      const use = [start, start + 1, start + 2]
        .filter((x) => x !== f)
        .map((x) => hand4.find((y) => faceOf(y) === x))
      if (use.every((x) => x != null)) list.push({ k: 'chow', use })
    }
  return list
}
// How the best plan looks after a claim.
function afterClaim(w, c) {
  const rest = g.h[w].filter((x) => !c.use.includes(x)),
    m = { k: c.k, t: [...c.use, g.late.t] }
  return lookAt(w, rest, [...openSets(w), setOf4(m)])
}
function wantsClaim(w) {
  const list = claimsOf(w)
  if (!list.length) return null
  const win = list.find((c) => c.k === 'win')
  if (win) return win
  const now = lookAt(w).cost
  let top = null
  for (const c of list) {
    const cost = (afterClaim(w, c)?.cost ?? faraway) + (c.k === 'kong' ? 0.1 : 0)
    if (cost < now - 0.35 && (!top || cost < top.cost)) top = { c, cost }
  }
  return top?.c ?? null
}
function offerTile(t, w, kong) {
  g.late = { t, w, kong }
  g.pending = null
  const order = [1, 2, 3].map((k) => (w + k) % 4),
    rivals = order
      .filter((p) => p)
      .map((p) => ({ p, c: wantsClaim(p) }))
      .filter((x) => x.c),
    mine = w ? claimsOf(0) : [],
    rivalWin = rivals.find((x) => x.c.k === 'win'),
    before = rivalWin && order.indexOf(rivalWin.p) < order.indexOf(0)
  g.queue = rivalWin || rivals.find((x) => x.c.k !== 'chow') || rivals[0] || null
  const open = mine.filter((c) =>
    c.k === 'win' ? !before : !rivalWin && (c.k !== 'chow' || !g.queue || g.queue.c.k === 'chow'),
  )
  if (open.length) {
    g.offer = open
    g.phase = 'claim'
    g.auto = 0
  } else waitOn()
}
function waitOn() {
  // Whoever lets a winning tile go may not take another before their next turn.
  if (g.passed) {
    for (const p of g.pending ?? []) g.passed[p] = true
    if (g.offer?.some((c) => c.k === 'win')) g.passed[0] = true
  }
  g.pending = g.offer = null
  g.phase = 'wait'
  g.auto = 620
}
function throwOut(w, t) {
  remove(g.h[w], t)
  sort(g.h[w])
  g.river[w].push(t)
  g.thrown[w].push(faceOf(t))
  g.fresh = null
  g.after = false
  g.log = `${w ? players4[w] + ' throws' : 'You throw'} the ${faceName(faceOf(t))}.`
  if (g.quick) g.quick[w] = false
  if (g.arm === w) {
    const early = g.thrown[w].length === 1 && !g.open.flat().length
    g.bet[w] = early ? 2 : 1
    g.quick[w] = true
    g.score[w] -= 1000
    g.sticks += 1000
    g.justBet = true
    g.log = `${w ? players4[w] + ' bets' : 'You bet'} riichi and ${w ? 'throws' : 'throw'} the ${faceName(faceOf(t))}.`
  } else g.justBet = false
  g.arm = false
  offerTile(t, w)
}
function claimIt(w, c) {
  const { t, w: from, kong } = g.late
  if (c.k === 'win') {
    if (!kong) remove(g.river[from], t)
    return takeWin(w, t, false, from, { rob: kong })
  }
  remove(g.river[from], t)
  for (const x of c.use) remove(g.h[w], x)
  g.open[w].push({ k: c.k, t: sort([...c.use, t]) })
  if (g.quick) g.quick = [false, false, false, false]
  g.log = `${w ? players4[w] + ' takes' : 'You take'} the ${faceName(faceOf(t))} for a ${c.k}.`
  g.offer = g.late = g.fresh = g.queue = g.drawn4 = null
  if (c.k === 'kong') return drawFor(w, true)
  g.turn = w
  g.phase = 'play'
  g.auto = w ? 900 : 0
}
// Four alike in the hand, or the fourth for a pung on the table.
function kongsOf(w) {
  const s = styleNow()
  if (g.bet?.[w] || g.wall.length <= (s.leave ?? 0) || (g.spare && !g.spare.length)) return []
  const n = tallyOf(g.h[w])
  return [
    ...arr(34)
      .filter((f) => n[f] === 4)
      .map((f) => ({ f, t: arr(4).map((k) => f * 4 + k) })),
    ...g.open[w]
      .filter((m) => m.k === 'pung' && n[faceOf(m.t[0])])
      .map((m) => ({ f: faceOf(m.t[0]), add: m })),
  ]
}
function layKong(w, c) {
  const who = w ? players4[w] + ' lays' : 'You lay'
  if (g.quick) g.quick = [false, false, false, false]
  g.fresh = null
  if (c.add) {
    const t = g.h[w].find((x) => faceOf(x) === c.f),
      m = g.open[w].find((x) => x.k === 'pung' && faceOf(x.t[0]) === c.f)
    remove(g.h[w], t)
    m.k = 'kong'
    m.t = sort([...m.t, t])
    g.log = `${who} the fourth ${faceName(c.f)} on a pung.`
    return offerTile(t, w, true)
  }
  for (const t of c.t) remove(g.h[w], t)
  g.open[w].push({ k: 'kong', t: c.t, shut: true })
  g.log = `${who} down a hidden kong.`
  drawFor(w, true)
}
// Tiles that leave you one tile away, for the bet.
const betTiles = (w) =>
  g.bet && !g.bet[w] && closedHand(w) && g.wall.length > 3 && g.score[w] >= 1000
    ? [...new Map(g.h[w].map((t) => [faceOf(t), t])).values()].filter(
        (t) =>
          waitsOf(
            g.h[w].filter((x) => x !== t),
            openSets(w),
          ).length,
      )
    : []
function rivalTurn(w) {
  // Right after a claim there is no drawn tile, so nothing can be won.
  if (g.drawn4 != null && tryWin(w, g.drawn4, true)?.ok) return takeWin(w, g.drawn4, true)
  if (g.bet?.[w]) return throwOut(w, g.drawn4)
  const now = lookAt(w).cost
  for (const c of kongsOf(w)) {
    const rest = g.h[w].filter((t) => faceOf(t) !== c.f),
      open = openSets(w).filter((m) => !(c.add && m.f === c.f))
    if (
      (lookAt(w, rest, [...open, { k: 'kong', f: c.f, shut: !c.add }])?.cost ?? faraway) <=
      now + 0.1
    )
      return layKong(w, c)
  }
  const o = bestThrow(w)
  if (!o.safe && o.plan.d === 0 && betTiles(w).some((t) => faceOf(t) === faceOf(o.t))) g.arm = w
  throwOut(w, o.t)
}
function fourPlayers(mode, x) {
  if (mode === 'init') {
    const s = styleNow()
    Object.assign(g, { score: arr(4).map(() => s.start), dealer: 0, repeats: 0, sticks: 0 })
    dealStyle()
  } else if (mode === 'step') {
    g.auto = 0
    if (g.phase === 'wait') {
      const q = g.queue,
        { w, kong } = g.late
      g.queue = null
      if (q) claimIt(q.p, q.c)
      else if (kong) drawFor(w, true)
      else drawFor((w + 1) % 4)
    } else if (!g.turn) throwOut(0, g.drawn4)
    else rivalTurn(g.turn)
  } else if (mode === 'play') {
    g.msg = ''
    if (x === -1) nextHand()
    else if (x === -2) takeWin(0, g.fresh, true)
    else if (x === -3) waitOn()
    else if (x === -4) g.arm = g.arm === 0 ? false : 0
    else if (x <= -10) claimIt(0, g.offer[-10 - x])
    else if (x <= -5) {
      const c = kongsOf(0)[-5 - x]
      if (c) layKong(0, c)
    } else if (g.phase === 'play' && !g.turn && !g.auto) {
      if (g.arm === 0 && !betTiles(0).some((t) => faceOf(t) === faceOf(x)))
        g.msg = 'That tile would leave you too far away. Throw one that glows.'
      else throwOut(0, x)
    }
  } else return styleView()
}

// --- The view.
const tileShow = (t, look = '', tap = '') =>
    mj(
      faceOf(t),
      tap,
      look,
      t < 136 ? ', copy ' + ((t & 3) + 1) : t > 143 ? ', copy ' + (t - 143) : '',
    ),
  tinyRow = (tiles) => tiles.map((t) => tileShow(t, 'tiny')).join(''),
  meldRow = (w) =>
    g.open[w]
      .map((m) => `<span class="meld${m.shut ? ' shutset' : ''}">${tinyRow(m.t)}</span>`)
      .join(''),
  points4 = (n) => (n > 0 ? '+' : n < 0 ? '−' : '') + Math.abs(n).toLocaleString('en-US')
function seatBox(w, over, mark = '') {
  return `<div class="mjseat ${g.turn === w && !over ? 'busy' : ''}"><div class="cap">${players4[w]}${mark}<b>${g.score[w].toLocaleString('en-US')}</b></div><div class="rack">${
    over ? tinyRow(g.h[w]) : `<span class="held13">${g.h[w].length} tiles</span>`
  }${meldRow(w)}${g.bloom?.[w].length ? `<span class="meld bloomset">${tinyRow(g.bloom[w])}</span>` : ''}</div></div>`
}
const riverBox = (w) =>
  `<div class="mjriver"><small>${players4[w]}</small><div>${g.river[w].map((t) => tileShow(t, 'tiny' + (g.late?.t === t && !g.late.kong ? ' latest' : ''))).join('')}</div></div>`
// What the hand was worth and who pays, where the discards were.
function scoreSheet() {
  const { parts, pay, name } = g.sheet
  return (
    `<div class="mjsheet">` +
    (name
      ? `<table>${parts.map(([n, why]) => `<tr><td>${why}</td><td>${n}</td></tr>`).join('')}<tr class="total"><td>${name}</td><td></td></tr></table>`
      : '') +
    `<div class="mjpay">${pay.map((n, w) => `<span class="${n > 0 ? 'up' : ''}">${players4[w]} <b>${points4(n) || 0}</b></span>`).join('')}</div></div>`
  )
}
function styleView() {
  const s = styleNow(),
    over = g.phase === 'next' || g.end,
    mine = g.phase === 'play' && !g.turn && !g.auto && !g.end,
    won = mine && g.fresh != null ? tryWin(0, g.fresh, true) : null,
    bets = mine ? betTiles(0) : [],
    arming = g.arm === 0,
    glow = new Set(arming ? bets.map(faceOf) : []),
    hand4 = sort(g.h[0].filter((t) => t !== g.fresh)),
    mark = (w) => ` · ${winds4[seatOf(w)]}${g.bet?.[w] ? ' · riichi' : ''}`
  if (g.fresh != null) hand4.push(g.fresh)
  const label = (c) =>
    claimName[c.k] +
    (c.k === 'chow'
      ? ' ' +
        sort([...c.use, g.late.t])
          .map((t) => (faceOf(t) % 9) + 1)
          .join('-')
      : '')
  const note =
    won && !won.ok
      ? `Your hand is complete, but it is worth ${won.bare} ${s.unit} and a win needs ${s.least}. `
      : ''
  return [
    `<div class="mjseats">${[1, 2, 3].map((w) => seatBox(w, over, mark(w))).join('')}</div>` +
      (over && g.sheet
        ? scoreSheet()
        : `<div class="mjrivers">${arr(4).map(riverBox).join('')}</div>`) +
      `<div class="cap">You${mark(0)} · ${g.score[0].toLocaleString('en-US')} points · ${Math.max(0, g.wall.length - (s.leave ?? 0))} tiles to draw</div>` +
      (g.signs
        ? `<div class="rack signs"><small>${over && g.winner != null && g.bet[g.winner] ? 'Bonus shown, and hidden' : 'Shown for the bonus'}</small>${tinyRow(g.signs)}${over && g.winner != null && g.bet[g.winner] ? tinyRow(g.under.slice(0, g.signs.length)) : ''}</div>`
        : '') +
      (g.open[0].length || g.bloom[0].length
        ? `<div class="rack">${meldRow(0)}${g.bloom[0].length ? `<span class="meld bloomset">${tinyRow(g.bloom[0])}</span>` : ''}</div>`
        : '') +
      `<div class="mjhand">${hand4.map((t) => tileShow(t, (t === g.fresh ? 'fresh14 ' : '') + (glow.has(faceOf(t)) ? 'glow' : ''), mine ? `act(${t})` : '')).join('')}</div>`,
    over
      ? g.winner == null
        ? 'Nobody wins'
        : g.winner
          ? players4[g.winner] + ' wins'
          : 'You win the hand'
      : g.offer
        ? 'Do you want it?'
        : mine
          ? won?.ok
            ? 'You can win'
            : arming
              ? 'Choose the tile for your bet'
              : 'Throw one tile'
          : g.turn
            ? players4[g.turn] + ' is playing'
            : 'Your bet is on',
    (g.log ? g.log + ' ' : '') +
      (g.offer
        ? 'You may claim it, or pass.'
        : mine
          ? won?.ok
            ? `It is worth ${won.n} ${s.unit}.`
            : note +
              (arming ? 'Glowing tiles leave you one tile away.' : 'Tap a tile to throw it away.')
          : ''),
    over
      ? g.end
        ? ''
        : action(!g.stay && g.dealer > 2 ? 'See who won' : 'Next hand', -1)
      : g.offer
        ? g.offer.map((c, i) => action(label(c), -10 - i)).join('') + action('Pass', -3, 'outline')
        : mine
          ? (won?.ok ? action('Win', -2) : '') +
            (bets.length
              ? action(arming ? 'No bet' : 'Riichi', -4, arming ? 'outline' : 'primary')
              : '') +
            kongsOf(0)
              .map((c, i) => action('Kong ' + faceName(c.f), -5 - i, 'outline'))
              .join('')
          : '',
  ]
}
function styleHint() {
  if (g.auto || g.end) return null
  const s = styleNow()
  if (g.phase === 'next') return { text: 'See what the hand was worth, then go on.', from: '-1' }
  const steps = (d) => (d > 0 ? `${d + 1} good tiles away` : 'one tile away'),
    aim = (p) =>
      p.goal.plain
        ? p.short > 0.5
          ? 'Your hand needs more value. '
          : ''
        : `Aim for ${p.goal.name}. `
  if (g.offer) {
    const win = g.offer.findIndex((c) => c.k === 'win')
    if (win >= 0) return { text: 'Take it. That finishes your hand.', from: String(-10 - win) }
    const c = wantsClaim(0)
    if (!c)
      return {
        text: `Pass. Keeping your hand hidden is worth more than this ${g.offer[0].k}.`,
        from: '-3',
      }
    const p = afterClaim(0, c)
    return {
      text: `Take the ${c.k}. ${aim(p)}It leaves you ${steps(p.d)}.`,
      from: String(-10 - g.offer.findIndex((o) => o.k === c.k && o.use.join() === c.use.join())),
    }
  }
  if (g.fresh != null && tryWin(0, g.fresh, true)?.ok)
    return { text: 'Your hand is complete. Press Win.', from: '-2' }
  const o = bestThrow(0),
    name = faceName(faceOf(o.t)),
    bets = betTiles(0)
  if (o.safe)
    return {
      text: `${players4[o.safe]} bet riichi and you are far off. The ${name} is safe: they threw it before and may not win with it.`,
      from: String(o.t),
    }
  if (bets.length && o.plan.d === 0 && g.arm !== 0)
    return {
      text: 'You are one tile away and nothing is claimed. Press Riichi to bet on it.',
      from: '-4',
    }
  const t = g.arm === 0 ? (bets.find((b) => faceOf(b) === faceOf(o.t)) ?? bets[0]) : o.t
  return {
    text: `Throw the ${faceName(faceOf(t))}. ${aim(o.plan)}${o.plan.d ? `You are ${steps(o.plan.d)}, and ${o.help} tiles would help.` : `Then you are one tile away, with ${o.help} left that finish it.`}`,
    from: String(t),
  }
}
