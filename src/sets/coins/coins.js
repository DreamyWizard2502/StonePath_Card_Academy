// Penney's Game, Matching Pennies and Swap the Coins.
const coin2 = (n, look = '', tap = '') =>
  `<${tap ? 'button' : 'span'} class="die coin ${n == null ? 'blankcoin' : n ? 'tails' : 'heads'} ${look}" aria-label="${n == null ? 'Any side' : n ? 'Tails' : 'Heads'}" ${tap ? `onclick="${tap}"` : ''}><b>${n == null ? '?' : 'HT'[n]}</b></${tap ? 'button' : 'span'}>`
const three = (p) => '<span class="trio">' + p.map((n) => coin2(n, 'small')).join('') + '</span>',
  threeName = (p) => p.map((n) => (n ? 'tails' : 'heads')).join(', '),
  // The winning answer: the opposite of their second flip, then their first two.
  counter = (p) => [1 - p[1], p[0], p[1]]
const penney = {
  init() {
    g.score = [0, 0]
    g.round = 0
    this.ready()
  },
  ready() {
    g.pattern = [null, null]
    g.flips = []
    g.phase = 'pick'
    if (g.round % 2) g.pattern[1] = [below(2), below(2), below(2)]
  },
  play(x) {
    if (x === 9) {
      g.round++
      return this.ready()
    }
    const mine = [(x >> 2) & 1, (x >> 1) & 1, x & 1]
    if (String(mine) === String(g.pattern[1])) return
    g.pattern[0] = mine
    if (!g.pattern[1]) g.pattern[1] = counter(mine)
    g.phase = 'flip'
    g.auto = 900
    g.rolled = true
  },
  step() {
    g.flips.push(below(2))
    g.rolled = true
    const w = [0, 1].findIndex((w) => String(g.flips.slice(-3)) === String(g.pattern[w]))
    if (w < 0) {
      g.auto = 620
      return
    }
    g.auto = 0
    g.score[w]++
    g.phase = 'next'
    g.log = `${w ? 'Your rival’s' : 'Your'} pattern came up after ${g.flips.length} flips.`
    if (g.score[w] === 4) finish(!w, `${g.log} Final score: ${g.score.join(' to ')}.`)
  },
  view() {
    const recent = g.flips.slice(-9)
    return [
      scoreline2() +
        `<div class="patterns"><div><div class="cap">Yours</div>${three(g.pattern[0] || [null, null, null])}</div><div><div class="cap">Rival</div>${three(g.pattern[1] || [null, null, null])}</div></div>` +
        `<div class="dicerow">${recent.map((n, i) => coin2(n, (i === recent.length - 1 ? 'fresh ' : '') + (g.phase === 'next' && i > recent.length - 4 ? 'held' : ''))).join('') || coin2(null)}</div>` +
        (g.phase === 'pick'
          ? `<div class="choices3">${arr(8)
              .map((x) => {
                const p = [(x >> 2) & 1, (x >> 1) & 1, x & 1],
                  used = String(p) === String(g.pattern[1])
                return `<button class="pickthree" aria-label="${threeName(p)}" onclick="act(${x})" ${used ? 'disabled' : ''}>${three(p)}</button>`
              })
              .join('')}</div>`
          : ''),
      { pick: 'Pick a pattern', flip: 'Flipping', next: 'Point!' }[g.phase],
      g.phase === 'pick'
        ? g.pattern[1]
          ? 'Your rival chose first. Now choose yours.'
          : 'You choose first this time. Your rival answers.'
        : g.phase === 'next'
          ? g.log
          : 'The first pattern to show up takes the point.',
      g.phase === 'next' ? action('Next round', 9) : '',
    ]
  },
  hint() {
    if (g.phase === 'next') return { text: 'Start the next round.', from: '9' }
    const p = g.pattern[1] ? counter(g.pattern[1]) : [0, 1, 1]
    return {
      text: g.pattern[1]
        ? `Pick ${threeName(p)}. It ends with the start of their pattern, so it tends to arrive just before theirs.`
        : `Going first is a handicap. ${threeName(p)} is one of the least bad choices.`,
      from: String(p[0] * 4 + p[1] * 2 + p[2]),
    }
  },
}
const scoreline2 = () =>
  `<div class="scores"><div>You<b>${g.score[0]}</b></div><div>Rival<b>${g.score[1]}</b></div></div>`

