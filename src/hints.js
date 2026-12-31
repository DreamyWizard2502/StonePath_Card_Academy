// What a good player would do next, which drops are legal, and why a card is dimmed.
// Hints use only what the player can see. FreeCell is an open game, so it gets a search.
const moveOf = (el) => {
  const m = /act\((-?\d+)(?:,(-?\d+))?\)/.exec(el?.getAttribute('onclick') || '')
  return m && [Number(m[1]), Number(m[2] || 0)]
}
const spot = (key) => {
  if (key == null) return null
  const el = document.querySelector(
    '[data-live] ' + ('.['.includes(key[0]) ? key : '[onclick="act(' + key + ')"]'),
  )
  // Point at the top card of a pile, or at the pile itself while it is empty.
  return (key === pile && [...el.querySelectorAll('.card')].pop()) || el
}
const pile = '[data-drop]'
const topOf = (i) => i + ',' + Math.max(0, g.a[i].length - 1)
const place = (to) => (to >= 9 ? to + ',0' : topOf(to))
const tops = () => g.a.map((h) => last(h))

// --- Klondike: progress first. Never suggest shuffling a card back and forth.
function klondikeMoves() {
  let moves = [],
    { a, b, f, down } = g,
    waste = b.length ? [[9, b.length - 1]] : [],
    kings = [...b, ...g.d, ...a.flatMap((h, i) => h.slice(Math.max(1, down[i])))].some(
      (c) => R(c) === 13,
    ),
    safe = (c) => R(c) <= 2 || f.every((n, s) => red(s * 13) === red(c) || n >= R(c) - 2)
  for (let [x, y] of [
    ...a.flatMap((h, i) => arr(h.length - down[i]).map((j) => [i, down[i] + j])),
    ...waste,
  ]) {
    let c = stackAt(x)[y],
      opens = x < 9 && y === down[x] && y > 0,
      clears = x < 9 && y === 0
    if (soloFits(x, y, 20 + S(c)))
      moves.push({
        x,
        y,
        to: 20 + S(c),
        score: safe(c) ? 100 : opens ? 80 : 35,
        text: `Send ${face(c)} up to the ${suits[S(c)]} pile. It is the next card that pile needs.`,
      })
    for (let to of arr(7)) {
      if (!soloFits(x, y, to)) continue
      let onto = last(a[to]),
        where = onto == null ? 'the empty column' : face(onto),
        next = x < 9 && y > down[x] ? stackAt(x)[y - 1] : null
      if (opens)
        moves.push({
          x,
          y,
          to,
          score: 60 + down[x],
          text: `Move ${face(c)} onto ${where}. That turns over a hidden card.`,
        })
      else if (x === 9)
        moves.push({ x, y, to, score: 45, text: `Bring ${face(c)} down onto ${where}.` })
      else if (clears && onto != null && kings)
        moves.push({
          x,
          y,
          to,
          score: 40,
          text: `Move ${face(c)} onto ${where}. The empty column gives a king somewhere to go.`,
        })
      else if (next != null && f[S(next)] + 1 === R(next))
        moves.push({
          x,
          y,
          to,
          score: 55,
          text: `Move ${face(c)} onto ${where}. That frees ${face(next)} for its suit pile.`,
        })
    }
  }
  return moves.sort((m, n) => n.score - m.score)
}
const wonHint = {
  text: 'Everything is in order, so this one is won. Let the cards finish themselves.',
  from: '.finish',
}
function klondikeHint() {
  if (canFinish()) return wonHint
  let { a, b, d, f } = g,
    m = klondikeMoves()[0]
  if (m) return { text: m.text, from: m.x + ',' + (m.x === 9 ? 0 : m.y), to: place(m.to) }
  let useful = [...d, ...b].some(
    (c) =>
      f[S(c)] + 1 === R(c) ||
      a.some((h) => (h.length ? R(last(h)) === R(c) + 1 && red(last(h)) !== red(c) : R(c) === 13)),
  )
  if (useful)
    return {
      text: d.length
        ? 'Nothing on the table helps right now. Turn over the next card.'
        : 'Flip the pile back over and go through it again.',
      from: '-1,0',
    }
  return { text: 'This deal looks stuck. Undo a few moves, or restart for a fresh deal.' }
}

