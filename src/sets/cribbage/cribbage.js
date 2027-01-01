// Cribbage for one to four players. g.deal is the dealer. g.h are the cards still to play, g.kept
// the full hands. Scores belong to sides, which are single players except in the partner game.
const cribTables = {
  700: { seats: 2, hand: 6, give: 2 },
  701: { seats: 2, hand: 5, give: 2 },
  702: { seats: 3, hand: 5, give: 1 },
  703: { seats: 4, hand: 5, give: 1 },
  704: { seats: 1, hand: 6, give: 2 },
  705: { seats: 2, hand: 6, give: 2 },
}
const cribTable = () => cribTables[id],
  pegSide = (w) => (id === 703 ? w % 2 : w),
  after = (w) => (w + 1) % cribTable().seats
const goal61 = 61
const subsets = arr(32)
  .slice(1)
  .map((m) => arr(5).filter((i) => (m >> i) & 1))
// Points in four cards and the turned card, with the reasons.
function cribScore(four, cut, crib = false) {
  // Five-card cribbage leaves only three cards in a hand.
  const all = [...four, cut],
    some5 = subsets.filter((s) => last(s) < all.length),
    parts = []
  const fifteens = some5.filter((s) => sum(s.map((i) => V(all[i]))) === 15).length
  if (fifteens) parts.push([fifteens * 2, fifteens > 1 ? fifteens + ' fifteens' : 'a fifteen'])
  const pairs = some5.filter((s) => s.length === 2 && R(all[s[0]]) === R(all[s[1]])).length
  if (pairs)
    parts.push([
      pairs * 2,
      { 1: 'a pair', 2: 'two pairs', 3: 'three of a kind', 6: 'four of a kind' }[pairs] ||
        pairs + ' pairs',
    ])
  for (const n of [5, 4, 3]) {
    const runs = some5.filter((s) => {
      if (s.length !== n) return false
      const r = sort(s.map((i) => R(all[i])))
      return r.every((x, i) => !i || x === r[i - 1] + 1)
    }).length
    if (runs) {
      parts.push([runs * n, runs > 1 ? `${runs} runs of ${n}` : `a run of ${n}`])
      break
    }
  }
  if (four.every((c) => S(c) === S(four[0])) && (!crib || S(cut) === S(four[0])))
    parts.push([four.length + (S(cut) === S(four[0])), 'a flush'])
  if (four.some((c) => R(c) === 11 && S(c) === S(cut))) parts.push([1, 'the right jack'])
  return { n: sum(parts.map((p) => p[0])), parts }
}
// Points for the last card laid in the count.
function pegScore(pile) {
  const count = sum(pile.map(V))
  let n = count === 15 || count === 31 ? 2 : 0
  const why = count === 15 ? ['fifteen'] : count === 31 ? ['thirty-one'] : []
  let same = 1
  while (same < pile.length && R(pile[pile.length - 1 - same]) === R(last(pile))) same++
  if (same > 1) {
    n += same * (same - 1)
    why.push(['', '', 'a pair', 'three alike', 'four alike'][same])
  }
  for (let k = pile.length; k > 2; k--) {
    const r = sort(pile.slice(-k).map(R))
    if (r.every((x, i) => !i || x === r[i - 1] + 1)) {
      n += k
      why.push('a run of ' + k)
      break
    }
  }
  return { n, why: why.join(' and ') }
}
const cribNames = { 3: ['You', 'West', 'East'], 4: ['You', 'West', 'North', 'East'] },
  whoIs = (w) => (w ? cribNames[cribTable().seats]?.[w] || 'Your rival' : 'You'),
  ownerOf = (w) => (w ? (cribTable().seats > 2 ? whoIs(w) + '’s' : 'your rival’s') : 'yours'),
  sideNames = () =>
    ({ 1: ['You'], 2: ['You', 'Rival'], 3: ['You', 'West', 'East'] })[g.score.length].map((n, w) =>
      id === 703 ? ['You and North', 'West and East'][w] : n,
    )
