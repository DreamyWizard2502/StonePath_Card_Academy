// Chinese Checkers. The star has 17 rows of holes, 121 in all, numbered from the top.
// Your marbles start at the bottom and go to the top.
const rows17 = [1, 2, 3, 4, 13, 12, 11, 10, 9, 10, 11, 12, 13, 4, 3, 2, 1],
  // x counts half steps, so neighbors in a row are 2 apart.
  holes = rows17.flatMap((n, y) => arr(n).map((k) => [12 - (n - 1) + k * 2, y])),
  holeAt = new Map(holes.map(([x, y], i) => [y * 100 + x, i])),
  ways6 = [
    [2, 0],
    [-2, 0],
    [1, 1],
    [-1, 1],
    [1, -1],
    [-1, -1],
  ],
  near6 = holes.map(([x, y]) => ways6.map(([a, b]) => holeAt.get((y + b) * 100 + x + a) ?? -1)),
  over6 = holes.map(([x, y]) =>
    ways6.map(([a, b]) => holeAt.get((y + 2 * b) * 100 + x + 2 * a) ?? -1),
  ),
  homes = [arr(10), arr(10).map((n) => 111 + n)],
  starSide = (v) => Math.floor(v / 100) - 1
// How far a hole is from the tip a side is heading for. Straying from the middle costs a little.
const toGo = [0, 1].map((w) => holes.map(([x, y]) => (w ? 16 - y : y) + Math.abs(x - 12) * 0.12))
function starMoves(s) {
  const list = []
  s.b.forEach((v, f) => {
    if (!v || starSide(v) !== s.t) return
    const seen = new Set([f])
    for (const t of near6[f]) if (t >= 0 && !s.b[t]) (seen.add(t), list.push({ f, t }))
    const go = (at) => {
      for (let k = 0; k < 6; k++) {
        const t = over6[at][k],
          mid = near6[at][k]
        if (t < 0 || s.b[t] || mid === f || !s.b[mid] || seen.has(t)) continue
        seen.add(t)
        list.push({ f, t, hop: 1 })
        go(t)
      }
    }
    go(f)
  })
  return list
}
const homeCount = (b, w) => homes[w].filter((i) => b[i] && starSide(b[i]) === w).length
duels[1202] = {
  cells: 121,
  at: Number,
  goal: 'Bring all ten marbles to the red point at the top. Step once, or hop over marbles as far as the hops carry you.',
  name: (i) => 'Hole ' + (i + 1),
  start: () => ({ t: 0, n: 0, b: holes.map((_, i) => (i > 110 ? i - 10 : i < 10 ? 200 + i : 0)) }),
  // "x60o61" puts one of your marbles on 60 and a rival marble on 61.
  read(text) {
    const s = { ...this.start(), b: Array(121).fill(0) }
    let n = 0
    for (const [, who, i] of text.matchAll(/([xo])(\d+)/g))
      s.b[i] = (who === 'x' ? 100 : 200) + (n++ % 100)
    return s
  },
  moves: starMoves,
  play: (s, m) => ({ t: 1 - s.t, n: s.n + 1, b: s.b.with(m.t, s.b[m.f]).with(m.f, 0) }),
  over(s) {
    const w = 1 - s.t
    if (homes[w].every((i) => s.b[i]) && homeCount(s.b, w) > 5)
      return {
        win: w,
        why: w ? 'Your rival filled your point first.' : 'You filled the far point.',
      }
    if (s.n < 240) return null
    const [a, b] = [homeCount(s.b, 0), homeCount(s.b, 1)]
    return {
      win: a === b ? -1 : +(b > a),
      why: `Time is up. You brought ${a} home and your rival ${b}.`,
    }
  },
  score(s, w) {
    let n = 0,
      worst = [0, 0]
    s.b.forEach((v, i) => {
      if (!v) return
      const o = starSide(v),
        d = toGo[o][i]
      n += (o === w ? -1 : 1) * d
      worst[o] = Math.max(worst[o], d)
    })
    // Do not leave anyone behind.
    return n + (worst[1 - w] - worst[w]) * 0.7
  },
  fast: {
    moves: (s) =>
      starMoves(s)
        .map((m) => ({ ...m, v: toGo[s.t][m.f] - toGo[s.t][m.t] + toGo[s.t][m.f] * 0.05 }))
        .sort((a, b) => b.v - a.v)
        .slice(0, 12),
  },
  root: true,
  level: { ms: 130, depth: 2, slack: 0.4, slip: 0.12 },
  sight: 3,
  pace: 700,
  draw: (s) =>
    '<div class="duelboard star"><svg viewBox="-1 -1 28 32" aria-hidden="true"><path class="edge6" d="M13 .1L17.6 7.6H25.9L21.8 15L25.9 22.4H17.6L13 29.9L8.4 22.4H.1L4.2 15L.1 7.6H8.4Z"/><path d="M13 .1L17.6 7.6H25.9L21.8 15L25.9 22.4H17.6L13 29.9L8.4 22.4H.1L4.2 15L.1 7.6H8.4Z"/><path class="far6" d="M13 .1L17.6 7.6H8.4Z"/></svg>' +
    s.b
      .map(
        (v, i) =>
          `<div class="spot6" style="left:${((holes[i][0] + 2) / 28) * 100}%;top:${((holes[i][1] * 1.74 + 2.08) / 32) * 100}%">${cell(
            i,
            v
              ? man(
                  i,
                  (starSide(v) ? 'Rival marble ' : 'Your marble ') + (v % 100),
                  'glass ' + (starSide(v) ? 't4' : 't0'),
                )
              : '',
            'hole',
          )}</div>`,
      )
      .join('') +
    '</div>',
  why: (s, i) =>
    s.b[i] && starSide(s.b[i])
      ? 'That is your rival’s marble.'
      : 'That marble is boxed in. Try another.',
  say(s, m) {
    const far = holes[m.f][1] - holes[m.t][1]
    if (m.hop && far > 2)
      return `Hop this one ${far} rows ahead. Long hops are how this game is won.`
    if (toGo[0][m.f] > 11)
      return 'Bring this one along. A marble left behind has nothing to hop over.'
    if (holes[m.t][1] < 4)
      return 'Move it into the point. Fill the tip first, so there is room for the rest.'
    return 'Move here. It builds a ladder that the others can hop along.'
  },
}
const starDiagram = (row, solved) => duelDiagram(row, solved)