// --- FreeCell: best-first search. Later hints follow the line already found.
// Deals that defeat one ordering often fall to another, so three searches take turns.
let line = new Map()
const freecellKey = (s) =>
  s.a
    .map((h) => String.fromCharCode(...h.map((c) => c + 48)))
    .sort()
    .join('|') +
  '/' +
  s.cells
    .filter((c) => c != null)
    .sort((x, y) => x - y)
    .join()
const tactics = [
  [1, 1, 2, 2, 2],
  [2, 1, 1, 3, 1],
  [1, 2, 3, 1, 3],
]
function freecellTactic([lower, loose, buried, home, held]) {
  const buckets = [],
    seen = new Set()
  const cost = (s) => {
    let n = 0
    for (const h of s.a) {
      for (let i = 0; i < h.length; i++) {
        const c = h[i]
        // Cards sitting on a lower card must move before it can leave.
        for (let j = 0; j < i; j++)
          if (R(h[j]) < R(c)) {
            n += lower
            break
          }
        if (i && !(R(h[i - 1]) === R(c) + 1 && red(h[i - 1]) !== red(c))) n += loose
        if (R(c) === s.f[S(c)] + 1) n += (h.length - 1 - i) * buried
      }
    }
    return n + (52 - sum(s.f)) * home + s.cells.filter((c) => c != null).length * held
  }
  const add = (s) => {
    const key = freecellKey(s)
    if (seen.has(key)) return
    seen.add(key)
    const n = cost(s) + (s.depth >> 3)
    ;(buckets[n] ??= []).push(s)
  }
  add({ a: g.a.map((h) => [...h]), cells: [...g.cells], f: [...g.f], depth: 0 })
  // One call examines one position. It returns a path, null while looking, or false when lost.
  return () => {
    let i = 0
    while (i < buckets.length && !buckets[i]?.length) i++
    if (i >= buckets.length) return false
    const s = buckets[i].pop()
    if (sum(s.f) === 52) {
      const path = []
      for (let n = s; n.parent; n = n.parent) path.push(n)
      return path.reverse()
    }
    const cells = s.cells.filter((c) => c == null).length,
      gaps = s.a.filter((h) => !h.length).length,
      hole = s.cells.findIndex((c) => c == null)
    const go = (x, y, to) => {
      const n = {
        a: s.a.slice(),
        cells: s.cells.slice(),
        f: s.f.slice(),
        depth: s.depth + 1,
        parent: s,
        move: [x, y, to],
      }
      let part
      if (x >= 10) {
        part = [n.cells[x - 10]]
        n.cells[x - 10] = null
      } else {
        part = n.a[x].slice(y)
        n.a[x] = n.a[x].slice(0, y)
      }
      if (to >= 20) n.f[to - 20]++
      else if (to >= 10) n.cells[to - 10] = part[0]
      else n.a[to] = n.a[to].concat(part)
      add(n)
    }
    const sources = [
      ...s.a.map((h, x) => [x, h.length - 1, h]),
      ...s.cells.map((c, j) => [10 + j, 0, [c]]),
    ].filter(([, , h]) => h.length && last(h) != null)
    const home = sources.find(
      ([, , h]) =>
        s.f[S(last(h))] + 1 === R(last(h)) &&
        (R(last(h)) <= 2 ||
          s.f.every((n, k) => red(k * 13) === red(last(h)) || n >= R(last(h)) - 1)),
    )
    if (home) {
      go(home[0], home[1], 20 + S(last(home[2])))
      return null
    }
    for (const [x, end, h] of sources) {
      const top = last(h)
      if (s.f[S(top)] + 1 === R(top)) go(x, end, 20 + S(top))
      if (x < 10 && hole >= 0) go(x, end, 10 + hole)
      let y = end
      for (;;) {
        const c = h[y],
          size = end - y + 1
        let emptied = false
        for (let to = 0; to < 8; to++) {
          if (to === x) continue
          const over = last(s.a[to])
          if (over == null) {
            if (emptied || (x < 10 && !y)) continue
            emptied = true
            if (size > (cells + 1 + (x >= 10)) * 2 ** (gaps - 1)) continue
          } else {
            if (R(over) !== R(c) + 1 || red(over) === red(c)) continue
            if (size > (cells + 1 + (x >= 10)) * 2 ** gaps) continue
          }
          go(x, y, to)
        }
        if (x >= 10 || !y || R(h[y - 1]) !== R(c) + 1 || red(h[y - 1]) === red(c)) break
        y--
      }
    }
    return null
  }
}
let search = {}
// Think for a few milliseconds and keep the work for the next call.
function freecellThink(ms) {
  const key = freecellKey(g),
    stop = performance.now() + ms
  if (line.has(key)) return true
  if (search.key !== key) search = { key, turn: 0, spent: 0, runs: tactics.map(freecellTactic) }
  if (search.done) return true
  do {
    for (let n = 0; n < 40; n++) {
      const path = search.runs[search.turn]()
      if (path === null) continue
      search = { key, done: true, lost: !path }
      line = new Map((path || []).map((s) => [freecellKey(s.parent), s.move]))
      return true
    }
    search.turn = (search.turn + 1) % tactics.length
  } while (performance.now() < stop)
  search.spent += ms
  if (search.spent > 6000) search = { key, done: true }
  return !!search.done
}
function freecellHint() {
  if (canFinish()) return wonHint
  let key = freecellKey(g)
  let move = line.get(key)
  // Columns may be numbered differently from the search, so check before trusting a stored move.
  if (move && !soloFits(...move)) move = null
  if (move) {
    let [x, y, to] = move,
      c = stackAt(x)[y],
      onto = to < 9 ? last(g.a[to]) : null
    return {
      text:
        to >= 20
          ? `Send ${face(c)} up to the ${suits[S(c)]} pile.`
          : to >= 10
            ? `Park ${face(c)} in a free cell. It is blocking a card you need.`
            : onto == null
              ? `Move ${face(c)} into the empty column.`
              : `Move ${face(c)} onto ${face(onto)}.`,
      from: x + ',' + (x >= 10 ? 0 : y),
      to: place(to),
    }
  }
  if (search.key === key && search.lost)
    return { text: 'This position can no longer be won. Undo a few moves and try another way.' }
  // Without a proven line, suggest only moves that cannot go in circles.
  for (let [x, y] of [
    ...g.a.map((h, i) => [i, h.length - 1]),
    ...g.cells.map((c, i) => [10 + i, 0]),
  ]) {
    let c = (stackAt(x) || [])[y]
    if (c != null && soloFits(x, y, 20 + S(c)))
      return {
        text: `Send ${face(c)} up to the ${suits[S(c)]} pile.`,
        from: x + ',' + y,
        to: 20 + S(c) + ',0',
      }
  }
  return {
    text: g.cells.includes(null)
      ? 'Dig toward the lowest card you still need. Park blockers in the free cells.'
      : 'The free cells are full. Undo a few moves and keep one open.',
  }
}

