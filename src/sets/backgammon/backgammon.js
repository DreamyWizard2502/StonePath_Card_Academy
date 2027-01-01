// Turns, dice and the opponent. g.p and g.pin are the position that table.js describes.
const here = () => ({ p: g.p, pin: g.pin })
// The chance that a side about to roll can land on any of these points (its own numbers).
function hitChance(s, w, targets) {
  if (!targets.length) return 0
  let hits = 0
  for (let a = 1; a < 7; a++)
    for (let b = a; b < 7; b++) {
      const jumps =
        a === b ? arr(4).map((n) => arr(n + 1).map(() => a)) : [[a], [b], [a, b], [b, a]]
      const bar = s.p[w].includes(25)
      const ok = jumps.some((path) =>
        [...new Set(s.p[w])].some((from) => {
          if (!from || (bar && from !== 25) || pinnedAt(s, w, from)) return false
          let at = from
          for (const [n, d] of path.entries()) {
            at -= d
            if (at < 1 || !canLand(s, w, at)) return false
            if (n === path.length - 1) return targets.includes(at)
          }
        }),
      )
      if (ok) hits += a === b ? 1 : 2
    }
  return hits / 36
}
// Higher is better for w, with the other side to roll.
function rate(s, w) {
  const mine = s.p[w],
    theirs = s.p[1 - w],
    at = arr(26).map((p) => countAt(mine, p)),
    foe = arr(26).map((p) => countAt(theirs, 25 - p)),
    contact = Math.max(...mine) > Math.min(...theirs.filter((p) => p).map((p) => 25 - p), 25)
  let n = sum(theirs) - sum(mine) + 9 * (at[0] - countAt(theirs, 0))
  if (!contact) return n * 2 - at.slice(1, 7).filter((c) => !c).length * 0.6
  const loose = arr(24)
    .map((i) => i + 1)
    .filter((p) => at[p] === 1 && (!foe[p] || !pinning()))
  if (pinning()) {
    // Being pinned near the start is a disaster. Pinning a rival there is worth the most.
    for (const p of loose) n -= hitChance(s, 1 - w, [25 - p]) * (p > 6 ? 14 + p : 6 + p)
    for (let p = 1; p < 25; p++) {
      if (pinnedAt(s, 1 - w, 25 - p)) n += 12 + (25 - p) * 1.6
      if (pinnedAt(s, w, p)) n -= 12 + p * 1.6
      if (at[p] > 1) n += p < 13 ? 3 : 1
    }
    return n
  }
  let run = 0,
    wall = 0
  const home = arr(6).filter((i) => at[i + 1] > 1).length
  for (let p = 1; p < 19; p++) {
    run = at[p] > 1 ? run + 1 : 0
    wall = Math.max(wall, run)
    if (at[p] > 1) n += [0, 3, 5, 6, 9, 10, 8, 8, 5][p] || 2
    if (at[p] > 4) n -= (at[p] - 4) * 2
  }
  n += wall > 2 ? (wall - 2) ** 2 * 3 : 0
  for (let p = 19; p < 25; p++) if (at[p] > 1) n += p === 20 || p === 21 ? 9 : 5
  const strong = arr(6).filter((i) => foe[24 - i] > 1).length
  for (const p of loose) n -= hitChance(s, 1 - w, [25 - p]) * ((25 - p) * 0.9 + 4 + strong * 5)
  n += foe[0] * (9 + home * 7)
  n -= at[25] * (6 + strong * 6)
  return n
}
// Try every full turn and keep the best. Different orders often end in the same position.
function bestTurn(s, w, dice) {
  let top = null,
    tried = 0
  const seen = new Set()
  const go = (now, left, path) => {
    const list = left.length ? legal(now, w, left) : []
    if (!list.length) {
      const v = rate(now, w)
      if (!top || v > top.v) top = { v, path }
      tried++
      return
    }
    for (const m of list) {
      const next = shift(now, w, m),
        rest = [...left]
      remove(rest, m.die)
      const key = [...next.p[w]].sort().join() + '|' + next.p[1 - w].join() + rest
      if (seen.has(key) || tried > 900) continue
      seen.add(key)
      go(next, rest, [...path, m])
    }
  }
  go(s, dice, [])
  return top.path
}
function rollDice() {
  const a = below(6) + 1,
    b = below(6) + 1
  g.rolled = true
  g.shown = [a, b]
  g.dice = a === b ? [a, a, a, a] : [a, b]
}
// Every roll is counted, so that anybody can check the dice. w is 0 for you and 1 for the rival.
function countRoll(w) {
  const { n, doubles, faces } = (data.dice.backgammon ??= {
      n: [0, 0],
      doubles: [0, 0],
      faces: [Array(6).fill(0), Array(6).fill(0)],
    }),
    [a, b] = g.shown
  n[w]++
  doubles[w] += a === b
  faces[w][a - 1]++
  faces[w][b - 1]++
}
function showDice() {
  const r = data.dice.backgammon
  if (!r)
    return modal(
      'Your dice so far',
      'Nothing has been rolled yet. The first roll starts the count.',
    )
  const each = (f) => `<td>${f(0)}</td><td>${f(1)}</td>`,
    share = (v, n) => (n ? Math.round((v / n) * 100) + '%' : '–'),
    row = (name, f, fair) => `<tr><th>${name}</th>${each(f)}<td>${fair}</td></tr>`
  modal(
    'Your dice so far',
    'Both of you use the same fair dice. A few dozen rolls can look lopsided. Over hundreds they even out. The roll that decides who starts is not counted.</p>' +
      '<table class="dicelog"><tr><th></th><th>You</th><th>Rival</th><th>Expected</th></tr>' +
      row('Rolls', (w) => r.n[w], '') +
      row('Doubles', (w) => `${r.doubles[w]} · ${share(r.doubles[w], r.n[w])}`, '17%') +
      arr(6)
        .map((i) =>
          row(
            `<span class="die" aria-label="${i + 1}"><b class="pips p${i + 1}"></b></span>`,
            (w) => share(r.faces[w][i], r.n[w] * 2),
            '17%',
          ),
        )
        .join('') +
      '</table><p>',
  )
}
// A checker on the bar has to move first, so it is always the one in hand.
const picked = () => (g.p[0].includes(25) ? 25 : g.sel[0])
// A double is played four times, which surprises people who are new to the game.
function toPlay() {
  const n = g.dice.length
  if (!g.shown || g.shown[0] !== g.shown[1]) return g.dice.join(' and ') + ' to play.'
  return n === 4
    ? `You rolled a double, so you move ${g.dice[0]} four times instead of twice.`
    : `Double: ${n} ${n > 1 ? 'moves' : 'move'} of ${g.dice[0]} left.`
}
// Every place one checker can get to with the dice left, and the dice that take it there.
function trips(from) {
  const list = new Map()
  const go = (s, at, left, path) => {
    for (const m of legal(s, 0, left)) {
      if (m.from !== at) continue
      const rest = [...left]
      remove(rest, m.die)
      if (!list.has(m.to)) list.set(m.to, [...path, m])
      if (m.to) go(shift(s, 0, m), m.to, rest, [...path, m])
    }
  }
  go(here(), from, g.dice, [])
  return list
}
function move(w, m) {
  const hit = !pinning() && m.to && g.p[1 - w].includes(25 - m.to),
    pin = pinning() && m.to && g.p[1 - w].includes(25 - m.to) && !pinnedAt(here(), 1 - w, 25 - m.to)
  Object.assign(g, shift(here(), w, m))
  remove(g.dice, m.die)
  if (hit)
    g.log = w
      ? 'Your rival hit you. That checker starts again from the bar.'
      : 'Hit! Their checker goes to the bar.'
  if (pin)
    g.log = w ? 'Your rival pinned one of your checkers.' : 'Pinned! It cannot move until you do.'
  if (g.p[w].every((p) => !p)) {
    const none = !g.p[1 - w].includes(0),
      deep = none && g.p[1 - w].some((p) => p > 18)
    finish(
      !w,
      (w ? 'Your rival took off the last checker.' : 'You took off your last checker.') +
        (none
          ? deep && !pinning()
            ? ' A backgammon, worth three games.'
            : ' A gammon, worth two games.'
          : ''),
    )
  }
}
function yourTurn() {
  g.turn = 0
  g.phase = 'roll'
  g.auto = 0
  g.dice = []
}
function backgammon(mode, x, y) {
  if (mode === 'init') {
    g.p = [startMen(), startMen()]
    g.pin = {}
    // One die each decides who starts, and those two numbers are the first roll.
    do rollDice()
    while (g.shown[0] === g.shown[1])
    const [a, b] = g.shown
    g.turn = +(b > a)
    g.phase = 'move'
    g.log = `You rolled ${a}, your rival rolled ${b}. ${g.turn ? 'Your rival starts' : 'You start'} with both.`
    if (g.turn) {
      g.plan = bestTurn(here(), 1, g.dice)
      g.auto = 1500
    }
  } else if (mode === 'step') {
    if (!g.plan) {
      rollDice()
      countRoll(1)
      g.plan = bestTurn(here(), 1, g.dice)
      g.log =
        `Your rival rolled ${g.shown.join(' and ')}.` + (g.plan.length ? '' : ' They cannot move.')
      g.auto = g.plan.length ? 900 : 1500
      if (!g.plan.length) g.plan = [null]
      return
    }
    const m = g.plan.shift()
    if (m) move(1, m)
    if (g.end) return
    g.auto = 620
    if (!g.plan.length) {
      delete g.plan
      yourTurn()
    }
  } else if (mode === 'play') {
    g.msg = ''
    if (x === -1) {
      rollDice()
      countRoll(0)
      g.phase = 'move'
      g.log = ''
      if (!legal(here(), 0, g.dice).length) {
        g.dice = []
        g.phase = 'done'
        g.log = 'Nothing can move with this roll.'
      }
    } else if (x === -2) {
      g.turn = 1
      g.phase = 'rival'
      g.dice = []
      g.auto = 350
    } else if (g.phase === 'move') {
      // A gold dot says from and to. A tap on your own checker picks it up instead, unless it
      // could not move anyway: then it means the point below it.
      const from = y == null ? picked() : x,
        path = from == null || (y == null && trips(x).size) ? null : trips(from).get(y ?? x)
      if (path) {
        g.sel = []
        g.log = ''
        for (const m of path) if (!g.end) move(0, m)
        if (!g.end && !legal(here(), 0, g.dice).length) {
          if (g.dice.length) g.log = (g.log + ' No other move is possible.').trim()
          g.dice = []
          g.phase = 'done'
        }
      } else if (g.p[0].includes(x) && trips(x).size) g.sel = g.sel[0] === x ? [] : [x]
      else {
        g.sel = []
        g.msg =
          g.p[0].includes(25) && x !== 25
            ? 'Bring your checker in from the bar first.'
            : pinnedAt(here(), 0, x)
              ? 'That checker is pinned. It has to wait.'
              : 'That checker has no legal move with these dice.'
        motion.toast(g.msg)
      }
    } else if (g.phase === 'roll') motion.toast('Roll the dice first.')
  } else {
    const live = g.phase === 'move' && !g.turn && !g.end,
      held = live ? picked() : null,
      tap = new Map(
        held == null ? [] : [...trips(held).keys()].map((p) => [p, `act(${held},${p})`]),
      ),
      left = [...g.dice],
      shown = g.shown || [],
      twin = shown[0] === shown[1],
      dice =
        g.phase === 'roll' && !g.turn
          ? ''
          : shown
              .map((n, k) => {
                // Two dice, as at a real board. In a double the left one gives its moves first.
                const uses = twin
                  ? Math.min(2, Math.max(0, left.length - (k ? 0 : 2)))
                  : +left.includes(n)
                return bgDie(
                  n,
                  (g.turn ? 'theirs ' : '') + (!uses && g.phase !== 'rival' ? 'used' : 'fresh'),
                  twin ? uses : 0,
                )
              })
              .join('')
    return [
      drawTable(here(), {
        live: live || g.phase === 'roll' || g.phase === 'done',
        tap,
        pick: held,
        dice,
      }) +
        `<div class="cap">Pips to go · you ${pipCount(g.p[0])}, rival ${pipCount(g.p[1])}</div><button class="dicebtn" onclick="showDice()">Check the dice</button>`,
      g.turn
        ? 'Your rival’s turn'
        : { roll: 'Your turn', move: 'Move your checkers', done: 'Turn over' }[g.phase],
      (g.log ? g.log + ' ' : '') +
        (g.turn
          ? ''
          : {
              roll: 'Roll the dice.',
              move:
                held === 25
                  ? 'You were hit. Tap a gold dot at the top right to come back in.'
                  : held != null
                    ? 'Tap a gold dot, or another checker to pick that one up instead.'
                    : `Tap or drag a cream checker. ${toPlay()}`,
              done: 'Undo if you want to change it, or pass the dice.',
            }[g.phase]),
      g.turn
        ? ''
        : g.phase === 'roll'
          ? action('Roll', -1)
          : g.phase === 'done'
            ? action('Done', -2)
            : '',
    ]
  }
}
function bgHint() {
  if (g.auto || g.end) return null
  if (g.phase === 'roll') return { text: 'Roll the dice.', from: '-1' }
  if (g.phase === 'done') return { text: 'Your move is complete. Pass the dice.', from: '-2' }
  const s = here(),
    m = bestTurn(s, 0, g.dice)[0],
    after = shift(s, 0, m),
    foe = m.to && s.p[1].includes(25 - m.to),
    go = `Move from ${m.from === 25 ? 'the bar' : m.from} to ${m.to || 'off the board'}. `
  let why = 'It keeps you moving and leaves less for your rival to aim at.'
  if (m.from === 25) why = 'You have to come in from the bar before anything else.'
  else if (!m.to) why = 'Every checker taken off is one closer to winning.'
  else if (foe && pinning()) why = 'It pins a lone checker, which is stuck until you leave.'
  else if (foe) why = 'It hits a lone checker and sends it all the way back.'
  else if (countAt(after.p[0], m.to) === 2) why = 'Two together are safe, and they block the way.'
  else if (countAt(s.p[0], m.from) === 1) why = 'It takes a lone checker out of danger.'
  return {
    text: go + why,
    from: `[data-point="${m.from}"] .card:last-child`,
    to: `[data-point="${m.to}"]`,
  }
}
sets.backgammon.help = {
  hint: bgHint,
  coach: () => bgHint()?.text,
  targets(card) {
    if (g.phase !== 'move') return []
    const from = Number(card.closest('[data-point]').dataset.point)
    return [...trips(from).keys()].map((p) => ({
      el: document.querySelector(`[data-live] [data-point="${p}"]`),
      run: () => act(from, p),
    }))
  },
  // A double tap plays the bigger die, or goes home if it can.
  double(card) {
    if (g.phase !== 'move') return false
    const from = Number(card.closest('[data-point]').dataset.point),
      m = best(
        [null, ...legal(here(), 0, g.dice).filter((m) => m.from === from)],
        (m) => m?.die || 0,
      )
    if (!m) return false
    g.sel = []
    act(from, m.to)
    return true
  },
}
