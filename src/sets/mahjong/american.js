// American: jokers, tiles passed around before play, and a card that lists the hands.
//
// The National Mah Jongg League prints a new card every year and owns it. The hands below are
// this academy's own, in the same style. In a hand, a, b and c are suits. n to r are numbers in a
// row, D the dragon of a suit, N E W S winds and F flowers. Worth, then whether it stays hidden.
const ownCard = [
  ['Even numbers', 25, '22a 444a 66a 888a DDDDa'],
  ['Even numbers', 25, '222a 444a 6666b 8888b'],
  ['Even numbers', 25, 'FF 2222a 44b 66b 8888a'],
  ['Odd numbers', 25, '11a 333a 55a 777a 9999a'],
  ['Odd numbers', 25, '111a 333a 5555b 7777b'],
  ['Odd numbers', 30, 'FF 555a 777b 999c DDDc'],
  ['In a row', 25, 'FF nnnna oooob ppppc'],
  ['In a row', 25, 'nnna oooa nnnb ooob DDc'],
  ['In a row', 25, 'nna oooa ppppa qqqa rra'],
  ['In a row', 30, 'nnnna ooooa DDDb DDDc'],
  ['Same number', 25, 'FF nnnna nnnnb nnnnc'],
  ['Same number', 30, 'FFFFF nnna nnnb nnnc'],
  ['Winds and dragons', 25, 'NNNN EEE WWW SSSS'],
  ['Winds and dragons', 25, 'NNNN SSSS DDDa DDDb'],
  ['Winds and dragons', 25, 'FF DDDDa DDDDb DDDDc'],
  ['Winds and dragons', 30, 'EEEE WWWW nnna nnnb'],
  ['Three, six, nine', 25, '333a 666a 6666b 9999b'],
  ['Three, six, nine', 25, 'FF 3333a 6666b 9999c'],
  ['Five alike', 40, 'nnnnna oooob nnnnnc'],
  ['Five alike', 45, 'FF NNNNN nnnnna SS'],
  ['Pairs only', 50, 'FF nna ooa ppa nnb oob ppb', 'hidden'],
  ['Pairs only', 50, 'NN EE WW SS DDa DDb DDc', 'hidden'],
  ['Pairs only', 50, '11a 33a 55a 77a 99a 11b 11c', 'hidden'],
]
// Red goes with characters, green with bamboo and white with dots.
const suitDragon = [33, 32, 31],
  plainFace = (t) => (t < 136 ? t >> 2 : t < 144 ? 34 : 42),
  tallyUS = (tiles) => {
    const n = Array(35).fill(0)
    let j = 0
    for (const t of tiles) t > 143 ? j++ : n[plainFace(t)]++
    return [n, j]
  }