// --- One-rank-away games: look down the chain and start the longest one.
function chainHint() {
  let peaks = id === 16,
    { a, t, b } = g,
    nodes = 0,
    near = (c, w) => [1, peaks ? 12 : 1].includes(Math.abs(R(c) - R(w))),
    open = () =>
      peaks
        ? t.map((c, i) => (c != null && openP(i) ? [i, c] : null)).filter(Boolean)
        : a.map((h, i) => (h.length ? [i, last(h)] : null)).filter(Boolean),
    take = (i) => {
      if (!peaks) return a[i].pop()
      let c = t[i]
      t[i] = null
      return c
    },
    put = (i, c) => (peaks ? (t[i] = c) : a[i].push(c)),
    run = (w, depth) => {
      let most = 0
      if (depth > 12 || ++nodes > 6000) return 0
      for (let [i, c] of open())
        if (near(c, w)) {
          take(i)
          most = Math.max(most, 1 + run(c, depth + 1))
          put(i, c)
        }
      return most
    }
  let choices = open()
    .filter(([, c]) => near(c, last(b)))
    .map(([i, c]) => {
      take(i)
      let n = 1 + run(c, 1)
      put(i, c)
      return { i, c, n }
    })
  if (!choices.length)
    return { text: 'Nothing is one rank away. Draw the next card.', from: '-1,0' }
  let { i, c, n } = best(choices, (z) => z.n)
  return {
    text: `Play ${face(c)} onto ${face(last(b))}.${n > 1 ? ` It can start a run of ${n}.` : ''}`,
    from: peaks ? i + ',1' : i + ',0',
    to: '.waste',
  }
}
function pyramidHint() {
  let { t, b, d } = g,
    open = t.map((c, i) => (c != null && openP(i) ? [i + ',1', c, i] : null)).filter(Boolean)
  if (b.length) open.push(['9,0', last(b), -1])
  let king = open.find(([, c]) => R(c) === 13)
  if (king) return { text: `${face(king[1])} counts 13 on its own. Take it away.`, from: king[0] }
  let pairs = open.flatMap((x, i) =>
    open.slice(i + 1).flatMap((y) => (R(x[1]) + R(y[1]) === 13 ? [[x, y]] : [])),
  )
  if (!pairs.length)
    return {
      text: d.length
        ? 'No open pair adds up to 13. Draw a card.'
        : 'No open pair adds up to 13 and the stock is empty.',
      from: '-1,0',
    }
  // Two cards from the pyramid beat one, and higher rows free more.
  let [x, y] = best(pairs, ([x, y]) => (x[2] >= 0) + (y[2] >= 0) - (x[2] + y[2]) / 100)
  return {
    text: `${face(x[1])} and ${face(y[1])} add up to 13. Pair them up.`,
    from: x[0],
    to: y[0],
  }
}
function acesHint() {
  let z = tops(),
    low = z.findIndex((c) => c != null && z.some((v) => v != null && S(v) === S(c) && H(v) > H(c))),
    gap = z.indexOf(undefined)
  if (low >= 0) {
    let high = z.find((v) => v != null && S(v) === S(z[low]) && H(v) > H(z[low]))
    return {
      text: `${face(high)} beats ${face(z[low])} in the same suit. Discard ${face(z[low])}.`,
      from: low + ',0',
      to: g.sel.length ? '-2' : z.indexOf(high) + ',0',
    }
  }
  if (gap >= 0) {
    let deep = g.a.map((h, i) => [i, h.length]).filter(([, n]) => n > 1)
    if (deep.length) {
      let [i] = best(deep, ([i, n]) => (H(last(g.a[i])) === 14 ? 50 : 0) + n)
      return {
        text: `Move ${face(last(g.a[i]))} into the gap to uncover the card beneath.`,
        from: i + ',0',
        to: gap + ',0',
      }
    }
  }
  return {
    text: g.d.length ? 'Four different suits on top. Deal four more.' : 'No moves are left.',
    from: '-1',
  }
}
function accordionHint() {
  let { a } = g,
    fits = (i, n) => i >= n && i < a.length && (R(a[i]) === R(a[i - n]) || S(a[i]) === S(a[i - n])),
    moves = a.flatMap((c, i) => [3, 1].filter((n) => fits(i, n)).map((n) => [i, n]))
  if (!moves.length) return { text: 'No pile matches a neighbor one or three to the left.' }
  let follow = ([i, n]) => {
    let z = a.slice()
    z[i - n] = z.splice(i, 1)[0]
    return z.filter((c, j) =>
      [1, 3].some((m) => j >= m && (R(c) === R(z[j - m]) || S(c) === S(z[j - m]))),
    ).length
  }
  let [i, n] = best(moves, follow)
  return {
    text: `${face(a[i])} matches ${face(a[i - n])} by ${S(a[i]) === S(a[i - n]) ? 'suit' : 'rank'}, ${n === 3 ? 'three places' : 'one place'} to the left. Stack it there.`,
    from: i + ',0',
    to: i - n + ',0',
  }
}
function squaresHint() {
  let { t, d } = g,
    c = last(d),
    worth = (line) => {
      let cards = line.filter((v) => v != null),
        same = cards.filter((v) => R(v) === R(c)).length,
        suited = cards.length && cards.every((v) => S(v) === S(c)),
        wasSuited = cards.length > 1 && cards.every((v) => S(v) === S(cards[0]))
      return same * 7 + (suited ? cards.length * 3 : 0) - (wasSuited && !suited ? 4 : 0)
    },
    row = (i) => arr(5).map((j) => t[Math.floor(i / 5) * 5 + j]),
    col = (i) => arr(5).map((j) => t[(i % 5) + j * 5]),
    free = arr(25).filter((i) => t[i] == null),
    i = best(free, (i) => worth(row(i)) + worth(col(i))),
    has = (line) => line.some((v) => v != null && R(v) === R(c)),
    why = [row(i), col(i)].some(has)
      ? 'It lines up with a card of the same rank.'
      : worth(row(i)) + worth(col(i)) > 0
        ? 'It keeps a single-suit line going.'
        : 'Nothing matches yet, so keep good lines clean.'
  return { text: `Put ${face(c)} on the glowing square. ${why}`, from: '.current', to: i + ',0' }
}
function memoryHint() {
  let { t, sel } = g,
    known = (g.seen || []).filter((i) => t[i] != null && !sel.includes(i))
  if (sel.length === 2) return { text: 'Fix both spots in your mind, then hide them.', from: '-2' }
  if (sel.length === 1) {
    let mate = known.find((i) => R(t[i]) === R(t[sel[0]]))
    if (mate != null)
      return {
        text: `You have seen another ${ranks[R(t[mate]) - 1]}. It was here.`,
        from: mate + ',0',
      }
  } else
    for (let i of known) {
      let mate = known.find((j) => j !== i && R(t[j]) === R(t[i]))
      if (mate != null)
        return {
          text: `You have already seen both ${ranks[R(t[i]) - 1]}s. Turn them over.`,
          from: i + ',0',
          to: mate + ',0',
        }
    }
  let fresh = t.findIndex((c, i) => c != null && !known.includes(i) && !sel.includes(i))
  return { text: 'No known match yet. Turn over a card you have not seen.', from: fresh + ',0' }
}

