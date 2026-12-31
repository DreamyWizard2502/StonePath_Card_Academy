// The two solitaires. Both keep g.f, the face at every place, with -1 where it is empty, and
// both take tiles away in equal pairs. They differ in which pairs may go.
const kin = (f) => (f > 37 ? 38 : f > 33 ? 34 : f)

// --- The mound. A place is [x, y, height] in whole tiles. The wide one is the classic turtle.
// The tall one holds the same 144 tiles in a shape that fits a phone.
const block = (x, y, w, h, z) => arr(w * h).map((n) => [x + (n % w), y + Math.floor(n / w), z])
const mounds = [
  [
    ...[12, 8, 10, 12, 12, 10, 8, 12].flatMap((w, y) => block(7 - w / 2, y, w, 1, 0)),
    [0, 3.5, 0],
    [13, 3.5, 0],
    [14, 3.5, 0],
    ...block(4, 1, 6, 6, 1),
    ...block(5, 2, 4, 4, 2),
    ...block(6, 3, 2, 2, 3),
    [6.5, 3.5, 4],
  ],
  [
    ...block(0, 0, 8, 9, 0),
    ...block(1, 1, 6, 7, 1),
    ...block(2, 2, 4, 5, 2),
    ...block(3, 2.5, 2, 4, 3),
    ...block(3.5, 3.5, 1, 2, 4),
  ],
]
// For every place: what lies on it, and what touches its left and right side.
const touching = mounds.map((mound) =>
  mound.map(([x, y, z]) => {
    const find = (test) => mound.flatMap((p, i) => (Math.abs(p[1] - y) < 1 && test(p) ? [i] : []))
    return {
      over: find((p) => p[2] === z + 1 && Math.abs(p[0] - x) < 1),
      left: find((p) => p[2] === z && p[0] === x - 1),
      right: find((p) => p[2] === z && p[0] === x + 1),
    }
  }),
)
const isFree = (full, i, shape) => {
  const n = touching[shape][i],
    clear = (list) => !list.some((j) => full[j])
  return clear(n.over) && (clear(n.left) || clear(n.right))
}

// --- Four Rivers. The grid has an empty border, so lines may run around it.
const flat = [
  [10, 8],
  [8, 10],
]
// The corners of a line from a to b with at most two turns, or null.
function river(full, a, b, shape) {
  const [w, h] = flat[shape],
    W = w + 2,
    at = (i) => [(i % w) + 1, Math.floor(i / w) + 1],
    [ax, ay] = at(a),
    [bx, by] = at(b),
    open = (x, y) =>
      x < 1 || y < 1 || x > w || y > h || (x === bx && y === by) || !full[(y - 1) * w + x - 1]
  const straight = (x1, y1, x2, y2) => {
    if (x1 !== x2 && y1 !== y2) return false
    const dx = Math.sign(x2 - x1),
      dy = Math.sign(y2 - y1)
    while (x1 !== x2 || y1 !== y2) {
      x1 += dx
      y1 += dy
      if (!open(x1, y1)) return false
    }
    return true
  }
  let found = null,
    short = Infinity
  const offer = (points) => {
    if (!points.every((p, i) => !i || straight(...points[i - 1], ...p))) return
    const far = points.reduce(
      (n, p, i) =>
        n + (i ? Math.abs(p[0] - points[i - 1][0]) + Math.abs(p[1] - points[i - 1][1]) : 0),
      0,
    )
    if (far < short) {
      short = far
      found = points
    }
  }
  for (let x = 0; x < W; x++)
    offer([
      [ax, ay],
      [x, ay],
      [x, by],
      [bx, by],
    ])
  for (let y = 0; y < h + 2; y++)
    offer([
      [ax, ay],
      [ax, y],
      [bx, y],
      [bx, by],
    ])
  return found
}
const mound = () => id === 1100
const mayPair = (full, a, b, shape) =>
  mound() ? isFree(full, a, shape) && isFree(full, b, shape) : !!river(full, a, b, shape)