// "pegs" after a name, "peg" after you.
const verb = (w, word) => word + (w ? 's' : '')
function peg(w, n) {
  if (!n || g.end) return
  const side = pegSide(w)
  g.was[side] = g.score[side]
  g.score[side] = Math.min(goal61, g.score[side] + n)
  if (g.score[side] === goal61)
    finish(
      !side,
      id === 704
        ? `You reached 61 in deal ${g.round} of 5.`
        : `Final score: ${sideNames()
            .map(
              (name, k) => name.replace(/^(You|Rival)/, (t) => t.toLowerCase()) + ' ' + g.score[k],
            )
            .join(', ')}.`,
    )
}
function dealCrib(dealer) {
  // Alone you go through one deck, nine cards at a time. Everybody else shuffles for each deal.
  const { seats, hand } = cribTable(),
    d = id === 704 && g.round ? g.d : shuffle(arr(52))
  g.round = (g.round || 0) + 1
  Object.assign(g, {
    d,
    deal: dealer,
    h: arr(seats).map(() => sort(d.splice(0, hand)).sort((a, b) => R(a) - R(b))),
    crib: [],
    cut: null,
    pile: [],
    done: [],
    phase: 'crib',
    sel: [],
    lastBy: null,
  })
}
// The best cards to give away, judged over every card that might turn up.
function cribChoice(hand, own) {
  const unseen = arr(52).filter((c) => !hand.includes(c)),
    gifts =
      cribTable().give === 1
        ? hand.map((c) => [c])
        : hand.flatMap((a, i) => hand.slice(i + 1).map((b) => [a, b]))
  return best(gifts, (give) => {
    const [a, b] = give,
      keep = hand.filter((c) => !give.includes(c)),
      gift =
        (give.some((c) => R(c) === 5) ? 1.2 : 0) +
        (b == null
          ? 0
          : (V(a) + V(b) === 15 ? 2 : 0) +
            (R(a) === R(b) ? 2 : 0) +
            (Math.abs(R(a) - R(b)) === 1 ? 0.7 : 0))
    return sum(unseen.map((c) => cribScore(keep, c).n)) / unseen.length + (own ? gift : -gift)
  })
}
const ownCrib = (w) => pegSide(g.deal) === pegSide(w)
const pileCount = () => sum(g.pile.map((x) => V(x.c))),
  canPlay = (w) => g.h[w].filter((c) => V(c) + pileCount() <= 31)
function playChoice(w) {
  const count = pileCount()
  return best(canPlay(w), (c) => {
    const next = [...g.pile.map((x) => x.c), c],
      now = count + V(c)
    // Leaving 5 or 21 invites a ten, and so does anything that adds up to 15.
    return (
      pegScore(next).n * 3 -
      (now === 5 || now === 21 ? 2 : 0) -
      (now < 15 && now > 4 ? 0.8 : 0) +
      V(c) * 0.05
    )
  })
}
// Work out whose turn it is, handing out the point for the last card when nobody can go on.
function settleTurn(next) {
  const order = arr(g.h.length).map((k) => (next + k) % g.h.length),
    free = order.find((w) => canPlay(w).length)
  if (free == null) {
    const count = pileCount()
    if (count && count < 31) {
      peg(g.lastBy, 1)
      g.log += ` ${whoIs(g.lastBy)} ${verb(g.lastBy, 'peg')} 1 for the last card.`
      if (g.end) return
    }
    g.done.push(...g.pile)
    g.pile = []
    // The five-card game goes up to 31 only once. Cards left in the hand stay there.
    if (id === 701 || g.h.every((h) => !h.length)) return startCount()
    g.turn = arr(g.h.length)
      .map((k) => (g.lastBy + 1 + k) % g.h.length)
      .find((w) => g.h[w].length)
  } else {
    const passed = order.slice(0, order.indexOf(free))
    if (passed.length) g.log += passed.map((w) => ` ${whoIs(w)} ${verb(w, 'say')} go.`).join('')
    g.turn = free
  }
  g.auto = g.turn ? 900 : 0
}
// The hands in the order they are counted: left of the dealer first, the dealer and the crib last.
function startCount() {
  const list = arr(g.kept.length)
    .map((k) => (g.deal + 1 + k) % g.kept.length)
    .map((w) => ({ w, crib: 0, cards: g.kept[w] }))
  list.push({ w: g.deal, crib: 1, cards: g.crib })
  for (const s of list) Object.assign(s, cribScore(s.cards, g.cut, !!s.crib))
  g.auto = 0
  g.log = ''
  g.shown = []
  g.sel = []
  if (id === 705) {
    g.count = list
    g.phase = 'count'
    return nextCount()
  }
  g.phase = 'show'
  for (const s of list) {
    g.shown.push(s)
    peg(s.w, s.n)
    if (g.end) return
  }
  if (id === 704 && g.round === 5)
    finish(false, `You have ${g.score[0]} points after five deals. You need 61.`)
}

