// Two players take turns and nothing is hidden: chess, checkers, mancala, nim and so on.
// A game is a plain object of rules in duels[number]. This file supplies the opponent, the
// hints, the taps and drags, and the lesson diagrams. You are side 0 and the rival is side 1.
//
//   start()      first position. It must hold t, the side to move
//   moves(s)     legal moves: { t: cell } to place, or { f: cell, t: cell } to move a piece
//   play(s, m)   the next position, leaving s alone
//   over(s)      null, or { win: 0 | 1 | -1 for a draw, why }
//   score(s, w)  how good s looks to side w, when the search stops
//   draw(s)      the table, built with cell() and man()
//   say(s, m)    why a move is good, in words
//   goal         one line for the side of the table
//   read(text)   a position for a lesson diagram, and at(name) for its cells
//   Optional: fast { moves, over, noisy } for searching, level, why(s, cell), repeat,
//   root (use the short list of moves for the first step too), way(s, m) for sow.js,
//   notice(s) { title, text, buttons } when the table needs explaining,
//   rival { begin(), ponder(), move(), buttons() } for an opponent you can choose, see rival.js
const duels = {}

// --- Search: look ahead a little deeper each time until the clock runs out.
function think(s, { ms = 110, depth = 6, slack = 0, slip = 0 } = {}) {
  const game = duels[id],
    fast = { moves: game.moves, over: game.over, ...game.fast },
    me = s.t,
    stop = performance.now() + ms
  let late = false,
    nodes = 0
  function value(s, d, a, b) {
    if (!(++nodes & 63) && performance.now() > stop) late = true
    if (late) return 0
    const end = fast.over(s)
    if (end) return end.win < 0 ? 0 : (end.win === me ? 1 : -1) * (1e6 + d)
    const mine = s.t === me
    let moves
    if (d <= 0) {
      const now = game.score(s, me)
      if (!fast.noisy || d < -5) return now
      // Do not stop in the middle of a trade.
      if (mine ? now >= b : now <= a) return now
      if (mine) a = Math.max(a, now)
      else b = Math.min(b, now)
      moves = fast.noisy(s)
      if (!moves.length) return now
    } else moves = fast.moves(s)
    let top = d <= 0 ? (mine ? a : b) : mine ? -Infinity : Infinity
    for (const m of moves) {
      const v = value(game.play(s, m), d - 1, a, b)
      if (late) return 0
      if (mine ? v > top : v < top) top = v
      if (mine) a = Math.max(a, v)
      else b = Math.min(b, v)
      if (a >= b) break
    }
    return top
  }
  let list = shuffle((game.root ? fast : game).moves(s).map((m) => ({ m, v: 0 })))
  if (list.length < 2) return list[0]?.m
  if (slip && below(100) < slip * 100) depth = 1
  for (let d = 1; d <= depth && !late; d++) {
    let top = -Infinity
    const next = []
    for (const { m } of list) {
      const v = value(game.play(s, m), d - 1, top - slack - 1, Infinity)
      if (late) break
      next.push({ m, v })
      top = Math.max(top, v)
    }
    // A search cut short still knows whether an earlier favorite holds up.
    if (late && d > 1 && next.length < list.length) break
    list = next.sort((x, y) => y.v - x.v)
    if (Math.abs(top) >= 1e6) break
  }
  return pick(list.filter((x) => x.v >= list[0].v - slack)).m
}

// --- Drawing: look says which cells can be tapped, which glow and whether pieces are live.
let look = {}
const cell = (i, inner = '', kind = '') =>
  `<div class="cell ${kind}${look.last?.includes(i) ? ' last' : ''}${look.glow?.includes(i) ? ' glow' : ''}" data-cell="${i}">${inner}${
    look.tap?.has(i)
      ? `<button class="land" aria-label="${look.name ? look.name(i) : 'Place ' + (i + 1)}" onclick="${look.tap.get(i)}"></button>`
      : ''
  }</div>`
function man(i, label, kind = '', inner = '') {
  const tag = look.live ? 'button' : 'div'
  return `<${tag} class="card man ${kind}${look.sel === i ? ' pick' : ''}" aria-label="${label}"${look.live ? ` onclick="act(${i})"` : ''}>${inner}</${tag}>`
}
const freeze = (value) => JSON.parse(JSON.stringify(value))

