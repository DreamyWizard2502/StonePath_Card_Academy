// Rules for the stone games. See app/duel.js for what each function means.
const pebble = (n, place) =>
  `<span class="card pebble c${n % 5}" style="${place}" aria-label="Stone ${n}"></span>`

// --- Sowing games. Pits 0–5 are yours from left to right, 7–12 are the rival's, 6 and 13 stores.
// Each pit is a list of numbered stones, so every stone can be followed around the board.
const pits = (s, w) => (w ? [7, 8, 9, 10, 11, 12] : [0, 1, 2, 3, 4, 5]),
  store = (w) => (w ? 13 : 6)
// Places for stones in a pit, in stone widths from its middle: the nearest first, in rows like
// balls in a box. More stones than places make a second layer on top.
function places(high) {
  const list = [],
    far = ([x, y]) => Math.hypot(x - 0.25, y - 0.43)
  for (let r = -9; r < 10; r++)
    for (let c = -3; c < 4; c++) {
      const x = c + (r & 1 ? 0.5 : 0),
        y = r * 0.87
      if ((x / 1.05) ** 2 + (y / high) ** 2 <= 1) list.push([x, y])
    }
  return list.sort((a, b) => far(a) - far(b))
}
const inPit = places(1.95),
  inStore = places(5)
function drawPits(s) {
  const pit = (i) => {
    const long = i % 7 === 6,
      list = long ? inStore : inPit,
      // Every pit turns the pattern its own way, and no stone lies exactly in line.
      left = i & 1 ? 1 : -1,
      up = i & 2 ? 1 : -1
    const stones = s.p[i].map((n, k) => {
      const [x, y] = list[k % list.length],
        layer = Math.floor(k / list.length),
        nudge = (t) => (((n * t + k * 5) % 9) - 4) * 0.022
      return pebble(
        n,
        `--x:${(x * left + nudge(7) + layer * 0.4 * (x > 0 ? -1 : 1)).toFixed(2)};--y:${(y * up + nudge(4) - layer * 0.3).toFixed(2)}`,
      )
    })
    return cell(
      i,
      `<span class="heap">${stones.join('')}</span><small>${s.p[i].length}</small>` +
        (long ? `<em>${i === 6 ? 'You' : 'Rival'}</em>` : ''),
      long ? 'store s' + i : 'pit' + (i > 6 ? ' far' : ''),
    )
  }
  return (
    '<div class="duelboard mancala quietland">' +
    pit(13) +
    [12, 11, 10, 9, 8, 7].map(pit).join('') +
    pit(6) +
    arr(6).map(pit).join('') +
    '</div>'
  )
}
// Lessons write the fourteen counts with commas, in the same order.
function readPits(text) {
  let n = 0
  return { t: 0, q: 0, p: text.split(',').map((k) => arr(+k).map(() => n++)) }
}
// --- The end. Whoever still has stones keeps them, but nobody tidies up for you: s.rest is on, and
// each move takes one pit to the store, or all of them at once.
const everything = 14,
  holds = (s, w) => pits(s, w).some((i) => s.p[i].length),
  leftovers = (s) => ({ ...s, rest: true, t: holds(s, s.t) ? s.t : 1 - s.t })
const collecting = (s) =>
  s.t
    ? [{ t: everything }]
    : [...pits(s, 0).filter((i) => s.p[i].length), everything].map((t) => ({ t }))
