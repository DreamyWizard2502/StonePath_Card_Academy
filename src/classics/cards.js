const suits = '♣♦♥♠',
  ranks = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A'],
  seat = ['South', 'West', 'North', 'East'],
  suit = (x) => Math.floor(x / 13),
  rank = (x) => x % 13,
  face = (x) => ranks[rank(x)] + suits[suit(x)],
  order = (a, b) => b - a
function deck(short = false) {
  let a = Array.from({ length: 52 }, (_, i) => i).filter((x) => !short || rank(x) >= 5)
  for (let i = a.length - 1; i; i--) {
    let j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}
function options(h, t) {
  let f = t.length ? h.filter((x) => suit(x) === suit(t[0].x)) : []
  return f.length ? f : h
}
function winner(t, tr) {
  let val = (x) => rank(x) + (suit(x) === tr ? 40 : suit(x) === suit(t[0].x) ? 20 : 0)
  return t.reduce((a, b) => (val(a.x) > val(b.x) ? a : b)).i
}
function suggest(g) {
  let a = options(g.h[g.turn], g.t)
      .slice()
      .sort((a, b) => rank(a) - rank(b)),
    i = g.turn
  if (!g.t.length) return a.find((x) => rank(x) === 12) ?? a[0]
  if (g.h.length === 4 && winner(g.t, g.tr) % 2 === i % 2) return a[0]
  return a.find((x) => winner([...g.t, { i, x }], g.tr) === i) ?? a[0]
}
function deal(k, old) {
  let d = deck(),
    h = [[], [], [], []],
    bridge = k === 0,
    number = (old?.number || 0) + 1,
    dealer = bridge ? (number - 1) % 4 : (number + 2) % 4
  d.forEach((x, j) => h[(dealer + 1 + j) % 4].push(x))
  h.forEach((a) => a.sort(order))
  return {
    k,
    h,
    dealer,
    number,
    turn: bridge ? dealer : (dealer + 1) % 4,
    shown: d[51],
    tr: bridge ? 4 : suit(d[51]),
    t: [],
    count: [0, 0],
    score: old?.score || [0, 0],
    phase: bridge ? 'bid' : 'play',
    calls: [],
    high: -1,
    mult: 1,
    pass: 0,
    side: -1,
    log: [],
  }
}
const bidName = (b) => (typeof b === 'number' ? 1 + Math.floor(b / 5) + (suits[b % 5] || 'NT') : b)
function calls(g) {
  let a = ['Pass']
  if (g.high >= 0 && g.turn % 2 !== g.side && g.mult === 1) a.push('Double')
  if (g.turn % 2 === g.side && g.mult === 2) a.push('Redouble')
  for (let i = g.high + 1; i < 35; i++) a.push(i)
  return a
}
function hcp(h) {
  return h.reduce((a, x) => a + Math.max(0, rank(x) - 8), 0)
}
function bidAI(g) {
  let h = g.h[g.turn],
    p = hcp(h),
    lens = [0, 1, 2, 3].map((j) => h.filter((x) => suit(x) === j).length),
    s = lens.lastIndexOf(Math.max(...lens)),
    own = g.calls.filter((c) => c.i === g.turn && typeof c.b === 'number')
  if (own.length) return 'Pass'
  let partner = g.side === g.turn % 2
  if (partner) {
    let strain = g.high % 5
    if (strain === 4 && g.high === 4 && p >= 10) return 14
    if (strain < 4 && lens[strain] >= 3 && p >= 6 && g.high < 10) return g.high + 5
    return 'Pass'
  }
  if (p < 12) return 'Pass'
  if (g.high < 4 && p >= 15 && p <= 17 && Math.min(...lens) >= 2 && Math.max(...lens) <= 5) return 4
  if (lens[s] < 5) s = lens[1] > lens[0] ? 1 : 0
  let b = s
  while (b <= g.high) b += 5
  return b < 5 || (b < 10 && p >= 14 && lens[s] >= 5) ? b : 'Pass'
}
function auction(g, b) {
  let i = g.turn
  g.calls.push({ i, b })
  g.turn = (i + 1) % 4
  if (b === 'Pass') g.pass++
  else {
    g.pass = 0
    if (typeof b === 'number') {
      g.high = b
      g.side = i % 2
      g.mult = 1
    } else g.mult *= 2
  }
  if (g.high === -1 && g.pass === 4) {
    g.phase = 'over'
    g.result = 'All four players passed. No score.'
  }
  if (g.high >= 0 && g.pass === 3) {
    g.tr = g.high % 5
    g.decl = g.calls.find(
      (c) => c.i % 2 === g.side && typeof c.b === 'number' && c.b % 5 === g.tr,
    ).i
    g.dummy = (g.decl + 2) % 4
    g.turn = (g.decl + 1) % 4
    g.phase = 'play'
    g.need = 7 + Math.floor(g.high / 5)
  }
}
function bridgeScore(g) {
  let delta = g.count[g.side] - g.need,
    m = g.mult,
    l = g.need - 6,
    unit = g.tr < 2 ? 20 : 30
  if (delta < 0)
    return m === 1
      ? delta * 50
      : (-(100 + Math.min(2, -delta - 1) * 200 + Math.max(0, -delta - 3) * 300) * m) / 2
  let base = (l * unit + (g.tr === 4 ? 10 : 0)) * m
  return (
    base +
    (base >= 100 ? 300 : 50) +
    (l === 7 ? 1000 : l === 6 ? 500 : 0) +
    (m === 1 ? 0 : m === 2 ? 50 : 100) +
    delta * (m === 1 ? unit : 50 * m)
  )
}
function lay(g, x) {
  let i = g.turn
  g.h[i].splice(g.h[i].indexOf(x), 1)
  g.t.push({ i, x })
  if (g.t.length < g.h.length) {
    g.turn = (i + 1) % g.h.length
    return
  }
  let w = winner(g.t, g.tr)
  g.w = w
  g.count[w % 2]++
  g.phase = 'trick'
  g.log.push(
    g.t.map((a) => face(a.x)).join('  ') + ' → ' + (g.k === 2 ? ['You', 'Rival'][w] : seat[w]),
  )
  if (g.k === 2) {
    let lead = g.t[0].i
    gain(g, lead, 1)
    if (w !== lead) gain(g, w, 1)
    if (!g.h[0].length) {
      gain(g, w, 1)
      if (g.count[w] === 12) g.pts[w] += 40
      else if (g.count[0] !== 6) g.pts[+(g.count[1] > 6)] += 10
    }
  }
}
function collect(g) {
  if (g.h[0].length) {
    g.turn = g.w
    g.t = []
    g.phase = 'play'
    return
  }
  g.phase = 'over'
  let who = +(g.count[1] > g.count[0])
  if (g.k === 0) {
    let n = bridgeScore(g),
      i = n > 0 ? g.side : 1 - g.side
    g.score[i] += Math.abs(n)
    g.result =
      seat[g.decl] +
      ' needed ' +
      g.need +
      ' tricks and took ' +
      g.count[g.side] +
      '. ' +
      (i ? 'East–West' : 'North–South') +
      ' score ' +
      Math.abs(n) +
      '.'
  }
  if (g.k === 1) {
    let n = g.count[who] - 6
    g.score[who] += n
    g.finished = g.score[who] >= 5
    g.result =
      (who ? 'East–West' : 'North–South') +
      ' took ' +
      g.count[who] +
      ' tricks and scored ' +
      n +
      '. ' +
      (g.finished
        ? who
          ? 'East–West win the game.'
          : 'Your team wins the game.'
        : 'First team to 5 wins.')
  }
  if (g.k === 2) {
    g.score = g.score.map((n, i) => n + g.pts[i])
    let diff = g.score[0] - g.score[1]
    g.finished = g.number === 8 || (g.number === 6 && !!diff)
    g.result =
      'Deal score • You ' +
      g.pts[0] +
      ' · Rival ' +
      g.pts[1] +
      '. ' +
      (g.finished
        ? diff > 0
          ? 'You win the match!'
          : diff < 0
            ? 'Your rival wins the match.'
            : 'Draw.'
        : g.number === 6
          ? 'Tied! Two extra deals.'
          : 'Scores carry into the next deal.')
  }
}
function declarations(h) {
  let pt = 0,
    runs = [],
    sets = []
  for (let j = 0; j < 4; j++) {
    let a = h
      .filter((x) => suit(x) === j)
      .map(rank)
      .sort((a, b) => a - b)
    pt = Math.max(
      pt,
      a.length * 100 + a.reduce((n, x) => n + (x === 12 ? 11 : Math.min(10, x + 2)), 0),
    )
    for (let k = 0; k < a.length; k++) {
      let start = k
      while (a[k + 1] === a[k] + 1) k++
      let n = k - start + 1
      if (n >= 3) runs.push(n * 100 + a[k])
    }
  }
  for (let j = 8; j < 13; j++) {
    let n = h.filter((x) => rank(x) === j).length
    if (n >= 3) sets.push(n * 100 + j)
  }
  return [
    [pt, Math.floor(pt / 100)],
    [Math.max(0, ...runs), runs.reduce((n, x) => n + Math.floor(x / 100) + (x >= 500 ? 10 : 0), 0)],
    [Math.max(0, ...sets), sets.reduce((n, x) => n + (x >= 400 ? 14 : 3), 0)],
  ]
}
function discards(h, n) {
  let value = (x) =>
    rank(x) +
    h.filter((y) => suit(y) === suit(x)).length * 2 +
    h.filter((y) => suit(y) === suit(x) && Math.abs(y - x) === 1).length * 3 +
    (rank(x) >= 8 ? h.filter((y) => rank(x) === rank(y)).length * 3 : 0)
  return h
    .slice()
    .sort((x, y) => value(x) - value(y))
    .slice(0, n)
}
function swap(g, i, a) {
  g.h[i] = g.h[i]
    .filter((x) => !a.includes(x))
    .concat(g.stock.splice(0, a.length))
    .sort(order)
}
function piquet(old) {
  let d = deck(true),
    number = (old?.number || 0) + 1,
    h = [d.splice(0, 12).sort(order), d.splice(0, 12).sort(order)],
    elder = (number - 1) % 2
  let g = {
    k: 2,
    number,
    h,
    elder,
    stock: d,
    phase: 'exchange',
    turn: elder,
    pts: h.map((a) => (a.some((x) => [9, 10, 11].includes(rank(x))) ? 0 : 10)),
    score: old?.score || [0, 0],
    t: [],
    count: [0, 0],
    tr: 4,
    sel: [],
    log: [],
  }
  if (elder) swap(g, 1, discards(h[1], 5))
  g.max = elder ? 3 : 5
  return g
}
function exchange(g) {
  swap(g, 0, g.sel)
  if (!g.elder) swap(g, 1, discards(g.h[1], g.stock.length))
  let a = g.h.map(declarations)
  g.notes = []
  g.pts.forEach((p, i) => {
    if (p) g.notes.push((i ? 'Rival' : 'You') + ' • Carte blanche +10')
  })
  for (let j = 0; j < 3; j++) {
    let [x, y] = a.map((h) => h[j][0]),
      i = +(x < y),
      n = x === y ? 0 : a[i][j][1]
    let fmt = (z) =>
      !z
        ? '—'
        : j === 0
          ? Math.floor(z / 100) + ' (' + (z % 100) + ')'
          : Math.floor(z / 100) + ' × ' + ranks[z % 100]
    g.notes.push(
      ['Point', 'Run', 'Set'][j] +
        ' • ' +
        fmt(x) +
        ' vs ' +
        fmt(y) +
        ' • ' +
        (n ? (i ? 'Rival' : 'You') + ' +' + n : 'Tie'),
    )
    g.pts[i] += n
    if (!g.bonus && g.pts[i] >= 30 && !g.pts[1 - i]) {
      g.pts[i] += 60
      g.bonus = true
      g.notes.push('Repique +60')
    }
  }
  g.phase = 'declare'
}
function gain(g, i, n) {
  g.pts[i] += n
  if (!g.bonus && i === g.elder && g.pts[i] >= 30 && !g.pts[1 - i]) {
    g.bonus = true
    g.pts[i] += 30
    g.notes.push('Pique +30')
  }
}