// Deal backwards: take any two tiles that could go and only then decide that they match.
// Following the same order from the front always clears the table.
function dealPairs(places, twins, shape, size) {
  for (;;) {
    const full = Array(size).fill(false),
      faces = Array(size).fill(-1),
      todo = shuffle([...twins])
    for (const i of places) full[i] = true
    while (todo.length) {
      const left = shuffle(places.filter((i) => full[i] && (!mound() || isFree(full, i, shape))))
      let pair
      for (const a of left) {
        const b = left.find((b) => b !== a && mayPair(full, a, b, shape))
        if (b != null) {
          pair = [a, b]
          break
        }
      }
      if (!pair) break
      const twin = todo.pop()
      pair.forEach((i, n) => {
        full[i] = false
        faces[i] = twin[n]
      })
    }
    if (!todo.length) return faces
  }
}
function openPairs(f = g.f, shape = g.shape) {
  const full = f.map((v) => v >= 0),
    ready = f.flatMap((v, i) => (v >= 0 && (!mound() || isFree(full, i, shape)) ? [i] : [])),
    list = []
  ready.forEach((a, n) => {
    for (const b of ready.slice(n + 1))
      if (kin(f[a]) === kin(f[b]) && mayPair(full, a, b, shape)) list.push([a, b])
  })
  return list
}
// Play the table out at random a few times. A run that clears it proves its first pair is safe.
function safePair(ms = 160) {
  const stop = performance.now() + ms,
    first = openPairs()
  if (!first.length) return null
  let tries = 0
  do {
    const f = [...g.f]
    let left = f.filter((v) => v >= 0).length,
      start = null
    while (left) {
      const list = openPairs(f)
      if (!list.length) break
      const pair = pick(list)
      start ??= pair
      for (const i of pair) f[i] = -1
      left -= 2
    }
    tries++
    if (!left) return { pair: start, sure: true }
  } while (performance.now() < stop)
  return { pair: pick(first), sure: false }
}
function pairs(mode, x) {
  if (mode === 'init') {
    g.shape = +(innerWidth < 600)
    const size = mound() ? 144 : 80,
      kinds = mound() ? arr(34) : shuffle(arr(34)).slice(0, 20),
      twins = kinds.flatMap((f) => [
        [f, f],
        [f, f],
      ])
    if (mound()) {
      const flowers = shuffle([34, 35, 36, 37]),
        seasons = shuffle([38, 39, 40, 41])
      twins.push(flowers.slice(0, 2), flowers.slice(2), seasons.slice(0, 2), seasons.slice(2))
    }
    g.f = dealPairs(arr(size), twins, g.shape, size)
  } else if (mode === 'play') {
    g.msg = ''
    g.path = null
    if (x === -1) {
      // Keep the tiles that are left but put them back in an order that can be solved.
      const places = g.f.flatMap((v, i) => (v >= 0 ? [i] : [])),
        groups = sort(places.map((i) => g.f[i])).sort((a, b) => kin(a) - kin(b)),
        twins = arr(groups.length / 2).map((n) => [groups[2 * n], groups[2 * n + 1]])
      g.f = arrange(places, twins)
      g.sel = []
      return
    }
    const a = g.sel[0],
      full = g.f.map((v) => v >= 0)
    if (a === x) g.sel = []
    else if (mound() && !isFree(full, x, g.shape)) {
      g.msg = touching[g.shape][x].over.some((j) => full[j])
        ? 'Something is lying on top of that tile.'
        : 'That tile is wedged in on both sides.'
      motion.toast(g.msg)
    } else if (a == null || kin(g.f[a]) !== kin(g.f[x])) g.sel = [x]
    else if (!mayPair(full, a, x, g.shape)) {
      g.sel = [x]
      g.msg = 'They match, but no line with two turns or fewer can join them.'
      motion.toast(g.msg)
    } else {
      if (!mound()) g.path = river(full, a, x, g.shape)
      g.f[a] = g.f[x] = -1
      g.sel = []
      if (g.f.every((v) => v < 0))
        finish(true, mound() ? 'You cleared the whole mound.' : 'You cleared every tile.')
    }
  } else return pairsView()
}
// A handful of tiles stacked on each other may have no solvable order. Then lay them out afresh.
function arrange(places, twins) {
  const size = g.f.length
  if (mound()) {
    // Rebuild from the bottom of the shape, which always has a solution.
    const order = [...arr(size)].sort(
      (a, b) => mounds[g.shape][a][2] - mounds[g.shape][b][2] || a - b,
    )
    places = order.slice(0, places.length)
  }
  return dealPairs(places, twins, g.shape, size)
}
function pairsView() {
  const left = g.f.filter((v) => v >= 0).length,
    full = g.f.map((v) => v >= 0),
    copies = {},
    tile = (f, i, style, dim) => {
      copies[f] = (copies[f] || 0) + 1
      return mj(
        f,
        `act(${i})`,
        (g.sel[0] === i ? 'pick ' : '') + (dim ? 'shut' : ''),
        ', place ' + (i + 1),
        style,
      )
    }
  let table
  if (mound()) {
    const [w, h] = g.shape ? [8.3, 9.4] : [15.3, 8.4]
    table =
      `<div class="mound" style="--u:calc(100cqw / ${w});height:calc(100cqw / ${w} * 1.28 * ${h})">` +
      g.f
        .map((f, i) => {
          if (f < 0) return ''
          const [x, y, z] = mounds[g.shape][i]
          return tile(
            f,
            i,
            `left:calc(var(--u) * ${x + z * 0.09 + 0.05});top:calc(var(--u) * ${(y + 0.35) * 1.28 - z * 0.11});z-index:${z * 40 + Math.floor(y * 2) + 1}`,
            !isFree(full, i, g.shape),
          )
        })
        .join('') +
      '</div>'
  } else {
    const [w, h] = flat[g.shape]
    table =
      `<div class="rivers" style="--w:${w}">` +
      g.f.map((f, i) => `<div class="cell">${f < 0 ? '' : tile(f, i, '')}</div>`).join('') +
      (g.path
        ? `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true"><polyline points="${g.path.map(([x, y]) => [Math.min(w - 0.04, Math.max(0.04, x - 0.5)), Math.min(h - 0.04, Math.max(0.04, y - 0.5))].join()).join(' ')}"/></svg>`
        : '') +
      '</div>'
  }
  const stuck = !g.end && !openPairs().length
  return [
    table,
    stuck ? 'No pairs left' : left + ' tiles left',
    stuck
      ? 'Undo a few moves and try another way, or shuffle the tiles that are left.'
      : mound()
        ? 'Tap two free tiles with the same face. Darker tiles are still held in place.'
        : 'Tap two tiles with the same face that a line can join.',
    stuck ? action('Shuffle the rest', -1) : '',
  ]
}
let advice = {}
function pairsHint() {
  if (g.end) return null
  const key = g.f.join()
  if (advice.key !== key) advice = { key, ...safePair() }
  if (!advice.pair)
    return { text: 'No pair can go. Undo a little, or shuffle the rest.', from: '-1' }
  const name = faceName(g.f[advice.pair[0]])
  return {
    text:
      (kin(g.f[advice.pair[0]]) > 33
        ? 'These two go together. Flowers match flowers and seasons match seasons.'
        : `Take these two: ${name}.`) +
      (advice.sure
        ? ''
        : ' I could not find a way to clear everything from here, so an undo or two may help.'),
    from: advice.pair.map(String),
  }
}
