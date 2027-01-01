// Chinese Official (MCR): 81 patterns. A win needs eight points, flowers not counted.
// Each pattern: points, what the player reads, and the patterns it already contains. Pairs of
// chows inside a larger pattern are left out in chowFans.
const fans = {
  bigWinds: [88, 'big four winds', 'allPungs threeWinds roundWind seatWind endPung halfFlush'],
  bigDragons: [88, 'big three dragons', 'twoDragons dragon'],
  allGreen: [88, 'all green', 'halfFlush'],
  nineGates: [88, 'nine gates', 'fullFlush hidden endPung oneSuitGone noHonors'],
  fourKongs: [
    88,
    'four kongs',
    'threeKongs allPungs single meldedKongs hiddenKongs meldedKong hiddenKong',
  ],
  shiftedPairs: [88, 'seven pairs in a row', 'fullFlush sevenPairs hidden single'],
  orphans: [88, 'thirteen orphans', 'allTypes hidden single endsHonors'],
  allEnds: [64, 'ones and nines only', 'allPungs endsHonors outside doublePung endPung noHonors'],
  littleWinds: [64, 'little four winds', 'threeWinds endPung'],
  littleDragons: [64, 'little three dragons', 'twoDragons dragon'],
  allHonors: [64, 'honors only', 'allPungs endsHonors outside endPung'],
  fourHidden: [64, 'four hidden pungs', 'allPungs threeHidden twoHidden hidden'],
  endChows: [
    64,
    'twice 1-2-3 and 7-8-9 in one suit',
    'fullFlush sevenPairs allChows twins ends noHonors',
  ],
  fourSame: [48, 'four identical chows', 'threeSame twins hog steppedPungs'],
  fourPungs: [48, 'four pungs in a row', 'steppedPungs allPungs threeSame'],
  fourSteps: [32, 'four stepped chows in one suit', 'threeSteps ends row'],
  threeKongs: [32, 'three kongs', 'meldedKongs hiddenKongs meldedKong hiddenKong'],
  endsHonors: [32, 'only ones, nines and honors', 'allPungs outside endPung'],
  sevenPairs: [24, 'seven pairs', 'hidden single'],
  greaterKnitted: [24, 'seven honors with knitted tiles', 'lesserKnitted allTypes hidden single'],
  evenPungs: [24, 'even pungs only', 'allPungs simples noHonors'],
  fullFlush: [24, 'one suit only', 'halfFlush oneSuitGone noHonors'],
  threeSame: [24, 'three identical chows', 'steppedPungs'],
  steppedPungs: [24, 'three pungs in a row in one suit', 'threeSame'],
  upper: [24, 'only 7, 8 and 9', 'upperFour noHonors'],
  middle: [24, 'only 4, 5 and 6', 'simples noHonors'],
  lower: [24, 'only 1, 2 and 3', 'lowerFour noHonors'],
  straight: [16, 'one to nine in one suit', ''],
  threeEnds: [
    16,
    '1-2-3 and 7-8-9 in two suits, 5-5 in the third',
    'allChows ends mixedTwins noHonors',
  ],
  threeSteps: [16, 'three stepped chows in one suit', ''],
  allFives: [16, 'a five in every set', 'simples noHonors'],
  triplePung: [16, 'same pung in three suits', 'doublePung'],
  threeHidden: [16, 'three hidden pungs', 'twoHidden'],
  lesserKnitted: [12, 'honors with knitted tiles', 'allTypes hidden single'],
  knittedStraight: [12, 'knitted one to nine', ''],
  upperFour: [12, 'only six to nine', 'noHonors'],
  lowerFour: [12, 'only one to four', 'noHonors'],
  threeWinds: [12, 'three winds', 'windPung'],
  mixedStraight: [8, 'one to nine across three suits', ''],
  reversible: [8, 'tiles that look the same upside down', 'oneSuitGone'],
  mixedTriple: [8, 'same chow in three suits', ''],
  mixedPungs: [8, 'three pungs in a row in three suits', ''],
  chicken: [8, 'nothing else at all', ''],
  lastDraw: [8, 'drew the very last tile', 'drew'],
  lastThrow: [8, 'won on the very last throw', ''],
  afterKong: [8, 'after a kong', 'drew'],
  robbed: [8, 'robbed a kong', 'lastOfFour'],
  allPungs: [6, 'all pungs', ''],
  halfFlush: [6, 'one suit with honors', 'oneSuitGone'],
  mixedSteps: [6, 'stepped chows in three suits', ''],
  allTypes: [6, 'every family', ''],
  melded: [6, 'everything claimed', 'single'],
  hiddenKongs: [6, 'two hidden kongs', 'hiddenKong twoHidden'],
  twoDragons: [6, 'two dragon pungs', 'dragon'],
  outside: [4, 'an end or honor in every set', ''],
  allHidden: [4, 'all on your own', 'drew hidden'],
  meldedKongs: [4, 'two open kongs', 'meldedKong'],
  lastOfFour: [4, 'the last of its four', ''],
  dragon: [2, 'dragon pung', ''],
  roundWind: [2, 'wind of the round', ''],
  seatWind: [2, 'your own wind', ''],
  hidden: [2, 'nothing claimed', ''],
  allChows: [2, 'all chows', 'noHonors'],
  hog: [2, 'all four of a tile without a kong', ''],
  doublePung: [2, 'same pung in two suits', ''],
  twoHidden: [2, 'two hidden pungs', ''],
  hiddenKong: [2, 'hidden kong', ''],
  simples: [2, 'no ones, nines or honors', 'noHonors'],
  twins: [1, 'twin chows', ''],
  mixedTwins: [1, 'same chow in two suits', ''],
  row: [1, 'six in a row', ''],
  ends: [1, '1-2-3 and 7-8-9', ''],
  endPung: [1, 'pung of ones or nines', ''],
  windPung: [1, 'pung of another wind', ''],
  meldedKong: [1, 'open kong', ''],
  oneSuitGone: [1, 'one suit missing', ''],
  noHonors: [1, 'no honors', ''],
  edge: [1, 'waited for the end of a chow', ''],
  closed: [1, 'waited for the middle of a chow', ''],
  single: [1, 'waited for the pair', ''],
  drew: [1, 'drew it yourself', ''],
}
// Two chows that make a small pattern together.
function chowPair(a, b) {
  const x = a % 9,
    y = b % 9
  if (a === b) return 'twins'
  if (x === y) return 'mixedTwins'
  if (familyOf(a) !== familyOf(b)) return null
  return Math.abs(x - y) === 3 ? 'row' : Math.abs(x - y) === 6 ? 'ends' : null
}
// Three chows that make a large one. Every chow may be used once more after that.
function chowTrio(list) {
  const s = list.map(familyOf),
    r = list.map((f) => f % 9).sort(),
    same = new Set(s).size === 1,
    mixed = new Set(s).size === 3,
    step = r[1] - r[0]
  if (step !== r[2] - r[1] || !(same || mixed)) return null
  if (same)
    return [
      step === 0 && 'threeSame',
      (step === 1 || step === 2) && 'threeSteps',
      step === 3 && 'straight',
    ].find(Boolean)
  return [
    step === 0 && 'mixedTriple',
    step === 1 && 'mixedSteps',
    step === 3 && 'mixedStraight',
  ].find(Boolean)
}
// The best way to combine the chows: one large pattern, then each chow that is left joins once.
function chowFans(chows) {
  const n = chows.length,
    links = (joined) => {
      // Joining separate groups one by one never uses a pair twice.
      const group = arr(n).map((i) => (joined.includes(i) ? -1 : i)),
        found = []
      for (let i = 0; i < n; i++)
        for (let j = i + 1; j < n; j++) {
          const name = chowPair(chows[i], chows[j])
          if (!name || group[i] === group[j]) continue
          const [a, b] = [group[i], group[j]]
          for (let k = 0; k < n; k++) if (group[k] === b) group[k] = a
          found.push(name)
        }
      return found
    },
    options = [links([])]
  for (let out = 0; out < (n > 3 ? n : n > 2 ? 1 : 0); out++) {
    const use = arr(n).filter((i) => n < 4 || i !== out),
      name = chowTrio(use.map((i) => chows[i]))
    if (name) options.push([name, ...links(use)])
  }
  const price = (list) => sum(list.map((k) => fans[k][0]))
  return best(options, price)
}
styles[1105] = {
  shapes: ['orphans', 'pairs4', 'knitted'],
  need: 4,
  flowers: true,
  least: 8,
  unit: 'points',
  start: 0,
  repeat: false,
  worth(h) {
    return bestReading(h, this, (v, t) => {
      const has = new Map(),
        add = (name, times = 1) => times && has.set(name, times),
        faces = t.faces,
        ranks9 = faces.filter((f) => f < 27).map((f) => f % 9),
        only = (...r) => !t.honors && ranks9.every((x) => r.includes(x)),
        pungs9 = t.alike.filter((f) => f < 27),
        inRow = (size) =>
          pungs9.some((f) => f % 9 <= 9 - size && arr(size).every((k) => pungs9.includes(f + k))),
        open = h.open.filter((s) => !s.shut).length,
        shutKongs = t.kongs.filter((s) => s.shut).length,
        openKongs = t.kongs.length - shutKongs
      if (v.shape === 'orphans') add('orphans')
      if (v.shape === 'knitted')
        add(faces.filter(honor).length === 7 ? 'greaterKnitted' : 'lesserKnitted')
      if (v.shape === 'pairs') {
        add('sevenPairs')
        if (t.flush && faces.length === 7 && faces[6] - faces[0] === 6) add('shiftedPairs')
      }
      if (v.knit) add('knittedStraight')
      if (v.shape === 'sets') {
        const { chows, alike } = t
        if (t.winds.length === 4) add('bigWinds')
        else if (t.winds.length === 3)
          add(v.pair > 26 && v.pair < 31 ? 'littleWinds' : 'threeWinds')
        if (t.dragons.length === 3) add('bigDragons')
        else if (t.dragons.length === 2) add(v.pair > 30 ? 'littleDragons' : 'twoDragons')
        else add('dragon', t.dragons.length)
        if (t.kongs.length === 4) add('fourKongs')
        else if (t.kongs.length === 3) add('threeKongs')
        else if (shutKongs === 2) add('hiddenKongs')
        else if (openKongs === 2) add('meldedKongs')
        else {
          add('hiddenKong', shutKongs)
          add('meldedKong', openKongs)
        }
        if (t.hidden === 4) add('fourHidden')
        else if (t.hidden === 3) add('threeHidden')
        else if (t.hidden === 2) add('twoHidden')
        if (!chows.length && !v.knit) add('allPungs')
        if (inRow(4)) add('fourPungs')
        else if (inRow(3)) add('steppedPungs')
        const rows = (r) => [0, 1, 2].filter((s) => alike.includes(s * 9 + r)).length
        const most = arr(9).map(rows)
        if (most.includes(3)) add('triplePung')
        else add('doublePung', most.filter((c) => c === 2).length)
        if (
          orders.some((o) => arr(7).some((r) => o.every((s, k) => alike.includes(s * 9 + r + k))))
        )
          add('mixedPungs')
        for (const f of pungs9) if (terminal(f)) add('endPung', (has.get('endPung') ?? 0) + 1)
        for (const f of t.winds) {
          const mine = f === 27 + h.seat,
            shared = f === 27 + h.round
          if (mine) add('seatWind')
          if (shared) add('roundWind')
          if (!mine && !shared) add('windPung', (has.get('windPung') ?? 0) + 1)
        }
        const steps = [1, 2].some(
          (d) =>
            chows.length === 4 &&
            t.suits &&
            new Set(chows.map(familyOf)).size === 1 &&
            chows.every((f, i) => !i || f - chows[i - 1] === d),
        )
        if (chows.length === 4 && new Set(chows).size === 1) add('fourSame')
        else if (steps) add('fourSteps')
        else for (const name of chowFans(chows)) add(name, (has.get(name) ?? 0) + 1)
        const ends2 = chows.length === 4 && chows.every((f) => f % 3 === 0 && f % 9 !== 3)
        if (ends2 && v.pair % 9 === 4 && v.pair < 27) {
          const s = chows.map(familyOf)
          if (
            s.every((x) => x === familyOf(v.pair)) &&
            chows[0] === chows[1] &&
            chows[2] === chows[3]
          )
            add('endChows')
          else if (
            chows[1] - chows[0] === 6 &&
            chows[3] - chows[2] === 6 &&
            s[0] !== s[2] &&
            !s.includes(familyOf(v.pair))
          )
            add('threeEnds')
        }
        if (chows.length === 4 && !t.honors) add('allChows')
        if (t.outside) add('outside')
        if (
          v.pair % 9 === 4 &&
          v.pair < 27 &&
          v.sets.every(
            (s) => s.f < 27 && (s.k === 'chow' ? s.f % 9 > 1 && s.f % 9 < 5 : s.f % 9 === 4),
          )
        )
          add('allFives')
        if (!chows.length && !t.honors && ranks9.every((r) => r % 2)) add('evenPungs')
        if (open === 4 && !h.drawn) add('melded')
      }
      if (nineGates(h)) add('nineGates')
      {
        // Five families: three suits, winds and dragons.
        if (t.suits === 3 && faces.some((f) => f > 26 && f < 31) && faces.some((f) => f > 30))
          add('allTypes')
      }
      if (faces.every((f) => [10, 11, 12, 14, 16, 32].includes(f))) add('allGreen')
      if (!t.suits) add('allHonors')
      else if (faces.every(terminal)) add('allEnds')
      else if (t.allOuter) add('endsHonors')
      if (t.flush) add('fullFlush')
      else if (t.half) add('halfFlush')
      else if (t.suits === 2) add('oneSuitGone')
      if (only(6, 7, 8)) add('upper')
      else if (only(5, 6, 7, 8)) add('upperFour')
      if (only(3, 4, 5)) add('middle')
      if (only(0, 1, 2)) add('lower')
      else if (only(0, 1, 2, 3)) add('lowerFour')
      if (faces.every((f) => [0, 1, 2, 3, 4, 7, 8, 10, 12, 13, 14, 16, 17, 33].includes(f)))
        add('reversible')
      if (!t.honors) add('noHonors')
      if (faces.every((f) => !outer(f))) add('simples')
      add('hog', t.faces.filter((f) => t.all[f] === 4 && !t.kongs.some((s) => s.f === f)).length)
      if (t.closed)
        add(h.drawn && v.shape === 'sets' && t.hidden < 4 && !nineGates(h) ? 'allHidden' : 'hidden')
      if (h.drawn) add('drew')
      if (h.end) add(h.drawn ? 'lastDraw' : 'lastThrow')
      if (h.over) add('afterKong')
      if (h.rob) add('robbed')
      if (h.fourth) add('lastOfFour')
      if (h.waits === 1 && ['edge', 'closed', 'single'].includes(v.wait)) add(v.wait)
      const gone = new Set([...has.keys()].flatMap((k) => fans[k][2].split(' ')))
      const list = [...has].filter(([k]) => !gone.has(k))
      if (!list.length) list.push(['chicken', 1])
      return list
        .map(([k, times]) => [fans[k][0] * times, fans[k][1] + (times > 1 ? ' ×' + times : '')])
        .sort((a, b) => b[0] - a[0])
    })
  },
  extra: (h) => (h.flowers.length ? [[h.flowers.length, 'flowers']] : []),
  // Everybody pays eight. The thrower adds the points, or all three if it was drawn.
  settle: (w, n, drawn, from) =>
    arr(4).map((p) => (p === w ? 0 : -8 - (drawn || p === from ? n : 0))),
  goals(c) {
    const more = c.closed ? 2 : 0
    return [
      plainGoal(1 + more),
      ...[0, 1, 2].flatMap((s) => [
        maskGoal(
          `${suitNames[s]} with winds and dragons`,
          6 + more,
          (f) => honor(f) || familyOf(f) === s,
        ),
        maskGoal(`only ${suitNames[s]}`, 24, (f) => f < 27 && familyOf(f) === s),
        fixedGoal(
          `one to nine in ${suitNames[s]}`,
          16,
          [0, 3, 6].map((r) => s * 9 + r),
        ),
      ]),
      maskGoal('all pungs', 7, () => true, false),
      maskGoal('only six to nine', 12, (f) => f < 27 && f % 9 > 4),
      maskGoal('only one to four', 12, (f) => f < 27 && f % 9 < 4),
      ...orders.map((o) =>
        fixedGoal(
          'one to nine across three suits',
          8 + more,
          o.map((s, k) => s * 9 + k * 3),
        ),
      ),
      ...arr(7).map((r) =>
        fixedGoal(`${r + 1}-${r + 2}-${r + 3} in all three suits`, 9 + more, [r, r + 9, r + 18]),
      ),
      // Worth six, and all chows or a hidden hand brings the rest.
      ...orders.flatMap((o) =>
        arr(5).map((r) =>
          fixedGoal(
            'stepped chows in three suits',
            7 + more,
            o.map((s, k) => s * 9 + r + k),
          ),
        ),
      ),
      ...[0, 9, 18].flatMap((s) => [
        ...arr(5).map((r) =>
          fixedGoal('stepped chows in ' + suitNames[s / 9], 16, [s + r, s + r + 1, s + r + 2]),
        ),
        ...arr(3).map((r) =>
          fixedGoal('stepped chows in ' + suitNames[s / 9], 16, [s + r, s + r + 2, s + r + 4]),
        ),
      ]),
      ...knits.map((k) => knitGoal('knitted one to nine', 12, k)),
      ...knits.map((k) => looseGoal('honors with knitted tiles', 12, k)),
      pairsGoal(24),
      orphanGoal(88),
    ]
  },
}