// Every way to fill in the card: groups of [face, how many].
let filled
function allHandsUS() {
  if (filled) return filled
  filled = []
  ownCard.forEach(([, worth5, text, shut], line) => {
    const words = text.split(' ').map((w) => {
        const suit3 = /[abc]$/.test(w) ? 'abc'.indexOf(w.at(-1)) : -1
        return { c: w.length - (suit3 < 0 ? 0 : 1), sign: w[0], suit3 }
      }),
      last3 = Math.max(-1, ...words.map((w) => 'nopqr'.indexOf(w.sign))),
      known = new Set()
    for (const o of orders)
      for (let base = 0; base < (last3 < 0 ? 1 : 9 - last3); base++) {
        const groups = words.map(({ c, sign, suit3 }) => {
            const s = o[suit3]
            if (sign === 'F') return [34, c]
            if (suit3 < 0) return [27 + 'ESWN'.indexOf(sign), c]
            if (sign === 'D') return [suitDragon[s], c]
            const step = 'nopqr'.indexOf(sign)
            return [s * 9 + (step < 0 ? Number(sign) - 1 : base + step), c]
          }),
          key = groups
            .map((x) => x.join('x'))
            .sort()
            .join()
        if (!known.has(key)) {
          known.add(key)
          filled.push({ line, worth: worth5, shut: !!shut, groups })
        }
      }
  })
  return filled
}
// How far these tiles are from one hand. Jokers stand in only for three or more alike.
function farUS(hand5, n, j, open, seen) {
  if (open.length && hand5.shut) return null
  let groups = hand5.groups
  if (open.length) {
    groups = [...groups]
    for (const m of open) {
      const i = groups.findIndex(([f, c]) => f === m.f && c === m.c)
      if (i < 0) return null
      groups.splice(i, 1)
    }
  }
  let d = -1,
    loose = 0,
    rare = 0
  for (const [f, c] of groups) {
    const miss = c - n[f]
    if (miss <= 0) continue
    const live = (f === 34 ? 8 : 4) - seen[f]
    if (c < 3) {
      if (miss > live) return null
      d += miss
      rare += miss * (live < 2 ? 0.5 : 0.25)
    } else {
      loose += miss
      if (miss > live) rare += 0.5 * (miss - live)
    }
  }
  d += Math.max(0, loose - j)
  return { hand: hand5, d, cost: d + rare - hand5.worth * 0.012 }
}
const openUS = (w) => g.open[w].map((m) => ({ f: m.f, c: m.t.length })),
  seenUS = (w) => tallyUS([...g.h[w], ...g.river.flat(), ...g.open.flat().flatMap((m) => m.t)])[0]