function duelCommit(m) {
  const game = duels[id]
  motion.way = game.way?.(g.s, m)
  g.s = game.play(g.s, m)
  g.last = [m.f, m.t].filter((c) => c != null)
  g.sel = []
  g.auto = 0
  let end = game.over(g.s)
  if (!end && game.repeat) {
    const key = game.repeat(g.s)
    g.seen = { ...g.seen, [key]: (g.seen?.[key] || 0) + 1 }
    if (g.seen[key] > 2) end = { win: -1, why: 'The same position came up three times.' }
  }
  if (end) finish(end.win < 0 ? null : !end.win, end.why)
  else if (g.s.t) {
    g.auto = game.notice?.(g.s) ? 2600 : game.pace || 620
    game.rival?.ponder()
  }
}
function duel(mode, x, y) {
  const game = duels[id]
  if (mode === 'init') {
    g.s = game.start()
    g.last = []
    g.auto = g.s.t ? 900 : 0
    game.rival?.begin()
  } else if (mode === 'step') {
    const m = game.rival ? game.rival.move() : think(g.s, game.level)
    if (m) duelCommit(m)
    else g.auto = 150
  } else if (mode === 'play') {
    const moves = game.moves(g.s),
      from = y == null ? g.sel[0] : x,
      to = y ?? x
    g.msg = ''
    const m = moves.find((m) => m.t === to && (m.f == null || m.f === from))
    if (m) duelCommit(m)
    else if (moves.some((m) => m.f === x)) g.sel = g.sel[0] === x ? [] : [x]
    else {
      g.sel = []
      g.msg = game.why?.(g.s, x) || 'Nothing can move there right now.'
      motion.toast(g.msg)
    }
  } else {
    const tap = new Map()
    if (!g.auto && !g.end)
      for (const m of game.moves(g.s))
        if (m.f == null ? !m.piece : m.f === g.sel[0]) tap.set(m.t, `act(${m.t})`)
    look = { tap, live: !g.end, last: g.last, sel: g.sel[0], name: game.name }
    const notice = game.notice?.(g.s)
    return [
      game.draw(g.s),
      notice?.title || (g.auto ? 'Your rival is thinking' : game.title?.(g.s) || 'Your turn'),
      notice?.text || game.goal,
      notice?.buttons || game.rival?.buttons() || '',
      game.goal,
    ]
  }
}
let advised = {}
function duelHint(ms = 220) {
  if (g.auto || g.end) return null
  if (advised.s !== g.s) advised = { s: g.s, m: think(g.s, { ms, depth: duels[id].sight || 7 }) }
  const m = advised.m,
    spot = (c) => `[data-cell="${c}"]`
  return {
    text: duels[id].say(g.s, m),
    from: m.f == null ? spot(m.t) : spot(m.f) + ' .card',
    to: m.f == null ? null : spot(m.t),
  }
}
const duelHelp = {
  hint: () => duelHint(),
  coach: () => duelHint(70)?.text,
  targets(card) {
    const from = Number(card.closest('[data-cell]').dataset.cell)
    return duels[id]
      .moves(g.s)
      .filter((m) => m.f === from)
      .map((m) => ({
        el: document.querySelector(`[data-live] [data-cell="${m.t}"]`),
        run: () => act(from, m.t),
      }))
  },
}
// Lesson diagrams: "board <position> *cell !cell". The marks work as they do for cards.
// "board #400 <position>" borrows the board of game 400, for the basics that every game shows.
function duelDiagram(row, solved) {
  const [, other, rest] = /^(?:#(\d+) )?(.*)$/.exec(row),
    game = duels[other || id],
    [text, ...marks] = rest.split(' '),
    named = (mark) => marks.filter((m) => m[0] === mark).map((m) => game.at(m.slice(1))),
    right = named('!'),
    begin = game.read(text)
  let s = begin
  look = { glow: [...named('*'), ...(solved ? right : [])] }
  if (right.length && !solved) {
    look.tap = new Map(arr(game.cells).map((c) => [c, `lessonTap(${right.includes(c)},this)`]))
  }
  // In a sowing game the right answer is played out.
  if (right.length && solved && game.way) {
    motion.way = game.way(s, { t: right[0] })
    s = game.play(s, { t: right[0] })
  }
  return game.draw(s)
}
const duelLessons = { diagram: duelDiagram }