// --- Card table games.
function blackjackHint() {
  let { a, b } = g,
    n = bj(a),
    soft = n !== sum(a.map(V)),
    up = R(b[0]) === 1 ? 11 : V(b[0]),
    weak = up >= 2 && up <= 6,
    stand = soft
      ? n >= 19 || (n === 18 && up <= 8)
      : n >= 17 || (n >= 13 && weak) || (n === 12 && up >= 4 && up <= 6)
  return {
    text: stand
      ? n >= 17
        ? `Stand. ${n} is strong enough, and another card is likely to hurt.`
        : `Stand. The dealer's ${face(b[0])} is a weak card, so let them risk going over 21.`
      : n <= 11
        ? `Hit. No single card can push ${n} over 21.`
        : soft
          ? `Hit. Your ace can drop from 11 to 1, so one more card is safe.`
          : `Hit. ${n} usually loses to a dealer showing ${face(b[0])}.`,
    from: stand ? '0' : '1',
  }
}
function oddsHint() {
  let { t, d } = g
  if (g.reveal != null) return { text: 'Take a look, then continue.', from: '-1' }
  let yes = d.filter((c) => H(c) > H(t[0]) && (id === 18 || H(c) < H(t[1]))).length,
    no = id === 18 ? d.filter((c) => H(c) < H(t[0])).length : d.length - yes,
    names = id === 18 ? ['Higher', 'Lower'] : ['Inside', 'Outside']
  return {
    text: `${yes >= no ? names[0] : names[1]}. ${Math.max(yes, no)} of the ${d.length} unseen cards go that way.`,
    from: yes >= no ? '1' : '0',
  }
}
function drawHint() {
  let { a } = g,
    pairs = a.filter((c) => a.some((v) => v !== c && R(v) === R(c))),
    suited = arr(4)
      .map((s) => a.filter((c) => S(c) === s))
      .find((h) => h.length === 4),
    keep =
      poker(a).points >= 15
        ? a
        : pairs.length
          ? pairs
          : suited || [...a].sort((x, y) => H(y) - H(x)).slice(0, 2),
    out = a.filter((c) => !keep.includes(c)),
    todo = out.filter((c) => !g.sel.includes(c))
  if (!out.length)
    return { text: `You have a ${poker(a).name.toLowerCase()}. Keep all five.`, from: '-1' }
  if (!todo.length) return { text: 'Good picks. Swap them now.', from: '-1' }
  return {
    text:
      (pairs.length
        ? 'Keep the cards that match. '
        : suited
          ? 'You are one card from a flush, so keep the four that share a suit. '
          : 'Nothing matches, so keep your two highest. ') +
      'Swap the glowing ' +
      (todo.length > 1 ? 'cards.' : 'card.'),
    from: todo.map(String),
  }
}
function meldHint() {
  let isGin = id === 2,
    { a, t } = g,
    value = isGin ? (h) => -gin(h) : thirty
  if (g.pending) return { text: 'Your loose cards are low. Knock to compare hands.', from: '-3' }
  if (g.draw) {
    let c = meldDrop(a, g.ban, value)
    return {
      text: `Let go of ${face(c)}. It helps your hand the least.`,
      from: String(c),
      to: pile,
    }
  }
  let top = last(t),
    both = [...a, top],
    drop = meldDrop(both, top, value),
    gain = value(both.filter((c) => c !== drop)) > value(a)
  if (!isGin && g.knocker == null && thirty(a) >= 27)
    return { text: `${thirty(a)} is a strong hand. Knock and make your rival beat it.`, from: '-3' }
  return gain
    ? { text: `Take ${face(top)}. It improves your hand right away.`, from: '-2' }
    : { text: `${face(top)} does not help you. Draw a hidden card.`, from: '-1' }
}
function shedHint() {
  let { a, t } = g
  if (g.choose) {
    let s = best(arr(4), (s) => a.filter((c) => S(c) === s).length)
    return { text: `Call ${suits[s]}. You hold the most of that suit.`, from: String(s) }
  }
  let z = playable(a)
  if (!z.length) return { text: 'None of your cards fit, so you have to pass.', from: '-1' }
  if (id === 25) {
    let plain = z.filter((c) => R(c) !== 8),
      c = plain.length ? best(plain, (c) => a.filter((v) => S(v) === S(c)).length) : z[0]
    return {
      text:
        R(c) === 8
          ? 'Time to spend your eight. It goes on anything and lets you pick the suit.'
          : `Play ${face(c)}. ${S(c) === g.suit ? 'It matches the suit' : 'It matches the rank'}${a.some((v) => R(v) === 8) ? ', and saves your eight.' : '.'}`,
      from: String(c),
      to: pile,
    }
  }
  if (id === 27) {
    let special = (c) => [4, 9, 10, 13].includes(R(c)),
      plain = z.filter((c) => !special(c)),
      c = plain.length ? best(plain, V) : best(z, (c) => (R(c) === 13 ? 0 : R(c) === 10 ? 1 : 2))
    return {
      text: special(c)
        ? `Use ${face(c)}. It keeps the count at ${n99(g.n, c)}.`
        : `Play ${face(c)} for ${n99(g.n, c)}. Save fours, nines, tens and kings for when the count is high.`,
      from: String(c),
      to: pile,
    }
  }
  let unlocks = (c) =>
      a.filter((v) => S(v) === S(c) && ((R(c) >= 7 && R(v) > R(c)) || (R(c) <= 7 && R(v) < R(c))))
        .length,
    c = best(z, (c) => unlocks(c) * 2 - (R(c) === 7 ? 1 : 0))
  return {
    text: `Play ${face(c)}. ${unlocks(c) ? 'You hold more cards further along that row.' : 'It opens the least for your rival.'}`,
    from: String(c),
    to: pile,
  }
}
function scopaHint() {
  let { a, t } = g
  if (g.choices) {
    let i = best(arr(g.choices.length), (i) => captureWorth(g.choices[i]))
    return { text: `Take ${g.choices[i].map(face).join(' and ')}.`, from: String(i) }
  }
  let options = a.flatMap((c) => catches(t, c).map((h) => [c, h]))
  if (!options.length) {
    let c = best(a, (c) => -(S(c) === 1 ? 5 : 0) - (R(c) === 7 ? 6 : 0) - sc(c) / 10)
    return {
      text: `Nothing to capture. Leave ${face(c)}, which costs you the least.`,
      from: String(c),
      to: pile,
    }
  }
  let [c, h] = best(options, ([c, h]) => captureWorth([c, ...h]) + (h.length === t.length ? 9 : 0))
  return {
    text: `Play ${face(c)} to take ${h.map(face).join(' and ')}.${h.length === t.length ? ' That sweeps the table.' : ''}`,
    from: String(c),
    to: pile,
  }
}
const captureWorth = (h) =>
  h.length +
  h.filter((c) => S(c) === 1).length +
  (h.includes(19) ? 6 : 0) +
  h.filter((c) => R(c) === 7).length
