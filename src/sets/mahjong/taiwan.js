// Taiwan: sixteen tiles, five sets and a pair. Every win counts, and every tai adds to it.
const taiBase = 3
styles[1106] = {
  shapes: [],
  need: 5,
  flowers: true,
  least: 0,
  unit: 'tai',
  start: 0,
  repeat: true,
  leave: 16,
  worth(h) {
    return bestReading(h, this, (v, t) => {
      const list = [],
        add = (n, why) => list.push([n, why]),
        opened = h.open.filter((s) => !s.shut).length
      if (t.closed) add(1, 'nothing claimed')
      if (h.drawn) add(1, 'drew it yourself')
      if (h.drawn && t.closed) add(1, 'all on your own')
      if (h.over) add(1, 'after a kong')
      if (h.rob) add(1, 'robbed a kong')
      if (h.end) add(1, 'last tile')
      if (h.waits === 1 && !(opened === 5 && !h.drawn)) add(1, 'only one tile could finish it')
      if (opened === 5 && !h.drawn) add(2, 'everything claimed')
      if (t.winds.length === 4) add(16, 'great winds')
      else if (t.winds.length === 3 && v.pair > 26 && v.pair < 31) add(8, 'small winds')
      else {
        if (t.winds.includes(27 + h.seat)) add(1, 'your own wind')
        if (t.winds.includes(27 + h.round)) add(1, 'wind of the round')
      }
      if (t.dragons.length === 3) add(8, 'great dragons')
      else if (t.dragons.length === 2 && v.pair > 30) add(4, 'small dragons')
      else for (const f of t.dragons) add(1, dragonWord(f) + 's')
      if (t.chows.length === 5 && !t.honors && !h.flowers.length && !h.drawn && v.wait === 'two')
        add(2, 'all chows')
      if (!t.chows.length) add(4, 'all pungs')
      if (t.hidden > 2)
        add([2, 5, 8][t.hidden - 3], `${['three', 'four', 'five'][t.hidden - 3]} hidden pungs`)
      if (!t.suits) add(16, 'honors only')
      else if (t.flush) add(8, 'one suit only')
      else if (t.half) add(4, 'one suit with honors')
      return list
    })
  },
  extra(h) {
    const own = h.flowers.filter((f) => (f - 34) % 4 === h.seat).length,
      list = []
    if (own) list.push([own, 'your own flower'])
    for (const first of [34, 38])
      if (arr(4).every((k) => h.flowers.includes(first + k)))
        list.push([2, 'all four ' + (first > 34 ? 'seasons' : 'flowers')])
    return list
  },
  // Only the thrower pays. The dealer wins and loses one tai more, and two for every repeat.
  settle(w, n, drawn, from) {
    return arr(4).map((p) =>
      p === w || (!drawn && p !== from)
        ? 0
        : -(taiBase + n + (p === g.dealer || w === g.dealer ? 1 + 2 * g.repeats : 0)),
    )
  },
  goals: (c) => [
    plainGoal(c.closed ? 2 : 1),
    ...[0, 1, 2].flatMap((s) => [
      maskGoal(`${suitNames[s]} with winds and dragons`, 4, (f) => honor(f) || familyOf(f) === s),
      maskGoal(`only ${suitNames[s]}`, 8, (f) => f < 27 && familyOf(f) === s),
    ]),
    maskGoal('all pungs', 5, () => true, false),
  ],
}