// The rival keeps a tally of what you did after each short history and expects it again.
const matching = {
  init() {
    g.score = [0, 0]
    g.past = []
    g.habit = {}
    g.show = null
    g.guess = below(2)
  },
  play(x) {
    const rival = g.guess,
      w = +(x === rival)
    g.show = [x, rival]
    g.score[w]++
    for (const n of [1, 2, 3]) {
      if (g.past.length < n) continue
      const key = g.past.slice(-n).join(''),
        t = (g.habit[key] ??= [0, 0])
      t[x]++
    }
    g.past = [...g.past, x].slice(-60)
    g.rolled = true
    g.guess = this.predict()
    if (g.score[w] === 10) finish(!w, `Final score: ${g.score.join(' to ')}.`)
  },
  predict() {
    for (const n of [3, 2, 1]) {
      const t = g.habit[g.past.slice(-n).join('')]
      if (g.past.length >= n && t && Math.abs(t[0] - t[1]) > 1) return +(t[1] > t[0])
    }
    return below(2)
  },
  view() {
    const s = g.show,
      win = s && s[0] !== s[1]
    return [
      scoreline2() +
        `<div class="patterns"><div><div class="cap">You</div>${coin2(s ? s[0] : null, 'big fresh')}</div><div><div class="cap">Rival</div>${coin2(s ? s[1] : null, 'big fresh')}</div></div>` +
        `<div class="cap">Your last choices: ${
          g.past
            .slice(-12)
            .map((n) => 'HT'[n])
            .join(' ') || 'none yet'
        }</div>`,
      s ? (win ? 'They differ. Your point.' : 'They match. Rival’s point.') : 'Heads or tails?',
      'You want them to differ. Your rival is looking for habits in what you choose.',
      action('Heads', 0) + action('Tails', 1),
    ]
  },
  hint() {
    const flips = g.past.slice(1).filter((n, i) => n !== g.past[i]).length,
      often = g.past.length > 5 && flips / (g.past.length - 1) > 0.65,
      n = below(2)
    return {
      text: often
        ? 'You switch almost every time, and your rival has noticed. Repeat the last one now and then.'
        : `Flip a real coin in your head. This time it says ${n ? 'tails' : 'heads'}. True randomness has no habits to read.`,
      from: often ? String(last(g.past)) : String(n),
    }
  },
}

// --- Swap the Coins. 1 is a penny going right, 2 is a dime going left, 0 the gap.
const coinSteps = (b) =>
  b.flatMap((v, f) => {
    const d = v === 1 ? 1 : -1
    if (!v) return []
    if (b[f + d] === 0) return [{ f, t: f + d }]
    return b[f + d] === 3 - v && b[f + 2 * d] === 0 ? [{ f, t: f + 2 * d }] : []
  })
const slideCoin = (b, m) => b.map((v, i) => (i === m.t ? b[m.f] : i === m.f ? 0 : v))
const swapped = (b) => b.join('') === '2220111'
function swapPath(b) {
  if (swapped(b)) return []
  for (const m of coinSteps(b)) {
    const rest = swapPath(slideCoin(b, m))
    if (rest) return [m, ...rest]
  }
  return null
}
const swap = {
  init() {
    g.b = [1, 1, 1, 0, 2, 2, 2]
    g.names = [1, 2, 3, 0, 4, 5, 6]
    g.n = 0
  },
  play(x, y) {
    const m = coinSteps(g.b).find((m) => m.f === x)
    if (!m) {
      g.msg =
        g.b[x] === 1
          ? 'Pennies only move right, into the gap.'
          : 'Dimes only move left, into the gap.'
      motion.toast(g.msg)
      return
    }
    g.b = slideCoin(g.b, m)
    g.names = slideCoin(g.names, m)
    g.n++
    if (swapped(g.b)) finish(true, `Both sides swapped in ${g.n} moves.`)
  },
  view() {
    const stuck = !g.end && !coinSteps(g.b).length
    return [
      `<div class="track">${g.b
        .map(
          (v, i) =>
            `<div class="cell" data-cell="${i}">${v ? `<button class="card man ${v === 1 ? 'penny' : 'dime'}" onclick="act(${i})" aria-label="${v === 1 ? 'Penny' : 'Dime'} ${g.names[i]}">${v === 1 ? '1¢' : '10¢'}</button>` : ''}</div>`,
        )
        .join('')}</div><div class="tally">Moves <b>${g.n}</b></div>`,
      stuck ? 'Stuck' : 'Swap the two sides',
      stuck
        ? 'Nothing can move. Undo a few steps and try another way.'
        : 'Pennies go right, dimes go left. Slide into the gap or jump over one coin of the other kind.',
    ]
  },
  hint() {
    const path = swapPath(g.b)
    if (!path)
      return {
        text: 'This position cannot be finished any more. Undo until the coins alternate again.',
      }
    const { f, t } = path[0]
    return {
      text:
        Math.abs(f - t) > 1
          ? 'Jump this one. Jump whenever it keeps the coins alternating.'
          : 'Slide this one. Never put two of a kind side by side in the middle.',
      from: String(f),
      to: `[data-cell="${t}"]`,
    }
  },
}
const coinGames = { 900: penney, 901: matching, 902: swap }
function coins(mode, x, y) {
  if (mode === 'play') g.msg = ''
  return coinGames[id][mode](x, y)
}
const coinHint = () => (g.auto || g.end ? null : coinGames[id].hint())
sets.coins.help = {
  hint: coinHint,
  coach: () =>
    id === 901 ? 'Mix it up. Any pattern you repeat can be used against you.' : coinHint()?.text,
  targets: (card) => {
    const f = moveOf(card)?.[0]
    return coinSteps(g.b)
      .filter((m) => m.f === f)
      .map((m) => ({
        el: document.querySelector(`[data-live] [data-cell="${m.t}"]`),
        run: () => act(f),
      }))
  },
}