function collect(s, m) {
  const p = s.p.map((h) => [...h])
  for (const i of pits(s, s.t))
    if (m.t === i || m.t === everything) p[store(s.t)].push(...p[i].splice(0))
  return leftovers({ ...s, p })
}
function notice(s) {
  if (!s.rest) return null
  const both = holds(s, 0) && holds(s, 1)
  return s.t
    ? {
        title: 'Your rival collects',
        text: 'The sowing is over. Your rival keeps the stones left on their own side.',
      }
    : {
        title: 'Collect your stones',
        text:
          (both
            ? 'The sowing is over, and each side keeps its own stones.'
            : 'Your rival has run out of stones, so the sowing is over. Everything left on your side is yours.') +
          ' Tap each pit to put its stones in your store.',
        buttons: btn('Collect the rest', `act(${everything})`, 'primary'),
      }
}
const sowing = {
  cells: 14,
  at: Number,
  name: (i) => 'Pit ' + (i + 1),
  pace: 950,
  start: () => ({
    t: 0,
    q: 0,
    p: arr(14).map((i) => (i % 7 === 6 ? [] : arr(4).map((k) => (i - (i > 6)) * 4 + k))),
  }),
  draw: drawPits,
  read: readPits,
  title: () => 'Your turn',
  notice,
  way(s, m) {
    return s.rest ? { path: [] } : { from: m.t, path: this.route(s, m) }
  },
  // Looking ahead stops where the sowing stops, and only real pits are worth a hint.
  root: true,
}
const settled = (s) => {
  const all = (w) =>
      s.p[store(w)].length + (s.rest ? sum(pits(s, w).map((i) => s.p[i].length)) : 0),
    mine = all(0),
    theirs = all(1)
  return {
    win: mine === theirs ? -1 : +(theirs > mine),
    why: `You have ${mine} and your rival has ${theirs}.`,
  }
}
duels[500] = {
  ...sowing,
  goal: 'Tap one of your pits, the bottom row. End in your store on the right to go again.',
  moves: (s) =>
    s.rest ? collecting(s) : pits(s, s.t).flatMap((t) => (s.p[t].length ? [{ t }] : [])),
  fast: {
    moves: (s) => pits(s, s.t).flatMap((t) => (s.p[t].length ? [{ t }] : [])),
    over: (s) => (s.rest ? settled(s) : duels[500].over(s)),
  },
  // Where each stone goes.
  route(s, m) {
    let at = m.t
    return s.p[m.t].map(() => {
      at = (at + 1) % 14
      if (at === store(1 - s.t)) at = (at + 1) % 14
      return at
    })
  },
  play(s, m) {
    if (s.rest) return collect(s, m)
    const p = [...s.p],
      w = s.t,
      hold = p[m.t],
      path = this.route(s, m),
      at = last(path)
    p[m.t] = []
    hold.forEach((stone, k) => (p[path[k]] = [...p[path[k]], stone]))
    if (pits(s, w).includes(at) && p[at].length === 1 && p[12 - at].length) {
      p[store(w)] = [...p[store(w)], ...p[at], ...p[12 - at]]
      p[at] = []
      p[12 - at] = []
    }
    const next = { ...s, p, t: at === store(w) ? w : 1 - w }
    // One side is empty: the rest belongs to whoever still has stones.
    return holds(next, 0) && holds(next, 1) ? next : leftovers(next)
  },
  over: (s) => (s.p.every((h, i) => i % 7 === 6 || !h.length) ? settled(s) : null),
  score: (s, w) => s.p[store(w)].length - s.p[store(1 - w)].length,
  level: { ms: 90, depth: 3, slip: 0.12 },
  sight: 9,
  say(s, m) {
    if (s.rest) return 'These stones are yours. Tap a pit to put them in your store.'
    const next = this.play(s, m),
      gain = next.p[6].length - s.p[6].length,
      go = `Sow the pit with ${s.p[m.t].length}. `
    if (next.t === 0 && !this.over(next))
      return go + 'The last stone lands in your store, so you go again.'
    if (gain > 1) return go + `It takes stones from across the board, ${gain} in all.`
    return (
      go +
      (gain ? 'It adds to your store and keeps you safe.' : 'It sets up a better move next turn.')
    )
  },
}
const owareRing = [0, 1, 2, 3, 4, 5, 7, 8, 9, 10, 11, 12]
duels[501] = {
  ...sowing,
  goal: 'Tap one of your pits, the bottom row. Bring an enemy pit to 2 or 3 with your last seed.',
  route(s, m) {
    const ring = owareRing,
      from = ring.indexOf(m.t)
    let at = from
    return s.p[m.t].map(() => {
      do at = (at + 1) % 12
      while (at === from)
      return ring[at]
    })
  },
  play(s, m) {
    if (s.rest) return collect(s, m)
    const ring = owareRing,
      p = s.p.map((h) => [...h]),
      path = this.route(s, m)
    p[m.t].splice(0).forEach((seed, k) => p[path[k]].push(seed))
    let at = ring.indexOf(last(path))
    const enemy = pits(s, 1 - s.t),
      taken = []
    while (enemy.includes(ring[at]) && [2, 3].includes(p[ring[at]].length)) {
      taken.push(ring[at])
      at = (at + 11) % 12
    }
    const all = enemy.every((i) => !p[i].length || taken.includes(i))
    if (taken.length && !all) for (const i of taken) p[store(s.t)].push(...p[i].splice(0))
    const q = taken.length && !all ? 0 : s.q + 1,
      next = { ...s, p, q, t: 1 - s.t }
    // Nobody can move, or nothing is happening: each side keeps its own seeds.
    return !this.moves(next).length || q >= 60 ? leftovers(next) : next
  },
  fast: {
    moves: (s) => duels[501].moves(s),
    over: (s) => (s.rest ? settled(s) : duels[501].over(s)),
  },
  moves(s) {
    if (s.rest) return collecting(s)
    const mine = pits(s, s.t),
      list = mine.filter((i) => s.p[i].length)
    if (pits(s, 1 - s.t).some((i) => s.p[i].length)) return list.map((t) => ({ t }))
    // The rival is empty, so only moves that reach them are allowed.
    return list.filter((i) => s.p[i].length > 5 - mine.indexOf(i)).map((t) => ({ t }))
  },
  over: (s) =>
    (!s.rest && s.p[6].length > 24) ||
    (!s.rest && s.p[13].length > 24) ||
    s.p.every((h, i) => i % 7 === 6 || !h.length)
      ? settled(s)
      : null,
  score: (s, w) => s.p[store(w)].length - s.p[store(1 - w)].length,
  level: { ms: 90, depth: 3, slip: 0.12 },
  sight: 8,
  why: () => 'If your rival has no seeds, you must play a pit that reaches them.',
  say(s, m) {
    if (s.rest) return 'These seeds are yours. Tap a pit to put them in your store.'
    const gain = this.play(s, m).p[6].length - s.p[6].length,
      go = `Sow the pit with ${s.p[m.t].length}. `
    return go + (gain ? `The last seed takes ${gain}.` : 'It gives away less than your other pits.')
  },
}