// --- Muggins. Each hand is counted out loud, and points that are missed go to the other side.
function nextCount() {
  const s = g.count[0]
  if (!s) {
    g.phase = 'show'
    return
  }
  // A rival slips now and then, most often in rich hands: one part of the count is forgotten.
  if (s.w) s.claim = s.n && below(10) < (s.n > 5 ? 4 : 2) ? s.n - pick(s.parts)[0] : s.n
}
function countHand(n) {
  const s = g.count.shift(),
    counted = `The ${s.crib ? 'crib' : 'hand'} is worth ${s.n}.`
  let taken = 0
  if (s.w) {
    // You only win the missing points by naming the right number.
    taken = n === s.n ? s.n - s.claim : 0
    g.log =
      taken > 0
        ? `Muggins! Your rival said ${s.claim}. You take the other ${taken}.`
        : n > s.claim && n !== s.n
          ? `Not quite. ${counted}`
          : s.claim < s.n
            ? `${counted} Your rival said ${s.claim}, and you let it go.`
            : `Correct. Your rival pegs ${s.claim}.`
    s.got = s.claim
  } else {
    s.got = Math.min(n, s.n)
    taken = s.n - s.got
    g.log = taken
      ? `Muggins! ${counted} Your rival takes the other ${taken}.`
      : n > s.n
        ? `That is too many. ${counted}`
        : `Right, ${s.n}.`
  }
  s.taken = taken
  g.sel = []
  g.shown.push(s)
  peg(s.w, s.got)
  peg(1 - s.w, taken)
  if (!g.end) nextCount()
}
const countDraft = () => g.sel[0] ?? g.count[0].claim ?? 0

