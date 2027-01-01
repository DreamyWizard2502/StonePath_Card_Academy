// Mahjong for four. Tiles are numbered 0 to 135 and four neighbors share a face. Flowers are 136
// to 143 and jokers 144 to 151.
// g.h hands, g.open claimed sets, g.river discards, g.wall what is left to draw.
const faceOf = (t) => (t < 136 ? t >> 2 : t < 144 ? t - 102 : 42),
  players4 = ['You', 'Mei', 'Hiro', 'Ana'],
  matchGoal = 8
const tallyOf = (tiles) => {
  const n = Array(34).fill(0)
  for (const t of tiles) n[faceOf(t)]++
  return n
}
// --- How far a hand is from finished: 0 needs one tile, -1 is complete.
// For one suit: the best number of half-sets for every number of sets, with and without a pair.
// Without runs only tiles that are alike count.
const suitMemo = new Map()
function suitShapes(n, run) {
  const key = (run ? '' : 'x') + n.join('')
  if (suitMemo.has(key)) return suitMemo.get(key)
  const found = new Set()
  const go = (i, sets3, part, pair) => {
    while (i < n.length && !n[i]) i++
    if (i >= n.length) {
      found.add(sets3 * 100 + part * 10 + pair)
      return
    }
    if (n[i] > 2) {
      n[i] -= 3
      go(i, sets3 + 1, part, pair)
      n[i] += 3
    }
    if (run && n[i + 1] && n[i + 2]) {
      ;(n[i]--, n[i + 1]--, n[i + 2]--)
      go(i, sets3 + 1, part, pair)
      ;(n[i]++, n[i + 1]++, n[i + 2]++)
    }
    if (n[i] > 1) {
      n[i] -= 2
      if (!pair) go(i, sets3, part, 1)
      go(i, sets3, part + 1, pair)
      n[i] += 2
    }
    for (const d of run ? [1, 2] : [])
      if (n[i + d]) {
        ;(n[i]--, n[i + d]--)
        go(i, sets3, part + 1, pair)
        ;(n[i]++, n[i + d]++)
      }
    // Leave this one out.
    const keep = n[i]
    n[i] = 0
    go(i + 1, sets3, part, pair)
    n[i] = keep
  }
  go(0, 0, 0, 0)
  const top = {}
  for (const v of found) {
    const k = Math.floor(v / 100) * 10 + (v % 10)
    top[k] = Math.max(top[k] ?? -1, Math.floor(v / 10) % 10)
  }
  const list = Object.entries(top).map(([k, part]) => [Math.floor(k / 10), part, k % 10])
  if (suitMemo.size > 60000) suitMemo.clear()
  suitMemo.set(key, list)
  return list
}
function distance(n, done, need = 4, runs = true) {
  let states = [[done, 0, 0]]
  for (const piece of [n.slice(0, 9), n.slice(9, 18), n.slice(18, 27), n.slice(27)]) {
    if (!piece.some((c) => c)) continue
    const next = new Map()
    for (const [a, b, c] of states)
      for (const [x, y, z] of suitShapes(piece, runs && piece.length === 9)) {
        if (c + z > 1) continue
        const k = (a + x) * 10 + c + z
        if ((next.get(k) ?? -1) < b + y) next.set(k, b + y)
      }
    states = [...next].map(([k, part]) => [Math.floor(k / 10), part, k % 10])
  }
  return Math.min(
    ...states.map(
      ([s, part, pair]) =>
        2 * need - 2 * Math.min(need, s) - Math.min(part, need - Math.min(need, s)) - pair,
    ),
  )
}
const away = (w, tiles = g.h[w]) => distance(tallyOf(tiles), g.open[w].length)
// Score a complete hand: [points, reasons].
function handWorth(w, tiles, drawn) {
  const parts = [[1, 'winning']],
    n = tallyOf(tiles),
    claimed = g.open[w],
    all = [...tiles, ...claimed.flatMap((m) => m.t)].map(faceOf)
  if (drawn) parts.push([1, 'drew it yourself'])
  if (!claimed.length) parts.push([1, 'nothing claimed'])
  for (const f of [31, 32, 33])
    if (n[f] > 2 || claimed.some((m) => faceOf(m.t[0]) === f))
      parts.push([1, faceName(f).toLowerCase() + 's'])
  if (
    claimed.every((m) => m.k !== 'chow') &&
    n.filter((c) => c === 2).length === 1 &&
    !n.some((c) => c === 1 || c === 4)
  )
    parts.push([2, 'no chows'])
  const suits3 = new Set(all.filter((f) => f < 27).map((f) => Math.floor(f / 9)))
  if (suits3.size === 1)
    parts.push(all.some((f) => f > 26) ? [3, 'one suit with honors'] : [6, 'one suit only'])
  return [sum(parts.map((p) => p[0])), parts.map((p) => p[1] + ' ' + p[0]).join(', ')]
}
function dealMahjong(starter) {
  const d = shuffle(arr(136))
  Object.assign(g, {
    h: arr(4).map(() => sort(d.splice(0, 13))),
    open: [[], [], [], []],
    river: [[], [], [], []],
    wall: d,
    first: starter,
    turn: starter,
    late: null,
    offer: null,
    fresh: null,
    phase: 'draw',
  })
  drawTile2(starter)
}
function drawTile2(w) {
  g.turn = w
  g.offer = null
  if (!g.wall.length) {
    g.phase = 'next'
    g.auto = 0
    g.log = 'The tiles ran out, so nobody scores this hand.'
    return
  }
  const t = g.wall.pop()
  g.h[w].push(t)
  g.fresh = w ? null : t
  g.phase = 'play'
  g.auto = w ? 650 : 0
}
function winHand(w, tiles, drawn, from) {
  const [n, why] = handWorth(w, tiles, drawn)
  g.score[w] += n
  g.h[w] = sort(tiles)
  g.auto = 0
  g.offer = null
  g.winner = w
  g.log = `${w ? players4[w] + ' wins' : 'You win'} the hand${drawn ? '' : ' with a tile from ' + (from ? players4[from] : 'you')}: ${n} point${n > 1 ? 's' : ''} (${why}).`
  if (g.score[w] >= matchGoal) finish(!w, `${g.log} That ends the match.`)
  else g.phase = 'next'
}
// What a player may do with the tile that was just thrown.
function claims(w) {
  const { t, w: from } = g.late,
    f = faceOf(t),
    hand = g.h[w],
    same = hand.filter((x) => faceOf(x) === f),
    list = []
  if (w === from) return list
  if (away(w, [...hand, t]) < 0) list.push({ k: 'win' })
  if (same.length > 2 && g.wall.length) list.push({ k: 'kong', use: same.slice(0, 3) })
  if (same.length > 1) list.push({ k: 'pung', use: same.slice(0, 2) })
  if (w === (from + 1) % 4 && f < 27)
    for (const start of [f - 2, f - 1, f]) {
      if (start < 0 || Math.floor(start / 9) !== Math.floor(f / 9) || start % 9 > 6) continue
      const use = [start, start + 1, start + 2]
        .filter((x) => x !== f)
        .map((x) => hand.find((y) => faceOf(y) === x))
      if (use.every((x) => x != null)) list.push({ k: 'chow', use })
    }
  return list
}
function takeClaim(w, c) {
  const { t, w: from } = g.late
  remove(g.river[from], t)
  if (c.k === 'win') return winHand(w, [...g.h[w], t], false, from)
  for (const x of c.use) remove(g.h[w], x)
  g.open[w].push({ k: c.k, t: sort([...c.use, t]) })
  g.log = `${w ? players4[w] + ' takes' : 'You take'} the ${faceName(faceOf(t))} for a ${c.k}.`
  g.offer = null
  g.late = null
  g.fresh = null
  if (c.k === 'kong') return drawTile2(w)
  g.turn = w
  g.phase = 'play'
  g.auto = w ? 900 : 0
}
function rivalClaim(w) {
  const list = claims(w),
    now = away(w)
  const win = list.find((c) => c.k === 'win')
  if (win) return win
  // Claim only when it brings the hand closer. Early on, a chow is not worth showing.
  const good = list.filter((c) => {
    const rest = g.h[w].filter((x) => !c.use.includes(x)),
      next = distance(tallyOf(rest), g.open[w].length + 1)
    return next < now && (c.k !== 'chow' || now < 3 || g.open[w].length)
  })
  return good[0]
}
function throwTile(w, t) {
  remove(g.h[w], t)
  sort(g.h[w])
  g.river[w].push(t)
  g.late = { t, w }
  g.fresh = null
  g.log = `${w ? players4[w] + ' throws' : 'You throw'} the ${faceName(faceOf(t))}.`
  // Winning comes first, then pungs and kongs, then chows. You are asked before the others act.
  const order = [1, 2, 3].map((n) => (w + n) % 4),
    rivals = order
      .filter((p) => p)
      .map((p) => ({ p, c: rivalClaim(p) }))
      .filter((x) => x.c),
    mine = w ? claims(0) : [],
    rivalWin = rivals.find((x) => x.c.k === 'win')
  g.queue = (rivalWin || rivals.find((x) => x.c.k !== 'chow') || rivals[0]) ?? null
  const worth = mine.filter(
    (c) => c.k === 'win' || (!rivalWin && (c.k !== 'chow' || !g.queue || g.queue.c.k === 'chow')),
  )
  if (worth.length) {
    g.offer = worth
    g.phase = 'claim'
    g.auto = 0
  } else settleClaims()
}
function settleClaims() {
  g.offer = null
  g.phase = 'wait'
  g.auto = 620
}
// Throw the tile that keeps the hand closest to done, with the most tiles that would help it.
function throwChoice(w) {
  const seen = tallyOf([...g.h[w], ...g.river.flat(), ...g.open.flat().flatMap((m) => m.t)]),
    options = [...new Map(g.h[w].map((t) => [faceOf(t), t])).values()].map((t) => {
      const rest = g.h[w].filter((x) => x !== t)
      return { t, rest, d: away(w, rest) }
    }),
    near = Math.min(...options.map((o) => o.d)),
    done = g.open[w].length
  for (const o of options) {
    if (o.d > near) continue
    const n = tallyOf(o.rest),
      f = faceOf(o.t)
    o.help = 0
    for (let k = 0; k < 34; k++) {
      if (seen[k] > 3) continue
      // A tile helps only next to one you hold.
      if (
        !n[k] &&
        (k > 26 ||
          ![-2, -1, 1, 2].some((d) => Math.floor((k + d) / 9) === Math.floor(k / 9) && n[k + d]))
      )
        continue
      n[k]++
      if (distance(n, done) < near) o.help += 4 - seen[k]
      n[k]--
    }
    o.edge = f > 26 ? 5 : Math.abs((f % 9) - 4)
  }
  return best(
    options.filter((o) => o.d === near),
    (o) => o.help * 10 + o.edge,
  )
}
function mahjong(mode, x) {
  if (mode === 'init') {
    g.score = [0, 0, 0, 0]
    dealMahjong(0)
  } else if (mode === 'step') {
    g.auto = 0
    if (g.phase === 'wait') {
      const q = g.queue
      g.queue = null
      if (q) takeClaim(q.p, q.c)
      else drawTile2((g.late.w + 1) % 4)
      return
    }
    const w = g.turn
    if (away(w) < 0) winHand(w, g.h[w], true)
    else throwTile(w, throwChoice(w).t)
  } else if (mode === 'play') {
    g.msg = ''
    if (x === -1) {
      delete g.winner
      dealMahjong((g.first + 1) % 4)
      g.log = `New hand. ${g.first ? players4[g.first] + ' starts.' : 'You start.'}`
    } else if (x === -2) winHand(0, g.h[0], true)
    else if (x === -3) settleClaims()
    else if (x <= -10) takeClaim(0, g.offer[-10 - x])
    else if (x <= -5) {
      const set = ownKongs()[-5 - x]
      if (set) {
        for (const t of set) remove(g.h[0], t)
        g.open[0].push({ k: 'kong', t: set })
        g.log = 'You lay down a kong and draw another tile.'
        drawTile2(0)
      }
    } else if (g.phase === 'play' && !g.turn) throwTile(0, x)
  } else return mahjongView()
}
function ownKongs() {
  const n = tallyOf(g.h[0])
  return g.wall.length
    ? arr(34)
        .filter((f) => n[f] === 4)
        .map((f) => arr(4).map((k) => f * 4 + k))
    : []
}
const claimName = { win: 'Win with it', kong: 'Kong', pung: 'Pung', chow: 'Chow' }
function mahjongView() {
  const over = g.phase === 'next' || g.end,
    show = (t, look = '', tap = '') => mj(faceOf(t), tap, look, ', copy ' + ((t & 3) + 1)),
    sets3 = (w) =>
      g.open[w]
        .map((m) => `<span class="meld">${m.t.map((t) => show(t, 'tiny')).join('')}</span>`)
        .join('')
  const seat = (w) =>
    `<div class="mjseat ${g.turn === w && !over ? 'busy' : ''}"><div class="cap">${players4[w]} · ${g.score[w]}</div><div class="rack">${over && g.winner === w ? g.h[w].map((t) => show(t, 'tiny')).join('') : `<span class="held13">${g.h[w].length} tiles</span>`}${sets3(w)}</div></div>`
  const river = (w) =>
    `<div class="mjriver"><small>${players4[w]}</small><div>${g.river[w].map((t) => show(t, 'tiny' + (g.late?.t === t ? ' latest' : ''))).join('')}</div></div>`
  const mine = g.phase === 'play' && !g.turn && !g.end,
    won = mine && away(0) < 0,
    hand = sort([...g.h[0]].filter((t) => t !== g.fresh))
  if (g.fresh != null) hand.push(g.fresh)
  const label = (c) =>
    claimName[c.k] +
    (c.k === 'chow'
      ? ' ' +
        sort([...c.use, g.late.t])
          .map((t) => (faceOf(t) % 9) + 1)
          .join('-')
      : '')
  return [
    `<div class="mjseats">${seat(1)}${seat(2)}${seat(3)}</div>` +
      `<div class="mjrivers">${[0, 1, 2, 3].map(river).join('')}</div>` +
      `<div class="cap">You · ${g.score[0]} points · ${g.wall.length} tiles to draw</div>` +
      (g.open[0].length ? `<div class="rack">${sets3(0)}</div>` : '') +
      `<div class="mjhand">${hand.map((t) => show(t, t === g.fresh ? 'fresh14' : '', mine ? `act(${t})` : '')).join('')}</div>`,
    over
      ? 'Hand over'
      : g.offer
        ? 'Do you want it?'
        : mine
          ? won
            ? 'You can win'
            : 'Throw one tile'
          : players4[g.turn] + ' is playing',
    (g.log ? g.log + ' ' : '') +
      (g.offer
        ? 'You may claim it, or pass.'
        : mine
          ? won
            ? 'Your hand is complete!'
            : 'Tap a tile to throw it away.'
          : ''),
    over
      ? action('Next hand', -1)
      : g.offer
        ? g.offer.map((c, i) => action(label(c), -10 - i)).join('') + action('Pass', -3, 'outline')
        : mine
          ? (won ? action('Win', -2) : '') +
            ownKongs()
              .map((set, i) => action('Kong ' + faceName(faceOf(set[0])), -5 - i, 'outline'))
              .join('')
          : '',
  ]
}
function mahjongHint() {
  if (g.auto || g.end) return null
  if (g.phase === 'next') return { text: 'Deal the next hand.', from: '-1' }
  const steps = (n) => (n ? `${n + 1} good tiles away` : 'one tile away')
  if (g.offer) {
    const now = away(0),
      after = (c) =>
        c.k === 'win'
          ? -1
          : distance(tallyOf(g.h[0].filter((t) => !c.use.includes(t))), g.open[0].length + 1),
      i = g.offer.indexOf(best(g.offer, (c) => -after(c))),
      c = g.offer[i]
    if (c.k === 'win') return { text: 'Take it. That finishes your hand.', from: String(-10 - i) }
    return after(c) < now
      ? {
          text: `Take the ${c.k}. It leaves you ${steps(after(c))} from finishing.`,
          from: String(-10 - i),
        }
      : { text: 'Pass. It would not bring you any closer, and it shows your hand.', from: '-3' }
  }
  if (away(0) < 0) return { text: 'Four sets and a pair. Press Win.', from: '-2' }
  const o = throwChoice(0),
    f = faceOf(o.t)
  return {
    text: `Throw the ${faceName(f)}. ${o.d ? `You are ${steps(o.d)} from finishing, and ${o.help} tiles would help.` : `Then you are one tile away, with ${o.help} left that finish it.`}`,
    from: String(o.t),
  }
}