function fishHint() {
  if (g.cpu) return { text: 'Your rival asks next.', from: '-1' }
  let c = best(g.a, (c) => g.a.filter((v) => R(v) === R(c)).length),
    n = g.a.filter((v) => R(v) === R(c)).length
  return {
    text: `Ask for ${ranks[R(c) - 1]}s. ${n > 1 ? `You already hold ${n}, so you are closest to a set of four.` : 'You hold one, and any rank is as good as another here.'}`,
    from: String(c),
  }
}
const mySlot = '[data-drop] > div:first-child > :last-child'
function trickHint() {
  let { t, tr } = g,
    h = g.h[0]
  if (g.phase === 'collect') return { text: 'Read who won and why, then carry on.', from: '-1' }
  if (g.phase === 'bid') {
    let n = Math.min(
      h.length,
      Math.round(
        sum(
          h.map((c) =>
            H(c) === 14 ? 0.95 : ts(c) === tr ? 0.62 : H(c) === 13 ? 0.54 : H(c) === 12 ? 0.23 : 0,
          ),
        ),
      ),
    )
    return {
      text: `Bid ${n}. Count aces as one trick each, and about half for kings and ${suits[tr]}.`,
      from: String(n),
    }
  }
  if (g.phase === 'trump') {
    let value = (q) =>
        sum(
          h.map((c) =>
            R(c) === 11 && red(c) === red(q * 13) ? 2 : S(c) === q ? 1 : H(c) === 14 ? 0.45 : 0,
          ),
        ),
      s = g.round
        ? best(
            arr(4).filter((q) => q !== S(g.up)),
            value,
          )
        : S(g.up)
    return value(s) >= 3
      ? { text: `Choose ${suits[s]}. You hold enough of it to win three tricks.`, from: String(s) }
      : {
          text: `Pass. You do not hold enough ${g.round ? 'of any suit' : suits[s]} yet.`,
          from: '-1',
        }
  }
  let c = chooseTrick(0),
    wins = t.length && trickWin([...t, { i: 0, c }]) === 0,
    follows = t.length && ts(c) === ts(t[0].c),
    partner = [7, 10].includes(id) && t.length && trickWin(t) === 2
  return {
    text:
      `Play ${face(c)}. ` +
      (!t.length
        ? id === 6
          ? 'Leading low makes it easier to lose the trick.'
          : H(c) === 14
            ? 'An ace is the strongest lead you have.'
            : 'Lead low and keep your strong cards.'
        : partner && !wins
          ? 'Your partner is already winning, so save your strong cards.'
          : id === 6 && !follows && points(c)
            ? 'You cannot follow suit, so dump a penalty card on someone else.'
            : wins
              ? id === 6
                ? 'You may have to take this one.'
                : 'It wins with the cheapest card that can.'
              : follows
                ? 'You must follow suit, and this gives up the least.'
                : 'You cannot win this one, so spend a card you will not miss.'),
    from: String(c),
    to: mySlot,
  }
}
function hintFor() {
  if (g.end) return null
  if (engineName(id) === 'tricks') return trickHint()
  return {
    0: blackjackHint,
    2: meldHint,
    3: klondikeHint,
    11: freecellHint,
    12: pyramidHint,
    13: chainHint,
    14: acesHint,
    15: accordionHint,
    16: chainHint,
    17: () => ({ text: 'Turn the highlighted pile. Clock is pure luck.', from: g.p + '' }),
    18: oddsHint,
    19: drawHint,
    20: oddsHint,
    21: squaresHint,
    22: memoryHint,
    23: fishHint,
    24: () => ({
      text: 'Pick any card. They are shuffled, so every one is an equal gamble.',
      from: '0',
    }),
    25: shedHint,
    26: scopaHint,
    27: shedHint,
    28: meldHint,
    29: shedHint,
  }[id]()
}
const coachText = () => (engineName(id) === 'solo' ? hintFor()?.text : '')
function giveHint(auto) {
  // Hard FreeCell deals take a moment. Work in short slices so the table stays responsive.
  if (id === 11 && !g.end && !canFinish() && !freecellThink(12)) {
    const key = search.key
    if (search.spent > 250) motion.toast('Thinking it through…', true)
    setTimeout(() => {
      if (id === 11 && document.querySelector('[data-live] .top') && freecellKey(g) === key)
        giveHint(auto)
    })
    return
  }
  const h = hintFor()
  if (!h) return
  motion.hint({
    text: (auto ? 'Need a nudge? ' : '') + h.text,
    from: [h.from].flat().map(spot),
    to: spot(h.to),
  })
}