function cribbage(mode, x) {
  if (mode === 'init') {
    const { seats } = cribTable()
    g.score = Array(seats === 4 ? 2 : seats).fill(0)
    g.was = [...g.score]
    dealCrib(below(seats))
    g.log =
      id === 704
        ? 'Every crib is yours.'
        : `${whoIs(g.deal)} ${verb(g.deal, 'deal')} first, so the crib is ${g.deal && seats < 3 ? 'theirs' : ownerOf(g.deal)}.`
    if (id === 701) {
      // Counting first is worth less than having the crib, so the other player gets a start.
      g.score[1 - g.deal] = 3
      g.log += ` ${whoIs(1 - g.deal)} ${verb(1 - g.deal, 'start')} with 3 points to make up for it.`
    }
  } else if (mode === 'step') playCribCard(g.turn, playChoice(g.turn))
  else if (mode === 'play') {
    g.msg = ''
    const { give } = cribTable()
    if (x === -2) {
      const next = after(g.deal)
      dealCrib(next)
      g.log = id === 704 ? '' : `The crib is ${ownerOf(next)} this time.`
    } else if (x === -3) countHand(countDraft())
    else if (x === -4 || x === -5)
      g.sel = [Math.min(29, Math.max(0, countDraft() + (x === -4 ? 1 : -1)))]
    else if (g.phase === 'crib') {
      if (x === -1) {
        const gifts = g.h.map((h, w) => (w ? cribChoice(h, ownCrib(w)) : g.sel))
        g.crib = gifts.flat()
        g.h = g.h.map((h, w) => h.filter((c) => !gifts[w].includes(c)))
        // Every crib has four cards. With fewer players the deck adds what is missing.
        while (g.crib.length < 4) g.crib.push(g.d.pop())
        g.kept = g.h.map((h) => [...h])
        g.cut = g.d.pop()
        g.phase = 'play'
        g.sel = []
        g.rolled = true
        g.log = `The ${face(g.cut)} is turned up.`
        if (R(g.cut) === 11) {
          g.log += ` ${whoIs(g.deal)} ${verb(g.deal, 'peg')} 2 for the jack.`
          peg(g.deal, 2)
          if (g.end) return
        }
        if (id === 704) {
          const words = g.log
          startCount()
          g.log = words
          return
        }
        g.turn = after(g.deal)
        g.auto = g.turn ? 1000 : 0
      } else if (g.sel.includes(x)) g.sel = g.sel.filter((c) => c !== x)
      else g.sel = [...g.sel, x].slice(-give)
    } else if (g.phase === 'play') {
      if (!canPlay(0).includes(x)) {
        g.msg = `That would go past 31. The count is ${pileCount()}.`
        motion.toast(g.msg)
      } else playCribCard(0, x)
    }
  } else return cribView()
}
function playCribCard(w, c) {
  remove(g.h[w], c)
  g.pile.push({ c, w })
  g.lastBy = w
  const s = pegScore(g.pile.map((x) => x.c))
  g.auto = 0
  g.log =
    `${whoIs(w)} played ${face(c)} for ${pileCount()}.` +
    (s.n
      ? ` ${w ? (g.h.length > 2 ? whoIs(w) + ' pegs' : 'They peg') : 'You peg'} ${s.n} for ${s.why}.`
      : '')
  peg(w, s.n)
  if (!g.end) settleTurn(after(w))
}
function pegBoard(front = g.score, behind = g.was) {
  // A lane of sixty holes for each side and one finishing hole. Each side has a front and a back
  // peg. A phone folds the lanes in half so the holes stay large enough to count.
  const lanes = front.length,
    fold = innerWidth < 600 ? 30 : 60,
    wide = 9 + fold * 1.66,
    group = lanes * 3.4 + 0.8,
    tall = group * (60 / fold) + 1.8,
    spot = (n, w) => {
      if (n > 60) return [wide - 3, tall - 1.3 - lanes * 1.7]
      const k = Math.max(0, n - 1) % fold
      return [
        n < 1 ? 1.6 : 4 + k * 1.55 + Math.floor(k / 5) * 0.55,
        3 + (lanes - 1 - w) * 3.4 + (n > fold ? group : 0),
      ]
    },
    dot = (n, w, r, kind = '') => {
      const [x, y] = spot(n, w)
      return `<circle ${kind} cx="${x}" cy="${y}" r="${r}"/>`
    }
  const lane = (w) =>
    arr(60)
      .map((n) => dot(n + 1, w, 0.34))
      .join('') +
    dot(behind[w], w, 0.7, `class="peg w${w}"`) +
    dot(front[w], w, 0.95, `class="peg w${w}"`)
  return `<svg class="pegboard" viewBox="0 0 ${wide} ${tall}" role="img" aria-label="${front.map((n, w) => (w ? (lanes > 2 ? ['', 'West', 'East'][w] : 'rival') : 'You') + ' ' + n).join(', ')}, first to 61">${dot(61, 0, 0.7)}${arr(lanes).reverse().map(lane).join('')}</svg>`
}
function cribView() {
  const { seats, give } = cribTable(),
    count = pileCount(),
    mine = g.phase === 'play' && !g.turn && !g.auto,
    names = sideNames(),
    say = (w) => `<span class="of${w}">${names[w]} ${g.score[w]}</span>`,
    top = `<div class="pegs">${seats > 1 ? `<div>${names.map((_, w) => (w ? say(w) : '')).join('')}</div>` : ''}${pegBoard()}<div>${say(0)}${id === 704 ? `<span>Deal ${g.round} of 5</span>` : ''}</div></div>`,
    owner = 'Crib · ' + ownerOf(g.deal).replace('your ', ''),
    title = (s) =>
      s.crib
        ? 'Crib, ' + ownerOf(s.w).replace('your ', '')
        : s.w
          ? seats > 2
            ? whoIs(s.w)
            : 'Rival'
          : 'You',
    reasons = (s) => s.parts.map(([n, t]) => t + ' ' + n).join(' · ') || 'nothing this time'
  if (g.phase === 'count' && !g.end) {
    const s = g.count[0],
      n = countDraft()
    return [
      top +
        `<div class="showrow"><div class="counted big"><div class="cap">${title(s)}</div>${hand(s.cards)}</div><div><div class="cap">Turned</div>${card(g.cut)}</div></div>` +
        (s.w ? `<div class="sign">“${s.claim}”</div>` : '') +
        `<div class="stepper">${btn('−', 'act(-5)', 'step', !n)}<b aria-live="polite">${n}</b>${btn('+', 'act(-4)', 'step', n > 28)}</div>`,
      s.w ? `Your rival counts ${s.claim}` : `Count ${s.crib ? 'your crib' : 'your hand'}`,
      (g.log ? g.log + ' ' : '') +
        (s.w
          ? 'Is that everything? If they missed points, set the right number and take them.'
          : 'Fifteens, pairs, runs, flush and jack. What you miss goes to your rival.'),
      action(s.w ? (n === s.claim ? 'Agree' : `Muggins! It is ${n}`) : `I count ${n}`, -3),
    ]
  }
  if (g.phase === 'show' || g.phase === 'count' || (g.end && g.shown))
    return [
      top +
        `<div class="showrow"><div class="${g.shown.length > 3 ? 'many' : ''}">${g.shown
          .map(
            (s) =>
              `<div class="counted"><div class="cap">${title(s)} · <b>${s.n}</b>${s.taken ? ` (${s.taken} taken)` : ''}</div>${hand(s.cards)}<small>${reasons(s)}</small></div>`,
          )
          .join('')}</div><div><div class="cap">Turned</div>${card(g.cut)}</div></div>`,
      'Counting the hands',
      (g.log ? g.log + ' ' : '') +
        (id === 704
          ? 'Your hand and your crib both count. Reach 61 in five deals.'
          : 'Every hand uses the turned card as an extra card. The dealer counts last.'),
      action('Next deal', -2),
    ]
  const others = arr(seats - 1).map((k) => k + 1)
  return [
    top +
      (seats > 2
        ? `<div class="others">${others
            .map(
              (w) =>
                `<div class="${g.phase === 'play' && g.turn === w ? 'busy' : ''}"><div class="cap">${whoIs(w)}</div>${hand(g.h[w].map(() => -1))}</div>`,
            )
            .join('')}</div>`
        : seats > 1
          ? hand(g.h[1].map(() => -1))
          : '') +
      `<div class="cribmid"><div><div class="cap">${owner}</div>${card(g.crib.length ? -1 : null)}</div><div data-drop>${
        seats > 1
          ? `<div class="cap">Count ${count}</div><div class="hand fan">${g.pile.map((x) => card(x.c)).join('') || card(null)}</div>`
          : ''
      }</div><div><div class="cap">Turned</div>${card(g.cut)}</div></div>` +
      hand(g.h[0], true, g.sel, mine ? canPlay(0) : null),
    g.phase === 'crib' ? 'Fill the crib' : mine ? 'Play a card' : whoIs(g.turn) + ' is playing',
    (g.log ? g.log + ' ' : '') +
      (g.phase === 'crib'
        ? `Choose ${give > 1 ? 'two cards' : 'one card'} for ${g.deal ? ownerOf(g.deal) : 'your own'} crib.`
        : mine
          ? 'Aim for 15, 31, pairs and runs.'
          : ''),
    g.phase === 'crib' ? action('Put in the crib', -1, 'primary', g.sel.length !== give) : '',
  ]
}
function cribHint() {
  if (g.auto || g.end) return null
  if (g.phase === 'show') return { text: 'Deal the next hand.', from: '-2' }
  if (g.phase === 'count') {
    const s = g.count[0],
      n = countDraft(),
      why = s.parts.map(([p, t]) => `${t} ${p}`).join(', ') || 'nothing at all'
    return {
      text:
        s.w && s.claim === s.n
          ? `Agree. There is ${why}.`
          : `${s.w ? 'They missed something. ' : ''}Count ${why}. That makes ${s.n}.`,
      from: n < s.n ? '-4' : n > s.n ? '-5' : '-3',
    }
  }
  if (g.phase === 'crib') {
    const two = cribChoice(g.h[0], ownCrib(0)),
      wrong = [...two.filter((c) => !g.sel.includes(c)), ...g.sel.filter((c) => !two.includes(c))]
    if (!wrong.length)
      return {
        text:
          two.length > 1
            ? 'Those two are right. Put them in the crib.'
            : 'Good. Put it in the crib.',
        from: '-1',
      }
    return {
      text: `Give up ${two.map(face).join(' and ')}. The cards you keep score the most on average.`,
      from: wrong.map(String),
    }
  }
  const c = playChoice(0),
    s = pegScore([...g.pile.map((x) => x.c), c]),
    now = pileCount() + V(c)
  return {
    text:
      `Play ${face(c)}. ` +
      (s.n
        ? `It makes ${s.why} for ${s.n}.`
        : now === 5 || now === 21
          ? 'Your other choices are no better.'
          : `It brings the count to ${now} without setting up your rival.`),
    from: String(c),
    to: '[data-drop]',
  }
}
sets.cribbage.help = {
  hint: cribHint,
  coach: () => cribHint()?.text,
  targets: (card) => (g.phase === 'play' && !g.auto ? null : []),
  why: () => `That card would take the count past 31.`,
}
