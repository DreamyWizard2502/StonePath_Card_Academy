// Cribbage for two. g.deal is the dealer. g.h are the cards still to play, g.kept the full hands.
const goal61 = 61
const subsets = arr(32)
  .slice(1)
  .map((m) => arr(5).filter((i) => (m >> i) & 1))
// Points in four cards and the turned card, with the reasons.
function cribScore(four, cut, crib = false) {
  const all = [...four, cut],
    parts = []
  const fifteens = subsets.filter((s) => sum(s.map((i) => V(all[i]))) === 15).length
  if (fifteens) parts.push([fifteens * 2, fifteens > 1 ? fifteens + ' fifteens' : 'a fifteen'])
  const pairs = subsets.filter((s) => s.length === 2 && R(all[s[0]]) === R(all[s[1]])).length
  if (pairs)
    parts.push([
      pairs * 2,
      { 1: 'a pair', 2: 'two pairs', 3: 'three of a kind', 6: 'four of a kind' }[pairs] ||
        pairs + ' pairs',
    ])
  for (const n of [5, 4, 3]) {
    const runs = subsets.filter((s) => {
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
    parts.push([S(cut) === S(four[0]) ? 5 : 4, 'a flush'])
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
const whoIs = (w) => (w ? 'Your rival' : 'You')
function peg(w, n) {
  if (!n || g.end) return
  g.was[w] = g.score[w]
  g.score[w] = Math.min(goal61, g.score[w] + n)
  if (g.score[w] === goal61) finish(!w, `Final score: you ${g.score[0]}, rival ${g.score[1]}.`)
}
function dealCrib(dealer) {
  const d = shuffle(arr(52))
  Object.assign(g, {
    d,
    deal: dealer,
    h: [sort(d.splice(0, 6)), sort(d.splice(0, 6))],
    crib: [],
    cut: null,
    pile: [],
    done: [],
    phase: 'crib',
    sel: [],
    lastBy: null,
  })
  g.h[0].sort((a, b) => R(a) - R(b))
}
// The best two cards to give away, judged over every card that might turn up.
function cribChoice(hand, own) {
  const unseen = arr(52).filter((c) => !hand.includes(c))
  const pairs = hand.flatMap((a, i) => hand.slice(i + 1).map((b) => [a, b]))
  return best(pairs, ([a, b]) => {
    const keep = hand.filter((c) => c !== a && c !== b),
      gift =
        (V(a) + V(b) === 15 ? 2 : 0) +
        (R(a) === R(b) ? 2 : 0) +
        ([a, b].some((c) => R(c) === 5) ? 1.2 : 0) +
        (Math.abs(R(a) - R(b)) === 1 ? 0.7 : 0)
    return sum(unseen.map((c) => cribScore(keep, c).n)) / unseen.length + (own ? gift : -gift)
  })
}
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
  g.turn = next
  const free = [0, 1].map((w) => canPlay(w).length > 0)
  if (!free[0] && !free[1]) {
    const count = pileCount()
    if (count && count < 31) {
      peg(g.lastBy, 1)
      g.log += ` ${whoIs(g.lastBy)} ${g.lastBy ? 'pegs' : 'peg'} 1 for the last card.`
      if (g.end) return
    }
    g.done.push(...g.pile)
    g.pile = []
    if (!g.h[0].length && !g.h[1].length) return showHands()
    g.turn = g.h[1 - g.lastBy].length ? 1 - g.lastBy : g.lastBy
  } else if (!free[next]) {
    g.turn = 1 - next
    g.log += ` ${next ? 'Your rival says' : 'You say'} go.`
  }
  g.auto = g.turn ? 900 : 0
}
function showHands() {
  g.phase = 'show'
  g.auto = 0
  g.shown = []
  g.log = ''
  for (const [w, crib] of [
    [1 - g.deal, 0],
    [g.deal, 0],
    [g.deal, 1],
  ]) {
    const cards = crib ? g.crib : g.kept[w],
      s = cribScore(cards, g.cut, !!crib)
    g.shown.push({ w, crib, cards, ...s })
    peg(w, s.n)
    if (g.end) return
  }
}
function cribbage(mode, x) {
  if (mode === 'init') {
    g.score = [0, 0]
    g.was = [0, 0]
    dealCrib(below(2))
    g.log = g.deal
      ? 'Your rival deals first, so the crib is theirs.'
      : 'You deal first, so the crib is yours.'
  } else if (mode === 'step') playCribCard(1, playChoice(1))
  else if (mode === 'play') {
    g.msg = ''
    if (x === -2) {
      const next = 1 - g.deal
      dealCrib(next)
      g.log = next ? 'The crib is your rival’s this time.' : 'The crib is yours this time.'
    } else if (g.phase === 'crib') {
      if (x === -1) {
        const theirs = cribChoice(g.h[1], g.deal === 1)
        g.crib = [...g.sel, ...theirs]
        g.h[0] = g.h[0].filter((c) => !g.sel.includes(c))
        g.h[1] = g.h[1].filter((c) => !theirs.includes(c))
        g.kept = g.h.map((h) => [...h])
        g.cut = g.d.pop()
        g.phase = 'play'
        g.sel = []
        g.rolled = true
        g.log = `The ${face(g.cut)} is turned up.`
        if (R(g.cut) === 11) {
          g.log += ` ${whoIs(g.deal)} ${g.deal ? 'pegs' : 'peg'} 2 for the jack.`
          peg(g.deal, 2)
          if (g.end) return
        }
        g.turn = 1 - g.deal
        g.auto = g.turn ? 1000 : 0
      } else if (g.sel.includes(x)) g.sel = g.sel.filter((c) => c !== x)
      else g.sel = [...g.sel, x].slice(-2)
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
    (s.n ? ` ${w ? 'They peg' : 'You peg'} ${s.n} for ${s.why}.` : '')
  peg(w, s.n)
  if (!g.end) settleTurn(1 - w)
}
function pegBoard(front = g.score, behind = g.was) {
  // Two lanes of sixty holes and one finishing hole. Each side has a front and a back peg.
  // A phone folds the lanes in half so the holes stay large enough to count.
  const fold = innerWidth < 600 ? 30 : 60,
    wide = 9 + fold * 1.66,
    tall = fold < 60 ? 17 : 9.4,
    spot = (n, w) => {
      if (n > 60) return [wide - 3, tall - 4.7]
      const k = Math.max(0, n - 1) % fold
      return [
        n < 1 ? 1.6 : 4 + k * 1.55 + Math.floor(k / 5) * 0.55,
        (w ? 3 : 6.4) + (n > fold ? 7.6 : 0),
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
  return `<svg class="pegboard" viewBox="0 0 ${wide} ${tall}" role="img" aria-label="You ${front[0]}, rival ${front[1]}, first to 61">${dot(61, 0, 0.7)}${lane(1)}${lane(0)}</svg>`
}
function cribView() {
  const count = pileCount(),
    mine = g.phase === 'play' && !g.turn && !g.auto,
    top = `<div class="pegs"><span>Rival ${g.score[1]}</span>${pegBoard()}<span>You ${g.score[0]}</span></div>`,
    owner = `Crib · ${g.deal ? 'rival’s' : 'yours'}`
  if (g.phase === 'show' || (g.end && g.shown))
    return [
      top +
        `<div class="showrow"><div>${g.shown
          .map(
            (s) =>
              `<div class="counted"><div class="cap">${s.crib ? 'Crib, ' + (s.w ? 'rival’s' : 'yours') : s.w ? 'Rival' : 'You'} · <b>${s.n}</b></div>${hand(s.cards)}<small>${s.parts.map(([n, t]) => t + ' ' + n).join(' · ') || 'nothing this time'}</small></div>`,
          )
          .join('')}</div><div><div class="cap">Turned</div>${card(g.cut)}</div></div>`,
      'Counting the hands',
      'Every hand uses the turned card as a fifth card. The dealer counts last.',
      action('Next deal', -2),
    ]
  return [
    top +
      hand(g.h[1].map(() => -1)) +
      `<div class="cribmid"><div><div class="cap">${owner}</div>${card(g.crib.length ? -1 : null)}</div><div data-drop><div class="cap">Count ${count}</div><div class="hand fan">${g.pile.map((x) => card(x.c)).join('') || card(null)}</div></div><div><div class="cap">Turned</div>${card(g.cut)}</div></div>` +
      hand(g.h[0], true, g.sel, mine ? canPlay(0) : null),
    g.phase === 'crib' ? 'Fill the crib' : mine ? 'Play a card' : 'Your rival is playing',
    (g.log ? g.log + ' ' : '') +
      (g.phase === 'crib'
        ? `Choose two cards for ${g.deal ? 'your rival’s' : 'your own'} crib.`
        : mine
          ? 'Aim for 15, 31, pairs and runs.'
          : ''),
    g.phase === 'crib' ? action('Put in the crib', -1, 'primary', g.sel.length !== 2) : '',
  ]
}
function cribHint() {
  if (g.auto || g.end) return null
  if (g.phase === 'show') return { text: 'Deal the next hand.', from: '-2' }
  if (g.phase === 'crib') {
    const two = cribChoice(g.h[0], g.deal === 0),
      wrong = [...two.filter((c) => !g.sel.includes(c)), ...g.sel.filter((c) => !two.includes(c))]
    if (!wrong.length) return { text: 'Those two are right. Put them in the crib.', from: '-1' }
    return {
      text: `Give up ${two.map(face).join(' and ')}. The four you keep score the most on average.`,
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