// --- Nim. A move is row * 10 + how many stones stay.
const nimSum = (p) => p.reduce((a, b) => a ^ b, 0)
duels[502] = {
  cells: 30,
  at: Number,
  goal: 'Take any number of stones from one row. Tap a stone to take it and everything to its right. The last stone wins.',
  name: (i) => 'Leave ' + (i % 10) + ' in row ' + (Math.floor(i / 10) + 1),
  start: () => ({ t: 0, p: [3, 4, 5] }),
  read: (text) => ({ t: 0, p: text.split(',').map(Number) }),
  moves: (s) => s.p.flatMap((n, r) => arr(n).map((k) => ({ t: r * 10 + k }))),
  play: (s, m) => ({
    ...s,
    t: 1 - s.t,
    p: s.p.map((n, r) => (r === Math.floor(m.t / 10) ? m.t % 10 : n)),
  }),
  over: (s) =>
    s.p.some((n) => n)
      ? null
      : { win: 1 - s.t, why: (s.t ? 'You' : 'Your rival') + ' took the last stone.' },
  score: (s, w) => (nimSum(s.p) ? 1 : -1) * (s.t === w ? 1 : -1),
  level: { ms: 60, depth: 2, slip: 0.3 },
  draw: (s) =>
    '<div class="duelboard nim quietland">' +
    s.p
      .map(
        (n, r) =>
          '<div class="nimrow">' +
          arr(n)
            .map((k) =>
              cell(
                r * 10 + k,
                `<span class="card man checker ${r % 2 ? 'theirs' : 'mine'}" aria-label="Row ${r + 1} stone ${k + 1}"></span>`,
              ),
            )
            .join('') +
          '</div>',
      )
      .join('') +
    '</div>',
  say(s, m) {
    const r = Math.floor(m.t / 10),
      take = s.p[r] - (m.t % 10),
      next = this.play(s, m).p,
      go = `Take ${take} from row ${r + 1}. `
    if (!next.some((n) => n)) return go + 'That is the last stone.'
    if (nimSum(next)) return go + 'No move is safe here, so keep it long and hope for a slip.'
    const rows = next.filter((n) => n)
    return (
      go +
      (rows.length === 2
        ? 'Two equal rows remain. Copy whatever your rival does.'
        : 'It leaves a balanced table, and every reply unbalances it.')
    )
  },
}

