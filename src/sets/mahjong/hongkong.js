// Hong Kong: thirteen tiles, flowers, at least three faan to win.
const pays = [1, 2, 4, 8, 16, 24, 32, 48, 64, 96, 128]
styles[1103] = {
  shapes: ['orphans'],
  need: 4,
  flowers: true,
  least: 3,
  unit: 'faan',
  start: 0,
  repeat: true,
  worth(h) {
    return bestReading(h, this, (v, t) => {
      if (v.shape === 'orphans') return [[10, 'thirteen orphans']]
      const list = [],
        add = (n, why) => list.push([n, why])
      if (t.winds.length === 4) add(10, 'great winds')
      else if (t.winds.length === 3 && v.pair > 26 && v.pair < 31) add(6, 'small winds')
      if (t.dragons.length === 3) add(8, 'great dragons')
      else if (t.dragons.length === 2 && v.pair > 30) add(5, 'small dragons')
      else for (const f of t.dragons) add(1, dragonWord(f) + 's')
      if (t.winds.length < 4) {
        if (t.winds.includes(27 + h.seat)) add(1, 'your own wind')
        if (t.winds.includes(27 + h.round)) add(1, 'wind of the round')
      }
      if (nineGates(h)) add(10, 'nine gates')
      else if (t.flush) add(7, 'one suit only')
      else if (t.half) add(3, 'one suit with honors')
      if (!t.suits) add(10, 'honors only')
      if (!t.chows.length) {
        if (t.kongs.length === 4) add(10, 'four kongs')
        else if (t.hidden === 4) add(8, 'four hidden pungs')
        else add(3, 'all pungs')
        if (t.allOuter && t.suits)
          add(t.honors ? 1 : 7, 'only ones, nines' + (t.honors ? ' and honors' : ''))
      } else if (t.chows.length === 4) add(1, 'all chows')
      if (h.drawn) add(1, 'drew it yourself')
      if (t.closed) add(1, 'nothing claimed')
      if (h.over) add(1, 'after a kong')
      if (h.rob) add(1, 'robbed a kong')
      if (h.end) add(1, 'last tile')
      return list
    })
  },
  extra(h) {
    const own = h.flowers.filter((f) => (f - 34) % 4 === h.seat).length,
      list = []
    if (!h.flowers.length) list.push([1, 'no flowers'])
    if (own) list.push([own, 'your own flower'])
    for (const first of [34, 38])
      if (arr(4).every((k) => h.flowers.includes(first + k)))
        list.push([2, 'all four ' + (first > 34 ? 'seasons' : 'flowers')])
    return list
  },
  settle(w, n, drawn, from) {
    const value = pays[Math.min(10, n)]
    return arr(4).map((p) => (p === w ? 0 : -value * (drawn || p === from ? 2 : 1)))
  },
  goals: (c) => [
    plainGoal(0.5 + (c.closed ? 1 : 0)),
    ...[0, 1, 2].flatMap((s) => [
      maskGoal(`${suitNames[s]} with winds and dragons`, 3, (f) => honor(f) || familyOf(f) === s),
      maskGoal(`only ${suitNames[s]}`, 7, (f) => f < 27 && familyOf(f) === s),
    ]),
    maskGoal('all pungs', 3, () => true, false),
    orphanGoal(10),
  ],
}
