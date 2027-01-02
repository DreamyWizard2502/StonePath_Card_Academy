// Turns, dice and the opponent. g.p and g.pin are the position that table.js describes.
const here = () => ({ p: g.p, pin: g.pin, head: g.head })
// The chance that a side about to roll can land on this point (its own number). It looks back from
// the point: is there a checker the right distance away, and is every stop in between open?
function hitChance(s, w, to) {
  if (!canLand(s, w, to)) return 0
  const men = s.p[w],
    bar = men.includes(25),
    from = (p) =>
      p > 24
        ? p === 25 && (bar || men.includes(26))
        : !bar && men.includes(p) && !pinnedAt(s, w, p),
    open = (p) => p < 25 && canLand(s, w, p)
  let hits = 0
  for (let a = 1; a < 7; a++) {
    for (let n = 1, p = to + a; n < 5; n++, p += a) {
      if (from(p)) {
        hits++
        break
      }
      if (!open(p)) break
    }
    for (let b = a + 1; b < 7; b++)
      if (from(to + a) || from(to + b) || (from(to + a + b) && (open(to + a) || open(to + b))))
        hits += 2
  }
  return hits / 36
}
// How good a position is when nobody can be hit: how far ahead you are and how well you block.
function rateRace(s, w) {
  let n = (pipCount(s.p[1 - w]) - pipCount(s.p[w])) * 1
  for (const [side, sign] of [
    [w, 1],
    [1 - w, -1],
  ]) {
    const men = s.p[side],
      foes = s.p[1 - side]
    n += sign * (countAt(men, 0) * 7 - Math.max(0, countAt(men, 24) - 3) * 1.5)
    // Every point you hold in front of rival checkers is one they cannot use. Long rows hurt most.
    let run = 0
    for (let q = 24; q > 0; q--) {
      run = men.includes(facing(q)) ? run + 1 : 0
      if (run) n += sign * Math.min(run, 6) * 0.16 * Math.min(8, foes.filter((p) => p > q).length)
    }
  }
  return n
}
// Higher is better for w, with the other side to roll.
function rate(s, w) {
  if (sameWay()) return rateRace(s, w)
  const mine = s.p[w],
    theirs = s.p[1 - w],
    at = arr(26).map((p) => countAt(mine, p)),
    foe = arr(26).map((p) => countAt(theirs, 25 - p)),
    contact = Math.max(...mine) > Math.min(...theirs.filter((p) => p).map((p) => 25 - p), 25)
  let n = pipCount(theirs) - pipCount(mine) + 9 * (at[0] - countAt(theirs, 0))
  if (!contact) return n * 2 - at.slice(1, 7).filter((c) => !c).length * 0.6
  const loose = arr(24)
    .map((i) => i + 1)
    .filter((p) => at[p] === 1 && (!foe[p] || !pinning()))
  if (pinning()) {
    // Being pinned near the start is a disaster. Pinning a rival there is worth the most.
    for (const p of loose) n -= hitChance(s, 1 - w, 25 - p) * (p > 6 ? 14 + p : 6 + p)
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
  for (const p of loose) n -= hitChance(s, 1 - w, 25 - p) * ((25 - p) * 0.9 + 4 + strong * 5)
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
  return top
}
function rollDice() {
  const a = realDice.next(),
    b = realDice.next()
  g.rolled = true
  g.shown = [a, b]
  g.dice = a === b ? [a, a, a, a] : [a, b]
  // In Narde one checker may leave the head each turn. A first 3-3, 4-4 or 6-6 allows two.
  g.turns ??= [0, 0]
  const first = !g.turns[g.turn]++
  g.head = first && a === b && [3, 4, 6].includes(a) ? 2 : 1
  // In Gul Bara a double brings all the higher doubles with it, after three ordinary turns.
  g.chain = false
  g.more = id === 307 && a === b && g.turns[g.turn] > 3 ? 6 - a : 0
  // In Acey-Deucey a 1 and a 2 earn a double of your choice and another roll.
  g.bonus = id === 306 && a + b === 3
}
// Called when the dice are used up or stuck. True if the same player goes on.
function goesOn() {
  if (g.end || g.dice.length) return false
  if (g.more) {
    const n = 7 - g.more--
    g.dice = [n, n, n, n]
    g.shown = [n, n]
    g.chain = true
    return true
  }
  if (g.bonus === true) {
    g.bonus = 'pick'
    return true
  }
  if (g.bonus === 'double') {
    g.bonus = 'again'
    return true
  }
  return false
}
// The double that helps w most after a 1 and a 2.
const bestDouble = (w) =>
  best(
    arr(6).map((i) => 6 - i),
    (n) => bestTurn(here(), w, [n, n, n, n]).v,
  )
function takeDouble(n) {
  g.dice = [n, n, n, n]
  g.shown = [n, n]
  g.bonus = 'double'
  g.chain = true
}
// What comes after a move: more moves, a double to pick, another roll or the end of the turn.
function afterMove(w) {
  while (!legal(here(), w, g.dice).length) {
    if (!goesOn()) return 'done'
    if (g.bonus === 'pick') return 'pick'
    if (g.bonus === 'again') {
      g.bonus = false
      return 'roll'
    }
  }
  return 'move'
}
// Every roll by the site is counted, so that anybody can check the dice. w is 0 for you and 1 for the rival.
function countRoll(w) {
  if (realDice.trial != null || realDice.typing) return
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
  if (g.chain) return `Now double ${g.dice[0]}: ${n} ${n > 1 ? 'moves' : 'move'} left.`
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
  const hit = !pinning() && !sameWay() && m.to && g.p[1 - w].includes(facing(m.to)),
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
        (waiting()
          ? ` ${g.p[1 - w].filter((p) => p).length} enemy checkers were left, and each is worth a point.`
          : none
            ? deep && !pinning() && !sameWay()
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
  g.more = 0
  g.bonus = false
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
    g.turns = [0, 0]
    g.more = 0
    g.bonus = false
    if (sameWay() || waiting()) {
      // In these games the winner of that throw rolls again to begin.
      g.log = `You rolled ${a}, your rival rolled ${b}. ${g.turn ? 'Your rival starts.' : 'You start.'}`
      g.shown = null
      g.dice = []
      g.phase = g.turn ? 'rival' : 'roll'
      g.auto = g.turn ? 1300 : 0
      return
    }
    if (g.turn) {
      g.plan = bestTurn(here(), 1, g.dice).path
      g.auto = 1500
    }
  } else if (mode === 'step') {
    const think = (words) => {
      g.plan = bestTurn(here(), 1, g.dice).path
      g.log = words + (g.plan.length ? '' : ' They cannot move.')
      g.auto = g.plan.length ? 900 : 1500
      if (!g.plan.length) g.plan = [null]
    }
    if (!g.plan) {
      if (g.phase === 'pick') {
        g.phase = 'rival'
        takeDouble(bestDouble(1))
        return think(`Your rival chose double ${g.shown[0]}.`)
      }
      rollDice()
      countRoll(1)
      return think(`Your rival rolled ${g.shown.join(' and ')}.`)
    }
    const m = g.plan.shift()
    if (m) move(1, m)
    if (g.end) return
    g.auto = 620
    if (!g.plan.length) {
      delete g.plan
      const next = afterMove(1)
      if (next === 'done') yourTurn()
      else if (next === 'move') think(`Your rival goes on with double ${g.shown[0]}.`)
      else {
        g.phase = next === 'pick' ? 'pick' : 'rival'
        g.log =
          next === 'pick'
            ? 'A 1 and a 2: your rival may choose a double.'
            : 'Your rival rolls again.'
        g.auto = 1000
      }
    }
  } else if (mode === 'play') {
    g.msg = ''
    if (x === -1)
      realDice.play(x, () => {
        rollDice()
        countRoll(0)
        g.phase = 'move'
        g.log = ''
        if (!legal(here(), 0, g.dice).length) {
          g.dice = []
          g.phase = 'done'
          g.log = 'Nothing can move with this roll.'
        }
      })
    else if (x < -10) {
      takeDouble(-10 - x)
      g.phase = afterMove(0)
      g.log = g.phase === 'done' ? 'That double cannot be played.' : ''
      if (g.phase === 'done') g.dice = []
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
        if (!g.end) {
          g.phase = afterMove(0)
          if (g.phase === 'roll') g.log = (g.log + ' Well played.').trim()
          if (g.phase === 'done') {
            if (g.dice.length) g.log = (g.log + ' No other move is possible.').trim()
            g.dice = []
          }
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
        : {
            roll: 'Your turn',
            move: 'Move your checkers',
            done: 'Turn over',
            pick: 'Choose a double',
          }[g.phase],
      (g.log ? g.log + ' ' : '') +
        (g.turn
          ? ''
          : {
              roll: g.chain && g.shown ? 'You played it all, so roll again.' : 'Roll the dice.',
              pick: 'A 1 and a 2 let you play any double you like. After that you roll again.',
              move:
                held === 25
                  ? 'You were hit. Tap a gold dot at the top right to come back in.'
                  : held === 26
                    ? 'Tap a gold dot at the top right to bring this checker in.'
                    : held != null
                      ? 'Tap a gold dot, or another checker to pick that one up instead.'
                      : `Tap or drag a cream checker. ${toPlay()}`,
              done: 'Undo if you want to change it, or pass the dice.',
            }[g.phase]),
      (g.turn
        ? ''
        : g.phase === 'roll'
          ? action('Roll', -1)
          : g.phase === 'done'
            ? action('Done', -2)
            : g.phase === 'pick'
              ? arr(6)
                  .map((i) => action(`${i + 1} and ${i + 1}`, -11 - i, 'outline'))
                  .join('')
              : '') + realDice.choice(),
    ]
  }
}
function bgHint() {
  if (g.auto || g.end) return null
  if (g.phase === 'roll') return { text: 'Roll the dice.', from: '-1' }
  if (g.phase === 'done') return { text: 'Your move is complete. Pass the dice.', from: '-2' }
  if (g.phase === 'pick') {
    const n = bestDouble(0)
    return {
      text: `Choose double ${n}. It moves you the furthest and leaves you safest.`,
      from: String(-10 - n),
    }
  }
  const s = here(),
    m = bestTurn(s, 0, g.dice).path[0],
    after = shift(s, 0, m),
    foe = m.to && !sameWay() && s.p[1].includes(facing(m.to)),
    go =
      m.from === 26
        ? `Bring a checker in on ${m.to}. `
        : `Move from ${m.from === 25 ? 'the bar' : m.from} to ${m.to || 'off the board'}. `,
    wall = (p) => {
      let low = p,
        high = p
      while (after.p[0].includes(low - 1) && low > 1) low--
      while (after.p[0].includes(high + 1) && high < 23) high++
      return high - low + 1
    }
  let why = 'It keeps you moving and leaves less for your rival to aim at.'
  if (m.from === 25) why = 'You have to come in from the bar before anything else.'
  else if (!m.to) why = 'Every checker taken off is one closer to winning.'
  else if (foe && pinning()) why = 'It pins a lone checker, which is stuck until you leave.'
  else if (sameWay())
    why =
      wall(m.to) > 2
        ? 'It makes a row that your rival has to get past.'
        : m.from === 24
          ? 'It brings another checker off the starting pile.'
          : 'It keeps you moving and gives you another point to stand on.'
  else if (foe) why = 'It hits a lone checker and sends it all the way back.'
  else if (countAt(after.p[0], m.to) === 2) why = 'Two together are safe, and they block the way.'
  else if (m.from === 26) why = 'The sooner they are all in, the more choice you have.'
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