// --- Gomoku on an 11 by 11 grid. 1 is you, 2 is the rival.
const side = 11,
  lines5 = arr(side * side).flatMap((i) =>
    [
      [1, 0],
      [0, 1],
      [1, 1],
      [-1, 1],
    ].flatMap(([a, b]) => {
      const x = (i % side) + a * 4,
        y = Math.floor(i / side) + b * 4
      return x >= 0 && x < side && y < side ? [arr(5).map((n) => i + n * (a + b * side))] : []
    }),
  ),
  through = arr(side * side).map((i) => lines5.filter((f) => f.includes(i))),
  count = (b, line, v) => line.reduce((n, i) => n + (b[i] === v), 0)
const lineWorth = [0, 1, 12, 90, 700, 1e5]
// How much a stone here would build for its owner and spoil for the other side.
function placeWorth(b, i, me) {
  let n = 0
  for (const line of through[i]) {
    const a = count(b, line, me),
      o = count(b, line, 3 - me)
    if (!o) n += lineWorth[a + 1]
    if (!a) n += lineWorth[o + 1] * 0.8
  }
  return n
}
duels[503] = {
  cells: side * side,
  at: Number,
  goal: 'Place a stone on any free crossing. Five in a row wins. Block your rival when they have three.',
  name: (i) => `Column ${(i % side) + 1}, row ${Math.floor(i / side) + 1}`,
  start: () => ({ t: 0, l: -1, b: Array(side * side).fill(0) }),
  // "x24x25o36" puts your stones on 24 and 25 and a rival stone on 36.
  read(text) {
    const s = this.start()
    for (const [, who, i] of text.matchAll(/([xo])(\d+)/g)) s.b[i] = who === 'x' ? 1 : 2
    return s
  },
  moves: (s) => s.b.flatMap((v, t) => (v ? [] : [{ t }])),
  play: (s, m) => ({ t: 1 - s.t, l: m.t, b: s.b.with(m.t, s.t + 1) }),
  over(s) {
    if (s.l >= 0 && through[s.l].some((line) => count(s.b, line, s.b[s.l]) === 5))
      return { win: s.b[s.l] - 1, why: s.t ? 'You lined up five.' : 'Your rival lined up five.' }
    return s.b.includes(0) ? null : { win: -1, why: 'The board is full.' }
  },
  score(s, w) {
    let n = 0
    for (const line of lines5) {
      const a = count(s.b, line, w + 1),
        o = count(s.b, line, 2 - w)
      if (!o) n += lineWorth[a] * (s.t === w ? 1.4 : 1)
      else if (!a) n -= lineWorth[o] * (s.t === w ? 1 : 1.4)
    }
    return n
  },
  fast: {
    // Only the most useful crossings are worth reading ahead.
    moves(s) {
      const near = s.b.flatMap((v, t) => {
        if (v) return []
        const w = placeWorth(s.b, t, s.t + 1)
        return w > 14 || t === 60 ? [{ t, w }] : []
      })
      return (near.length ? near : [{ t: s.b.indexOf(0), w: 0 }])
        .sort((x, y) => y.w - x.w)
        .slice(0, 9)
    },
  },
  root: true,
  level: { ms: 160, depth: 2, slack: 6, slip: 0.08 },
  sight: 4,
  draw: (s) =>
    `<div class="duelboard grid11 lines">${s.b
      .map((v, i) =>
        cell(
          i,
          v
            ? man(
                i,
                (v === 1 ? 'Your stone ' : 'Rival stone ') + (i + 1),
                v === 1 ? 'mine' : 'theirs',
              )
            : '',
        ),
      )
      .join('')}</div>`,
  why: () => 'That crossing is taken.',
  say(s, m) {
    const mine = Math.max(
        ...through[m.t].map((l) => (count(s.b, l, 2) ? 0 : count(s.b, l, 1) + 1)),
      ),
      block = Math.max(...through[m.t].map((l) => (count(s.b, l, 1) ? 0 : count(s.b, l, 2) + 1)))
    if (mine === 5) return 'Place it here. That makes five.'
    if (block >= 4)
      return `Block here, or your rival will have ${block === 5 ? 'five' : 'an open four'}.`
    if (mine >= 3) return `Build here. It makes ${mine} in a line with room to grow.`
    return 'Start near the middle, where lines can grow in every direction.'
  },
}