function bestHandsUS(w, tiles = g.h[w], open = openUS(w), seen = seenUS(w)) {
  const [n, j] = tallyUS(tiles),
    list = []
  let mass = 0
  for (const hand5 of allHandsUS()) {
    const r = farUS(hand5, n, j, open, seen)
    if (!r) continue
    mass += Math.exp(-1.6 * r.cost)
    list.push(r)
  }
  list.sort((a, b) => a.cost - b.cost)
  return { list, top: list[0] ?? { d: 20, cost: 20 }, mass }
}
function throwUS(w, avoid = []) {
  const open = openUS(w),
    seen = seenUS(w)
  let pick = null
  for (const t of new Map(
    g.h[w].filter((x) => x < 144 && !avoid.includes(x)).map((x) => [plainFace(x), x]),
  ).values()) {
    const rest = g.h[w].filter((x) => x !== t),
      r = bestHandsUS(w, rest, open, seen)
    if (
      !pick ||
      r.top.cost < pick.top.cost - 1e-9 ||
      (r.top.cost < pick.top.cost + 1e-9 && r.mass > pick.mass)
    )
      pick = { t, ...r }
  }
  return pick ?? { t: g.h[w][0], top: { d: 20, cost: 20 } }
}
// Three tiles to give away: the ones the best hands miss least.
function giftUS(w) {
  const gone = [],
    keep = g.h[w]
  for (let k = 0; k < 3; k++) {
    const { t } = throwUS(w)
    gone.push(t)
    g.h[w] = g.h[w].filter((x) => x !== t)
  }
  g.h[w] = keep
  return gone
}
const passWay = [
  [1, 'to the right'],
  [2, 'across'],
  [3, 'to the left'],
  [3, 'to the left'],
  [2, 'across'],
  [1, 'to the right'],
]
function passUS(mine) {
  const [step] = passWay[g.round5],
    gifts = [mine, ...[1, 2, 3].map(giftUS)]
  gifts.forEach((gift, w) => gift.forEach((t) => remove(g.h[w], t)))
  gifts.forEach((gift, w) => g.h[(w + step) % 4].push(...gift))
  g.h.forEach(sort)
  g.got = gifts[(4 - step) % 4]
  g.sel = []
  g.round5++
  g.log = `${players4[(4 - step) % 4]} gave you ${g.got.map((t) => nameUS(t)).join(', ')}.`
  if (g.round5 === 3) g.phase = 'more'
  else if (g.round5 > 5) startUS()
}
const nameUS = (t) => (t > 143 ? 'joker' : t > 135 ? 'flower' : faceName(plainFace(t)))
function startUS() {
  g.phase = 'play'
  g.got = []
  g.auto = g.dealer ? 900 : 0
}
function dealUS() {
  const d = shuffle(arr(152))
  Object.assign(g, {
    h: arr(4).map(() => sort(d.splice(0, 13))),
    open: [[], [], [], []],
    river: [[], [], [], []],
    thrown: [[], [], [], []],
    late: null,
    offer: null,
    queue: null,
    fresh: null,
    sheet: null,
    sel: [],
    got: [],
    round5: 0,
    phase: 'pass',
    turn: g.dealer,
    auto: 0,
  })
  g.h[g.dealer].push(d.pop())
  sort(g.h[g.dealer])
  g.wall = d
}
function drawUS(w) {
  g.turn = w
  g.offer = g.late = g.queue = null
  if (!g.wall.length) {
    Object.assign(g, {
      phase: 'next',
      auto: 0,
      sheet: { parts: [], pay: [0, 0, 0, 0] },
      log: 'The tiles ran out, so nobody wins this hand.',
    })
    return
  }
  const t = g.wall.pop()
  g.h[w].push(t)
  g.fresh = w ? null : t
  g.phase = 'play'
  g.auto = w ? 650 : 0
}
function wonUS(w, t) {
  const tiles = t == null ? g.h[w] : [...g.h[w], t],
    { top } = bestHandsUS(w, tiles)
  return top.d < 0 ? top.hand : null
}
function winUS(w, t, from) {
  const drawn = t == null,
    hand5 = wonUS(w, t)
  if (!drawn) g.h[w].push(t)
  sort(g.h[w])
  const natural =
      ![...g.h[w], ...g.open[w].flatMap((m) => m.t)].some((x) => x > 143) && !hand5.shut,
    value = hand5.worth * (natural ? 2 : 1),
    pay = arr(4).map((p) => (p === w ? 0 : -value * (drawn || p === from ? 2 : 1)))
  pay[w] = -sum(pay)
  pay.forEach((v, p) => (g.score[p] += v))
  const [name] = ownCard[hand5.line]
  Object.assign(g, {
    auto: 0,
    offer: null,
    phase: 'next',
    winner: w,
    sheet: {
      parts: [
        [hand5.worth, name],
        ...(natural ? [['×2', 'without a joker']] : []),
        ...(drawn
          ? [['×2', 'drew it yourself, all pay double']]
          : [['×2', 'the thrower pays double']]),
      ],
      pay,
      name: `${value} points`,
      hand: hand5.groups,
    },
  })
  g.log = `${w ? players4[w] + ' wins' : 'You win'} ${drawn ? 'with a drawn tile' : 'with a tile from ' + (from ? players4[from] : 'you')}: ${name.toLowerCase()}, ${value} points.`
}
// A thrown tile may be taken for three, four or five alike, with jokers for what is missing.
function claimsUS(w) {
  const { t, w: from } = g.late,
    f = plainFace(t),
    list = []
  if (w === from || t > 143) return list
  if (wonUS(w, t)) list.push({ k: 'win' })
  if (!g.wall.length) return list
  const same = g.h[w].filter((x) => x < 144 && plainFace(x) === f),
    jokers = g.h[w].filter((x) => x > 143),
    open = openUS(w),
    seen = seenUS(w)
  for (const c of [3, 4, 5]) {
    if (same.length + jokers.length < c - 1) continue
    const use = [...same, ...jokers].slice(0, c - 1),
      rest = g.h[w].filter((x) => !use.includes(x)),
      r = bestHandsUS(w, rest, [...open, { f, c }], seen)
    if (r.list.length)
      list.push({ k: ['pung', 'kong', 'quint'][c - 3], c, use, cost: r.top.cost, d: r.top.d })
  }
  return list
}
function wantsUS(w) {
  const list = claimsUS(w)
  if (!list.length) return null
  if (list[0].k === 'win') return list[0]
  const now = bestHandsUS(w).top,
    top = best(list, (c) => -c.cost)
  return top.cost < now.cost - 0.4 ? top : null
}
function throwOutUS(w, t) {
  remove(g.h[w], t)
  g.river[w].push(t)
  g.fresh = null
  g.late = { t, w }
  g.log = `${w ? players4[w] + ' throws' : 'You throw'} ${t > 143 ? 'a joker' : t > 135 ? 'a flower' : 'the ' + nameUS(t)}.`
  const order = [1, 2, 3].map((k) => (w + k) % 4),
    rivals = order
      .filter((p) => p)
      .map((p) => ({ p, c: wantsUS(p) }))
      .filter((x) => x.c),
    mine = w ? claimsUS(0) : [],
    rivalWin = rivals.find((x) => x.c.k === 'win'),
    before = rivalWin && order.indexOf(rivalWin.p) < order.indexOf(0)
  g.queue = rivalWin || rivals[0] || null
  const open = mine.filter((c) => (c.k === 'win' ? !before : !rivalWin))
  if (open.length) Object.assign(g, { offer: open, phase: 'claim', auto: 0 })
  else Object.assign(g, { offer: null, phase: 'wait', auto: 620 })
}
function claimUS(w, c) {
  const { t, w: from } = g.late
  remove(g.river[from], t)
  if (c.k === 'win') return winUS(w, t, from)
  for (const x of c.use) remove(g.h[w], x)
  g.open[w].push({ k: c.k, f: plainFace(t), t: [t, ...c.use] })
  g.log = `${w ? players4[w] + ' takes' : 'You take'} ${t > 135 ? 'a flower' : 'the ' + nameUS(t)} for a ${c.k}.`
  Object.assign(g, {
    offer: null,
    late: null,
    queue: null,
    fresh: null,
    turn: w,
    phase: 'play',
    auto: w ? 900 : 0,
  })
}
// Jokers on the table that a tile in the hand could replace.
function swapsUS(w) {
  const found = []
  for (const p of arr(4))
    for (const m of g.open[p]) {
      const joker = m.t.find((x) => x > 143),
        t = g.h[w].find((x) => x < 144 && plainFace(x) === m.f)
      if (joker != null && t != null && !found.some((s) => s.t === t))
        found.push({ p, m, joker, t })
    }
  return found
}
function swapUS(w, { p, m, joker, t }) {
  m.t[m.t.indexOf(joker)] = t
  g.h[w][g.h[w].indexOf(t)] = joker
  if (!w) g.fresh = null
  g.log = `${w ? players4[w] + ' swaps' : 'You swap'} the ${nameUS(t)} for ${p === w ? (w ? 'their' : 'your') + ' own' : p ? players4[p] + '’s' : 'your'} joker.`
}
function american(mode, x) {
  if (mode === 'init') {
    Object.assign(g, { score: [0, 0, 0, 0], dealer: 0 })
    dealUS()
  } else if (mode === 'step') {
    g.auto = 0
    if (g.phase === 'wait') {
      const q = g.queue,
        next = (g.late.w + 1) % 4
      if (q) claimUS(q.p, q.c)
      else drawUS(next)
      return
    }
    const w = g.turn,
      s = swapsUS(w)[0]
    if (wonUS(w)) winUS(w)
    else if (s) {
      swapUS(w, s)
      g.auto = 700
    } else throwOutUS(w, throwUS(w).t)
  } else if (mode === 'play') {
    g.msg = ''
    if (x === -1) {
      delete g.winner
      if (++g.dealer > 3) {
        g.dealer = 3
        const first = g.score.indexOf(Math.max(...g.score))
        finish(
          !first,
          `${first ? players4[first] + ' finishes' : 'You finish'} first with ${g.score[first]} points. ${first ? `You have ${g.score[0]}.` : ''}`,
        )
      } else {
        dealUS()
        g.log = 'New hand. First the tiles go around.'
      }
    } else if (x === -2) winUS(0)
    else if (x === -3) Object.assign(g, { offer: null, phase: 'wait', auto: 620 })
    else if (x === -20) passUS([...g.sel])
    else if (x === -21) g.phase = 'pass'
    else if (x === -22) startUS()
    else if (x <= -30) {
      const s = swapsUS(0)[-30 - x]
      if (s) swapUS(0, s)
    } else if (x <= -10) claimUS(0, g.offer[-10 - x])
    else if (g.phase === 'pass') {
      if (x > 143) g.msg = 'Jokers are never passed. Keep them, they are the best tiles there are.'
      else if (g.sel.includes(x)) g.sel = g.sel.filter((t) => t !== x)
      else g.sel = [...g.sel, x].slice(-3)
    } else if (g.phase === 'play' && !g.turn && !g.auto) throwOutUS(0, x)
  } else return americanView()
}
// A hand from the card as tiles. Missing ones are pale.
function handRowUS(groups, tiles) {
  const left = tiles && [...tiles]
  return groups
    .map(
      ([f, c]) =>
        `<span class="meld">${arr(c)
          .map(() => {
            if (!left) return mj(f, '', 'tiny')
            let i = left.findIndex((t) => t < 144 && plainFace(t) === f)
            if (i < 0 && c > 2) i = left.findIndex((t) => t > 143)
            const t = i < 0 ? null : left.splice(i, 1)[0]
            return mj(t > 143 ? 42 : f, '', 'tiny' + (t == null ? ' want' : ''))
          })
          .join('')}</span>`,
    )
    .join('')
}
function showCard() {
  let head = ''
  modal(
    'The card',
    'Suits may be any three, and a row may start at any number. Jokers help only where three or more are alike.' +
      '<div class="felt uscard">' +
      ownCard
        .map(([name, worth5, , shut], line) => {
          const title = name === head ? '' : `<h3>${name}</h3>`
          head = name
          return `${title}<div class="usline"><span>${handRowUS(allHandsUS().find((x) => x.line === line).groups)}</span><b>${worth5}${shut ? ' hidden' : ''}</b></div>`
        })
        .join('') +
      '</div>',
  )
}
function americanView() {
  const over = g.phase === 'next' || g.end,
    passing = g.phase === 'pass' || g.phase === 'more',
    mine = g.phase === 'play' && !g.turn && !g.auto && !g.end,
    hand4 = sort(g.h[0].filter((t) => t !== g.fresh)),
    all = [...g.h[0], ...g.open[0].flatMap((m) => m.t)],
    won = mine && !!wonUS(0),
    near = over ? [] : bestHandsUS(0).list,
    lines = [],
    swaps = mine ? swapsUS(0) : [],
    mark = (w) => (w === g.dealer ? ' · dealer' : '')
  if (g.fresh != null) hand4.push(g.fresh)
  for (const r of near) {
    if (lines.length > 2) break
    if (!lines.some((l) => l.hand.line === r.hand.line)) lines.push(r)
  }
  const aims = `<div class="usaims"><small>Closest hands</small>${lines
    .map(
      (r) =>
        `<div class="usline"><span>${handRowUS(r.hand.groups, all)}</span><b>${r.d < 0 ? 'done' : r.d + 1 + ' to go'}</b></div>`,
    )
    .join('')}<button class="dicebtn" onclick="showCard()">See the whole card</button></div>`
  return [
    `<div class="mjseats">${[1, 2, 3].map((w) => seatBox(w, over, mark(w))).join('')}</div>` +
      (over && g.sheet
        ? scoreSheet()
        : passing
          ? ''
          : `<div class="mjrivers">${arr(4).map(riverBox).join('')}</div>`) +
      `<div class="cap">You${mark(0)} · ${g.score[0]} points · ${g.wall.length} tiles to draw</div>` +
      (g.open[0].length ? `<div class="rack">${meldRow(0)}</div>` : '') +
      `<div class="mjhand">${hand4.map((t) => tileShow(t, (t === g.fresh ? 'fresh14 ' : '') + (g.sel.includes(t) ? 'pick ' : '') + (g.got.includes(t) ? 'latest' : ''), mine || g.phase === 'pass' ? `act(${t})` : '')).join('')}</div>` +
      (over ? '' : aims),
    over
      ? g.winner == null
        ? 'Nobody wins'
        : g.winner
          ? players4[g.winner] + ' wins'
          : 'You win the hand'
      : g.phase === 'pass'
        ? 'Pass three ' + passWay[g.round5][1]
        : g.phase === 'more'
          ? 'Pass around again?'
          : g.offer
            ? 'Do you want it?'
            : mine
              ? won
                ? 'You can win'
                : 'Throw one tile'
              : players4[g.turn] + ' is playing',
    (g.log ? g.log + ' ' : '') +
      (g.phase === 'pass'
        ? 'Tap the three tiles you need least.'
        : g.phase === 'more'
          ? 'Three more passes, or start to play.'
          : g.offer
            ? 'You may claim it, or pass.'
            : mine
              ? won
                ? 'Your hand is on the card!'
                : 'Tap a tile to throw it away.'
              : ''),
    over
      ? g.end
        ? ''
        : action(g.dealer > 2 ? 'See who won' : 'Next hand', -1)
      : g.phase === 'pass'
        ? action('Pass these three', -20, 'primary', g.sel.length !== 3)
        : g.phase === 'more'
          ? action('Pass again', -21) + action('Start playing', -22, 'outline')
          : g.offer
            ? g.offer
                .map((c, i) => action(c.k === 'quint' ? 'Quint' : claimName[c.k], -10 - i))
                .join('') + action('Pass', -3, 'outline')
            : mine
              ? (won ? action('Win', -2) : '') +
                swaps
                  .map((s, i) => action(`Swap ${nameUS(s.t)} for a joker`, -30 - i, 'outline'))
                  .join('')
              : '',
  ]
}
function americanHint() {
  if (g.auto || g.end) return null
  if (g.phase === 'next') return { text: 'See what the hand was worth, then go on.', from: '-1' }
  const aim = (r) =>
    r.hand ? `Your closest hand is “${ownCard[r.hand.line][0].toLowerCase()}”` : 'No hand is close'
  if (g.phase === 'pass') {
    const gift = giftUS(0),
      left = gift.filter((t) => !g.sel.includes(t))
    if (g.sel.length === 3 && !left.length)
      return { text: 'Those three help you least. Pass them.', from: '-20' }
    const wrong = g.sel.length === 3 && g.sel.find((t) => !gift.includes(t))
    return {
      text: `Give away the ${nameUS(left[0])}. ${aim(bestHandsUS(0).top)}, and it does not need that tile.`,
      from: String(wrong || left[0]),
    }
  }
  if (g.phase === 'more') {
    const far = bestHandsUS(0).top.d
    return far > 3
      ? { text: 'You are still far from any hand. Three more passes can only help.', from: '-21' }
      : { text: 'You are close already. Start before others improve too.', from: '-22' }
  }
  if (g.offer) {
    const c = wantsUS(0)
    if (!c)
      return {
        text: 'Pass. It does not bring you closer, and an open set ties you to fewer hands.',
        from: '-3',
      }
    if (c.k === 'win') return { text: 'Take it. That finishes your hand.', from: '-10' }
    return {
      text: `Take it for a ${c.k}. Then you are ${c.d ? c.d + 1 + ' good tiles' : 'one tile'} away.`,
      from: String(-10 - g.offer.findIndex((o) => o.k === c.k)),
    }
  }
  if (wonUS(0)) return { text: 'Your hand is on the card. Press Win.', from: '-2' }
  if (swapsUS(0).length)
    return {
      text: 'Swap your tile for the joker on the table. A joker fits almost anywhere.',
      from: '-30',
    }
  const o = throwUS(0)
  return {
    text: `Throw the ${nameUS(o.t)}. ${aim(o.top)}, ${o.top.d > 0 ? o.top.d + 1 + ' good tiles' : 'one tile'} away.`,
    from: String(o.t),
  }
}
