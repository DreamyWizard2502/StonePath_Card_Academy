// Marble Solitaire on the English board. Holes are numbered 0 to 48 on a 7 by 7 square.
// g.b holds 0 for a hole and otherwise the number of the marble that sits there.
const onCross = (i) => {
    const x = i % 7,
      y = Math.floor(i / 7)
    return (x > 1 && x < 5) || (y > 1 && y < 5)
  },
  holes33 = arr(49).filter(onCross),
  // Every jump there is: from, over, to.
  jumps33 = holes33.flatMap((i) =>
    [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ].flatMap(([dx, dy]) => {
      const x = (i % 7) + dx * 2,
        y = Math.floor(i / 7) + dy * 2,
        t = y * 7 + x
      return x >= 0 && x < 7 && y >= 0 && y < 7 && onCross(t) ? [[i, i + dx + dy * 7, t]] : []
    }),
  )
const canJump = (b, [f, o, t]) => b[f] && b[o] && !b[t]
// Search for a way down to one marble. It works through positions in slices so nothing freezes.
// Positions are two bit masks in one string key, and each is looked at once.
let search33 = null
function newSearch(b) {
  const full = holes33.map((i) => (b[i] ? 1 : 0)),
    at = Object.fromEntries(holes33.map((i, n) => [i, n])),
    list = jumps33.map((j) => j.map((i) => at[i]))
  return {
    full,
    list,
    seen: new Set(),
    stack: [{ n: 0, order: null }],
    path: [],
    nodes: 0,
    key: b.map((v) => +!!v).join(''),
  }
}
// Prefer jumps that leave marbles near the middle. Corners of the arms are the hardest to clear.
const reach33 = holes33.map((i) => Math.abs((i % 7) - 3) + Math.abs(Math.floor(i / 7) - 3))
function runSearch(s, ms) {
  const stop = performance.now() + ms,
    { full, list, seen, stack, path } = s
  let left = full.reduce((a, v) => a + v, 0)
  const code = () => {
    let a = 0
    for (let i = 0; i < 33; i++) a = a * 2 + full[i]
    return a
  }
  while (stack.length) {
    if (!(++s.nodes & 255) && performance.now() > stop) return null
    if (left === 1) return (s.done = path.map((n) => jumps33[n]))
    const top = stack[stack.length - 1]
    if (!top.order) {
      const k = code()
      if (seen.has(k)) top.order = []
      else {
        seen.add(k)
        top.order = []
        for (let n = 0; n < list.length; n++) {
          const [f, o, t] = list[n]
          if (full[f] && full[o] && !full[t]) top.order.push(n)
        }
        top.order.sort((a, b) => worth33(list[a]) - worth33(list[b]))
      }
    }
    if (top.n < top.order.length && seen.size < 1.6e6) {
      const n = top.order[top.n++],
        [f, o, t] = list[n]
      full[f] = full[o] = 0
      full[t] = 1
      left--
      path.push(n)
      stack.push({ n: 0, order: null })
    } else {
      stack.pop()
      if (path.length && stack.length) {
        const [f, o, t] = list[path.pop()]
        full[f] = full[o] = 1
        full[t] = 0
        left++
      }
    }
  }
  s.failed = true
  return null
}
const worth33 = ([f, o, t]) => reach33[t] * 2 - reach33[f] * 2 - reach33[o]
const key33 = () => g.b.map((v) => +!!v).join('')
// A line of play that is still good, kept while you follow it.
function goodLine() {
  if (!search33) return null
  if (search33.done) {
    const b = [...search33.key].map(Number)
    for (let n = 0; n <= search33.done.length; n++) {
      if (b.join('') === key33()) return search33.done.slice(n)
      const j = search33.done[n]
      if (j) {
        b[j[0]] = b[j[1]] = 0
        b[j[2]] = 1
      }
    }
    return null
  }
  return search33.failed && search33.key === key33() ? [] : null
}
function hopThinking() {
  if (goodLine() || g.end) return false
  if (search33?.key !== key33() || search33.done) search33 = newSearch(g.b)
  runSearch(search33, 40)
  // After a while settle for a sensible jump instead of a proven one.
  if (search33.nodes > 2.5e6) search33.failed = true
  return goodLine() ? false : { slow: search33.nodes < 40000 }
}
function hop(mode, x, y) {
  if (mode === 'init') {
    let n = 0
    g.b = arr(49).map((i) => (onCross(i) && i !== 24 ? ++n : 0))
  } else if (mode === 'play') {
    const from = y == null ? g.sel[0] : x,
      to = y ?? x,
      j = jumps33.find((j) => j[0] === from && j[2] === to && canJump(g.b, j))
    g.msg = ''
    if (j) {
      g.b[to] = g.b[from]
      g.b[from] = g.b[j[1]] = 0
      g.sel = []
      const left = g.b.filter((v) => v).length
      if (left === 1)
        finish(
          true,
          g.b[24] ? 'One marble, right in the middle. Perfect.' : 'One marble left. That is a win.',
        )
    } else if (jumps33.some((j) => j[0] === x && canJump(g.b, j))) g.sel = g.sel[0] === x ? [] : [x]
    else {
      g.sel = []
      g.msg = 'That marble has nothing to jump over right now.'
      motion.toast(g.msg)
    }
  } else {
    const left = g.b.filter((v) => v).length,
      stuck = !g.end && !jumps33.some((j) => canJump(g.b, j)),
      tap = new Map(
        jumps33
          .filter((j) => j[0] === g.sel[0] && canJump(g.b, j))
          .map((j) => [j[2], `act(${j[2]})`]),
      )
    return [
      drawHop(g.b, { tap, live: !g.end, pick: g.sel[0] }),
      stuck ? 'No jumps left' : left + ' marbles left',
      stuck
        ? `${left} marbles remain. Undo and try another way, or restart.`
        : 'Jump one marble over another into a hole. The one you jumped comes off.',
    ]
  }
}
function drawHop(b, { tap = new Map(), live = false, pick, glow = [] } = {}) {
  return (
    '<div class="hopboard">' +
    arr(49)
      .map((i) =>
        onCross(i)
          ? `<div class="cell hole${glow.includes(i) ? ' glow' : ''}" data-cell="${i}">${
              b[i]
                ? `<${live ? 'button' : 'div'} class="card man glass t${b[i] % 5}${pick === i ? ' pick' : ''}" aria-label="Marble ${b[i]}" ${live ? `onclick="act(${i})"` : ''}></${live ? 'button' : 'div'}>`
                : ''
            }${tap.has(i) ? `<button class="land" aria-label="Hole ${i + 1}" onclick="${tap.get(i)}"></button>` : ''}</div>`
          : '<span></span>',
      )
      .join('') +
    '</div>'
  )
}
function hopHint() {
  if (g.end) return null
  const line = goodLine(),
    open = jumps33.filter((j) => canJump(g.b, j))
  if (!open.length) return { text: 'No marble can jump. Undo a few moves and try another way.' }
  const j =
    line?.[0] || best(open, (j) => reach33[holes33.indexOf(j[0])] - reach33[holes33.indexOf(j[2])])
  return {
    text: line?.length
      ? 'Jump this one. From there you can still get down to a single marble.'
      : 'I could not find a way to a single marble from here. This jump at least keeps the group together, or undo a few moves.',
    from: `[data-cell="${j[0]}"] .card`,
    to: `[data-cell="${j[2]}"]`,
  }
}
// Lessons: "board 24 25 !26 *24": numbers are marbles, * glows and ! is the hole or marble to tap.
function hopDiagram(row, solved) {
  const b = Array(49).fill(0),
    glow = [],
    right = []
  let n = 0
  for (const word of row.split(' ')) {
    const [, marks, i] = /^([*!o]*)(\d+)$/.exec(word)
    if (marks.includes('*')) glow.push(+i)
    if (marks.includes('!')) right.push(+i)
    if (!marks.includes('o')) b[i] = ++n
  }
  return drawHop(b, {
    glow: [...glow, ...(solved ? right : [])],
    tap:
      right.length && !solved
        ? new Map(holes33.map((i) => [i, `lessonTap(${right.includes(i)},this)`]))
        : undefined,
  })
}