// --- Nine Men's Morris. Three rings of eight crossings, counted clockwise from the top left.
const ringSpot = [
    [0, 0],
    [1, 0],
    [2, 0],
    [2, 1],
    [2, 2],
    [1, 2],
    [0, 2],
    [0, 1],
  ],
  morrisNext = arr(24).map((i) => {
    const r = i >> 3,
      k = i & 7,
      list = [r * 8 + ((k + 1) & 7), r * 8 + ((k + 7) & 7)]
    if (k % 2) for (const q of [r - 1, r + 1]) if (q >= 0 && q < 3) list.push(q * 8 + k)
    return list
  }),
  mills = [
    ...arr(3).flatMap((r) => [0, 2, 4, 6].map((k) => [0, 1, 2].map((n) => r * 8 + ((k + n) & 7)))),
    ...[1, 3, 5, 7].map((k) => [k, k + 8, k + 16]),
  ],
  who = (v) => Math.floor(v / 100)
const inMill = (b, i) => mills.some((m) => m.includes(i) && m.every((j) => who(b[j]) === who(b[i])))
duels[504] = {
  cells: 24,
  at: Number,
  goal: 'Line up three along a drawn line to make a mill. Every new mill takes an enemy stone.',
  name: (i) => 'Crossing ' + (i + 1),
  start: () => ({ t: 0, q: 0, hand: [9, 9], b: Array(24).fill(0) }),
  read(text) {
    const s = { ...this.start(), hand: [0, 0] }
    for (const [, w, i] of text.matchAll(/([xo])(\d+)/g)) s.b[i] = (w === 'x' ? 100 : 200) + +i
    return s
  },
  title: (s) =>
    s.take ? 'Take a stone' : s.hand[0] ? `Place a stone · ${s.hand[0]} left` : 'Move a stone',
  moves(s) {
    const me = s.t + 1,
      at = (v) => s.b.flatMap((x, i) => (who(x) === v ? [i] : []))
    if (s.take) {
      const foes = at(3 - me),
        loose = foes.filter((i) => !inMill(s.b, i))
      return (loose.length ? loose : foes).map((t) => ({ t, piece: true, x: 1 }))
    }
    const free = at(0)
    if (s.hand[s.t]) return free.map((t) => ({ t }))
    const mine = at(me)
    return mine.flatMap((f) =>
      (mine.length === 3 ? free : morrisNext[f].filter((t) => !s.b[t])).map((t) => ({ f, t })),
    )
  },
  play(s, m) {
    const b = [...s.b]
    if (s.take) {
      b[m.t] = 0
      return { ...s, b, take: 0, q: 0, t: 1 - s.t }
    }
    const hand = [...s.hand]
    if (m.f == null) {
      b[m.t] = (s.t + 1) * 100 + hand[s.t]--
    } else {
      b[m.t] = b[m.f]
      b[m.f] = 0
    }
    const mill = inMill(b, m.t)
    return { ...s, b, hand, take: +mill, q: s.q + 1, t: mill ? s.t : 1 - s.t }
  },
  over(s) {
    const left = s.b.filter((v) => who(v) === s.t + 1).length + s.hand[s.t]
    if (left < 3)
      return {
        win: 1 - s.t,
        why: s.t ? 'Your rival is down to two stones.' : 'You are down to two stones.',
      }
    if (!s.take && !this.moves(s).length)
      return { win: 1 - s.t, why: s.t ? 'Your rival cannot move.' : 'You cannot move.' }
    return s.q >= 100 ? { win: -1, why: 'Fifty moves each without a mill.' } : null
  },
  score(s, w) {
    let n = 0
    const count3 = (v) => s.b.filter((x) => who(x) === v).length + s.hand[v - 1]
    n += 60 * (count3(w + 1) - count3(2 - w)) + (s.take ? (s.t === w ? 50 : -50) : 0)
    for (const m of mills) {
      const a = m.filter((i) => who(s.b[i]) === w + 1).length,
        o = m.filter((i) => who(s.b[i]) === 2 - w).length
      if (!o) n += [0, 1, 9, 14][a]
      if (!a) n -= [0, 1, 9, 14][o]
    }
    s.b.forEach((v, i) => {
      if (v) n += (who(v) === w + 1 ? 1 : -1) * morrisNext[i].filter((j) => !s.b[j]).length * 2
    })
    return n
  },
  level: { ms: 130, depth: 3, slack: 3, slip: 0.06 },
  sight: 5,
  draw: (s) =>
    '<div class="duelboard morris lines"><svg viewBox="0 0 7 7" aria-hidden="true"><path d="M.5.5h6v6h-6ZM1.5 1.5h4v4h-4ZM2.5 2.5h2v2h-2ZM3.5.5v2M3.5 4.5v2M.5 3.5h2M4.5 3.5h2"/></svg>' +
    s.b
      .map((v, i) => {
        const r = i >> 3,
          [x, y] = ringSpot[i & 7].map((n) => r + (3 - r) * n + 1)
        return `<div class="at" style="grid-area:${y}/${x}">${cell(
          i,
          v
            ? man(
                i,
                (who(v) === 1 ? 'Your stone ' : 'Rival stone ') + (v % 100),
                who(v) === 1 ? 'mine' : 'theirs',
              )
            : '',
        )}</div>`
      })
      .join('') +
    '</div>',
  why: (s, i) =>
    s.take
      ? 'Take one of the red stones that is not part of a mill.'
      : who(s.b[i]) === 2
        ? 'That is your rival’s stone.'
        : s.hand[0]
          ? 'Put a new stone on a free crossing.'
          : 'That stone is boxed in. Try another.',
  say(s, m) {
    if (s.take) return 'Take this one. It was about to help your rival make a mill.'
    const next = this.play(s, m)
    if (next.take) return (m.f == null ? 'Place it here' : 'Slide it here') + '. That makes a mill.'
    const b = s.b.with(m.t, 200)
    if (inMill(b, m.t)) return 'Block here, or your rival will make a mill.'
    return m.f == null
      ? 'Take a crossing where several lines meet.'
      : 'Move here to open a mill you can close next turn.'
  },
}
sets.stones.help = duelHelp
