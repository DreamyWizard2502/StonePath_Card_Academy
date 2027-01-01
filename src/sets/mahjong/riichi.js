// Riichi: the Japanese game. No flowers, a bet on a hidden hand, bonus tiles, and at least one yaku.
const limits = [
  [13, 8000, 'yakuman'],
  [11, 6000, 'sanbaiman'],
  [8, 4000, 'baiman'],
  [6, 3000, 'haneman'],
  [5, 2000, 'mangan'],
]
const up = (n, to) => Math.ceil(n / to) * to,
  // The tile after the one shown is the bonus: nine goes back to one, north to east, red to white.
  doraOf = (f) =>
    f < 27
      ? familyOf(f) * 9 + ((f + 1) % 9)
      : f < 31
        ? 27 + ((f - 26) % 4)
        : f === 32
          ? 31
          : f === 31
            ? 33
            : 32
styles[1104] = {
  shapes: ['orphans', 'pairs'],
  need: 4,
  flowers: false,
  least: 1,
  unit: 'han',
  start: 25000,
  repeat: true,
  riichi: true,
  worth(h) {
    return bestReading(h, this, (v, t) => {
      const big = [],
        list = [],
        add = (n, why) => list.push([n, why]),
        shut = t.closed
      // The limit hands stand alone.
      if (v.shape === 'orphans') big.push('thirteen orphans')
      if (nineGates(h)) big.push('nine gates')
      if (t.hidden === 4) big.push('four hidden pungs')
      if (t.dragons.length === 3) big.push('great dragons')
      if (t.winds.length === 4) big.push('great winds')
      if (t.winds.length === 3 && v.pair > 26 && v.pair < 31) big.push('small winds')
      if (!t.suits) big.push('honors only')
      if (t.faces.every(terminal)) big.push('ones and nines only')
      if (t.faces.every((f) => [10, 11, 12, 14, 16, 32].includes(f))) big.push('all green')
      if (t.kongs.length === 4) big.push('four kongs')
      if (h.first && h.drawn)
        big.push(h.seat ? 'won with the first draw' : 'won with the dealt hand')
      if (big.length) {
        const parts = big.map((why) => [13, why])
        parts.fu = 30
        return parts
      }
      if (h.riichi) add(h.double ? 2 : 1, h.double ? 'riichi on the first turn' : 'riichi')
      if (h.quick) add(1, 'within one round')
      if (h.drawn && shut) add(1, 'drew it yourself')
      if (h.end) add(1, 'last tile')
      if (h.over) add(1, 'after a kong')
      if (h.rob) add(1, 'robbed a kong')
      if (t.faces.every((f) => !outer(f))) add(1, 'no ones, nines or honors')
      if (t.flush) add(shut ? 6 : 5, 'one suit only')
      else if (t.half) add(shut ? 3 : 2, 'one suit with honors')
      let fu = 25
      if (v.shape === 'pairs') {
        add(2, 'seven pairs')
        if (t.allOuter) add(2, 'only ones, nines and honors')
      } else {
        const value = (f) => f > 30 || f === 27 + h.seat || f === 27 + h.round,
          calm = shut && t.chows.length === 4 && !value(v.pair) && v.wait === 'two'
        if (calm) add(1, 'plain chows')
        for (const f of t.dragons) add(1, dragonWord(f) + 's')
        if (t.winds.includes(27 + h.seat)) add(1, 'your own wind')
        if (t.winds.includes(27 + h.round)) add(1, 'wind of the round')
        if (t.dragons.length === 2 && v.pair > 30) add(2, 'small dragons')
        const times = [...new Set(t.chows)].map((f) => t.chows.filter((x) => x === f).length)
        if (shut && t.chows.length === 4 && times.every((c) => c % 2 === 0))
          add(3, 'two times twin chows')
        else if (shut && times.some((c) => c > 1)) add(1, 'twin chows')
        const has = (f) => t.chows.includes(f)
        if (arr(7).some((r) => has(r) && has(r + 9) && has(r + 18)))
          add(shut ? 2 : 1, 'same chow in three suits')
        if ([0, 9, 18].some((s) => has(s) && has(s + 3) && has(s + 6)))
          add(shut ? 2 : 1, 'one to nine')
        if (arr(9).some((r) => [0, 9, 18].every((s) => t.alike.includes(r + s))))
          add(2, 'same pung in three suits')
        if (!t.chows.length) add(2, 'all pungs')
        if (t.hidden === 3) add(2, 'three hidden pungs')
        if (t.kongs.length === 3) add(2, 'three kongs')
        if (t.allOuter) add(2, 'only ones, nines and honors')
        else if (t.outside)
          add(
            t.honors ? (shut ? 2 : 1) : shut ? 3 : 2,
            t.honors ? 'an end or honor in every set' : 'an end in every set',
          )
        // Small points for how the hand was built.
        fu = 20
        if (shut && !h.drawn) fu += 10
        if (h.drawn && !calm) fu += 2
        for (const s of t.threes)
          fu += 2 * (s.shut ? 2 : 1) * (outer(s.f) ? 2 : 1) * (s.k === 'kong' ? 4 : 1)
        if (v.pair > 30) fu += 2
        if (v.pair === 27 + h.seat) fu += 2
        if (v.pair === 27 + h.round) fu += 2
        if (['edge', 'closed', 'single'].includes(v.wait)) fu += 2
        fu = up(fu, 10)
        if (!shut && fu < 30) fu = 30
      }
      list.fu = fu
      return list
    })
  },
  // Bonus tiles raise the price but do not allow a win by themselves.
  extra(h, found) {
    if (found.parts.some((p) => p[0] === 13)) return []
    const count = (signs2) => sum(signs2.map((f) => found.all[doraOf(f)])),
      n = count(h.signs),
      m = h.riichi ? count(h.under) : 0
    return [...(n ? [[n, 'bonus tiles']] : []), ...(m ? [[m, 'hidden bonus tiles']] : [])]
  },
  price(n, fu) {
    const big = limits.find((l) => n >= l[0])
    return big ? big[1] : Math.min(2000, fu * 2 ** (2 + n))
  },
  settle(w, n, drawn, from, found) {
    const big = found.parts.filter((p) => p[0] === 13).length,
      base = big ? 8000 * big : this.price(n, found.parts.fu),
      bet = 300 * g.repeats
    return arr(4).map((p) => {
      if (p === w || (!drawn && p !== from)) return 0
      if (!drawn) return -(up(base * (w === g.dealer ? 6 : 4), 100) + bet)
      return -(up(base * (w === g.dealer || p === g.dealer ? 2 : 1), 100) + bet / 3)
    })
  },
  name(n, found) {
    if (found.parts.some((p) => p[0] === 13)) return 'yakuman'
    const big = limits.find((l) => n >= l[0]),
      fu = found.parts.fu
    return big
      ? `${n} han, ${big[2]}`
      : `${n} han, ${fu} fu${fu * 2 ** (2 + n) >= 2000 ? ', mangan' : ''}`
  },
  goals: (c) => [
    plainGoal(c.closed ? 1 : 0),
    maskGoal('no ones, nines or honors', c.closed ? 2 : 1, (f) => !outer(f)),
    ...[0, 1, 2].map((s) =>
      maskGoal(
        `${suitNames[s]} with winds and dragons`,
        c.closed ? 3 : 2,
        (f) => honor(f) || familyOf(f) === s,
      ),
    ),
    maskGoal('all pungs', 2, () => true, false),
    ...[0, 9, 18].map((s) =>
      fixedGoal('one to nine in ' + suitNames[s / 9], c.closed ? 2 : 1, [s, s + 3, s + 6]),
    ),
    ...arr(7).map((r) =>
      fixedGoal(`${r + 1}-${r + 2}-${r + 3} in all three suits`, c.closed ? 2 : 1, [
        r,
        r + 9,
        r + 18,
      ]),
    ),
    pairsGoal(3),
    orphanGoal(13),
  ],
}