// --- Drag targets for the solitaires. Other tables use "drop it anywhere off your hand".
function dropTargets(card) {
  if (id === 21)
    return g.t.flatMap((c, i) => (c == null ? [{ el: spot(i + ',0'), run: () => act(i, 0) }] : []))
  if (engineName(id) !== 'solo') return null
  let from = moveOf(card)
  if (!from) return []
  let [x, y] = from,
    go = (to, ty, sel) => () => {
      g.sel = sel
      act(to, ty)
    },
    list = []
  if ([3, 11].includes(id)) {
    if (x === 9) y = g.b.length - 1
    let kl = id === 3
    for (let to of [
      ...arr(g.a.length),
      ...(kl ? [] : [10, 11, 12, 13]),
      ...[20, 21, 22, 23].filter((n) => x !== n),
    ])
      if (soloFits(x, y, to))
        list.push({ el: spot(place(to)), run: go(to, to < 9 ? g.a[to].length - 1 : 0, [x, y]) })
  }
  if (id === 12) {
    let value = (p) => (p[0] === 9 && !p[1] ? last(g.b) : g.t[p[0]])
    for (let el of document.querySelectorAll('[data-live] .felt .card[onclick]')) {
      let to = moveOf(el)
      if (el !== card && to[0] >= 0 && R(value(from)) + R(value(to)) === 13)
        list.push({ el, run: go(...to, from) })
    }
  }
  if ((id === 13 || id === 16) && x >= 0) {
    let c = id === 13 ? last(g.a[x]) : g.t[x]
    if ([1, id === 16 ? 12 : 1].includes(Math.abs(R(c) - R(last(g.b)))))
      list.push({ el: spot('.waste'), run: go(x, y, []) })
  }
  if (id === 14) {
    let c = last(g.a[x])
    g.a.forEach((h, i) => {
      if (!h.length) list.push({ el: spot(i + ',0'), run: go(i, 0, [x]) })
      else if (S(last(h)) === S(c) && H(last(h)) > H(c))
        list.push({ el: spot(i + ',0'), run: go(-2, 0, [x]) })
    })
  }
  if (id === 15)
    for (let n of [1, 3])
      if (x >= n && (R(g.a[x]) === R(g.a[x - n]) || S(g.a[x]) === S(g.a[x - n])))
        list.push({ el: spot(x - n + ',0'), run: go(x - n, 0, [x]) })
  return list.filter((m) => m.el)
}
// Double tap: home if possible, otherwise the most useful column.
function autoMove(card) {
  if (![3, 11].includes(id)) return false
  let [x, y] = moveOf(card)
  if (x < 0 || x >= 20) return false
  if (x === 9) y = g.b.length - 1
  let c = stackAt(x)[y],
    to = [
      20 + S(c),
      ...arr(g.a.length).filter((i) => g.a[i].length),
      ...arr(g.a.length).filter((i) => !g.a[i].length && y),
    ].find((to) => soloFits(x, y, to))
  if (to == null) return false
  g.sel = [x, y]
  act(to, 0)
  return true
}
function whyNot() {
  if (id === 12 || id === 16)
    return 'That card is still covered. Clear the cards on top of it first.'
  if (engineName(id) === 'tricks') {
    if (g.phase !== 'play') return ''
    if (g.t.length)
      return id === 6 && !g.n && ts(g.t[0].c) !== ts(allowed(0)[0])
        ? 'No penalty cards on the first trick.'
        : `You have a ${suits[ts(g.t[0].c)]}, so you must play one.`
    return id === 6 && !g.n
      ? 'The 2♣ always starts the first trick.'
      : `You cannot lead ${id === 6 ? '♥ until someone has thrown one' : '♠ until one has been used'}.`
  }
  if (id === 25) return `Play a ${suits[g.suit]}, a ${ranks[R(last(g.t)) - 1]} or any 8.`
  if (id === 27) return 'That would push the count over 99.'
  if (id === 29)
    return g.t.length
      ? 'That row is not there yet. Play next to a card already down.'
      : 'The 7♦ goes first.'
  return ''
}
