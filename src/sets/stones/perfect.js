// The impossible mancala rival. It runs in a worker of its own, so the table never waits for it.
// Three things make it play without a mistake:
//   1. a book of openings, worked out beforehand by scripts/mancala.cpp (openings.txt)
//   2. a table of every ending with up to LAST stones, filled in when the worker starts
//   3. a search that goes from one to the other and keeps what it has seen
// A position is twelve counts: the pits of the side to move, then the rival's. Its worth is how
// many more stones than the rival that side still wins if nobody makes a mistake.
const LAST = 14,
  PLY = 200,
  board = Array.from({ length: PLY }, () => new Uint8Array(13)),
  again = new Uint8Array(PLY)

// --- Play pit i of a and write the result to b, seen by whoever moves next. Returns the stones won.
function sowInto(a, i, b, ply) {
  const c = work
  for (let k = 0; k < 6; k++) {
    c[k] = a[k]
    c[k + 7] = a[k + 6]
  }
  c[6] = 0
  let at = i,
    left = c[i]
  c[i] = 0
  while (left--) {
    at = at === 12 ? 0 : at + 1
    c[at]++
  }
  if (at < 6 && c[at] === 1 && c[12 - at]) {
    c[6] = c[6] + 1 + c[12 - at]
    c[at] = c[12 - at] = 0
  }
  const same = at === 6,
    mine = same ? 0 : 7,
    theirs = 7 - mine
  for (let k = 0; k < 6; k++) {
    b[k] = c[mine + k]
    b[k + 6] = c[theirs + k]
  }
  again[ply] = same ? 1 : 0
  return c[6]
}
const work = new Uint8Array(13),
  mine = (a) => a[0] + a[1] + a[2] + a[3] + a[4] + a[5],
  theirs = (a) => a[6] + a[7] + a[8] + a[9] + a[10] + a[11]

// --- Endings. Every way to spread n stones over twelve pits has a number of its own.
const ways = Array.from({ length: LAST + 14 }, () => new Int32Array(13))
for (let n = 0; n < ways.length; n++)
  for (let k = 0; k < 13; k++) ways[n][k] = !k ? 1 : n ? ways[n - 1][k - 1] + ways[n - 1][k] : 0
const choose = new Int32Array(11 * (LAST + 1))
for (let k = 0; k < 11; k++)
  for (let s = 0; s <= LAST; s++) choose[k * (LAST + 1) + s] = ways[s + k][k + 1]
function numberOf(a, n) {
  let r = ways[n + 11][12],
    s = 0
  for (let k = 0, row = 0; k < 11; k++, row += LAST + 1) r += choose[row + (s += a[k])]
  return r
}
const UNKNOWN = -128
let endings
function ending(a, n, ply) {
  const r = numberOf(a, n)
  if (endings[r] !== UNKNOWN) return endings[r]
  const m = mine(a)
  let best = -99
  if (!m) best = -n
  else if (m === n) best = n
  else
    for (let i = 5; i >= 0; i--)
      if (a[i]) {
        const won = sowInto(a, i, board[ply + 1], ply),
          same = again[ply],
          v = ending(board[ply + 1], n - won, ply + 1)
        best = Math.max(best, won + (same ? v : -v))
      }
  return (endings[r] = best)
}
function fillEndings() {
  endings = new Int8Array(ways[LAST + 12][12]).fill(UNKNOWN)
  const a = new Uint8Array(13)
  const spread = (k, left, n) => {
    if (k === 11) {
      a[11] = left
      ending(a, n, 0)
    } else for (a[k] = 0; a[k] <= left; a[k]++) spread(k + 1, left - a[k], n)
  }
  for (let n = 0; n <= LAST; n++) spread(0, n, n)
}

// --- The search. Each place in the memory holds a position's name in two numbers and what is known
// about it: the least and the most it can be worth, how far it was searched and its best pit.
const PLACES = 1 << 20,
  DONE = 255
let nameA, nameB, facts
let nodes = 0,
  stop = 0,
  late = false,
  sure = true
function search(a, n, low, high, depth, ply) {
  sure = true
  if (n <= LAST) return endings[numberOf(a, n)]
  const m = mine(a)
  if (!m) return -n
  if (m === n) return n
  if (n <= low) return n
  if (-n >= high) return -n
  if (!(++nodes & 4095) && performance.now() > stop) late = true
  if (late) {
    sure = false
    return 0
  }
  let x = a[0] | (a[1] << 6) | (a[2] << 12) | (a[3] << 18) | (a[4] << 24) | (a[5] << 30),
    y = (a[5] >> 2) | (a[6] << 4) | (a[7] << 10) | (a[8] << 16) | (a[9] << 22) | (a[10] << 28)
  // The last pit follows from the others and the total. What does not fit in x and y goes here.
  const rest = (a[10] >> 4) | ((n & 7) << 2)
  y ^= Math.imul(n, 0x1f35a7bd)
  let h = Math.imul(x ^ (x >>> 15), 0x2c1b3c6d) ^ Math.imul(y ^ (y >>> 13), 0x297a2d39)
  h ^= h >>> 16
  h = Math.imul(h, 0x45d9f3b)
  const place = (h ^ (h >>> 15)) & (PLACES - 1)
  let least = -n,
    most = n,
    known = -1,
    first = -1
  const f = facts[place]
  if (nameA[place] === x && nameB[place] === y && f >>> 27 === rest) {
    known = (f >>> 16) & 255
    first = (f >>> 24) & 7
    if (known === DONE || known >= depth) {
      const l = (f << 24) >> 24,
        u = (f << 16) >> 24
      if (l >= high || l === u) {
        sure = known === DONE
        return l
      }
      if (u <= low) {
        sure = known === DONE
        return u
      }
      if (known === DONE) {
        least = l
        most = u
        low = Math.max(low, l)
        high = Math.min(high, u)
      }
    }
  }
  if (depth <= 0) {
    sure = false
    return ((m + m - n) / 4) | 0
  }
  // Look first at what was best before, then at extra turns, then at captures.
  let order = 0,
    count = 0
  const next = board[ply + 1],
    marks = rank[ply],
    list = lists[ply]
  for (let i = 0; i < 6; i++)
    if (a[i]) {
      const won = sowInto(a, i, next, ply),
        mark = i === first ? 1000 : again[ply] ? 100 + i : won * 8 + 6 - i
      let k = count++
      while (k && marks[k - 1] < mark) {
        marks[k] = marks[k - 1]
        list[k] = list[k - 1]
        k--
      }
      marks[k] = mark
      list[k] = i
    }
  let best = -99,
    top = list[0],
    all = true
  const floor = low
  for (; order < count; order++) {
    const i = list[order],
      won = sowInto(a, i, next, ply),
      same = again[ply],
      from = Math.max(low, best) - won,
      to = high - won,
      ask = (from, to) =>
        same
          ? search(next, n - won, from, to, depth - 1, ply + 1)
          : -search(next, n - won, -to, -from, depth - 1, ply + 1)
    let v
    if (order && to - from > 1) {
      v = ask(from, from + 1)
      if (v > from && v < to && !late) v = ask(from, to)
    } else v = ask(from, to)
    if (late) {
      sure = false
      return 0
    }
    v += won
    if (v > best) {
      best = v
      top = i
    }
    if (best >= high) {
      all = sure
      break
    }
    all &&= sure
  }
  const far = all ? DONE : depth
  if (far === DONE || known !== DONE) {
    if (best >= high) least = Math.max(least, best)
    else if (best <= floor) most = Math.min(most, best)
    else least = most = best
    nameA[place] = x
    nameB[place] = y
    facts[place] = (least & 255) | ((most & 255) << 8) | (far << 16) | (top << 24) | (rest << 27)
  }
  sure = all
  return best
}
const rank = Array.from({ length: PLY }, () => new Int16Array(6)),
  lists = Array.from({ length: PLY }, () => new Uint8Array(6))

// Every pit that can be played with its worth, searched deeper and deeper until all is certain.
function study(a, ms) {
  if (!endings) fillEndings()
  if (!facts) {
    nameA = new Int32Array(PLACES)
    nameB = new Int32Array(PLACES)
    facts = new Int32Array(PLACES)
  }
  const n = mine(a) + theirs(a),
    start = Uint8Array.from(a),
    after = new Uint8Array(13)
  let list = [0, 1, 2, 3, 4, 5].filter((i) => a[i]).map((i) => ({ i, v: 0 })),
    certain = list.length < 2
  stop = performance.now() + ms
  late = false
  nodes = 0
  for (let depth = 6; list.length > 1 && !certain && depth < 190; depth += 2) {
    const round = []
    let best = -99
    certain = true
    for (const { i } of list) {
      const won = sowInto(start, i, after, 0),
        same = again[0],
        left = n - won,
        ask = (low, high) =>
          won +
          (same
            ? search(after, left, low - won, high - won, depth, 1)
            : -search(after, left, won - high, won - low, depth, 1))
      let v, known
      // The favorite is probably worth what it was worth a moment ago. Of the others it is enough to
      // know whether they are as good.
      if (best > -99) {
        v = ask(best - 1, best)
        known = sure
        if (v >= best && !late) {
          v = ask(best, best + 1)
          known &&= sure
        }
        if (v > best && !late) v = ask(best, n + 1)
      } else {
        const guess = list[0].v
        v = ask(guess - 1, guess + 1)
        if (!late && v >= guess + 1) v = ask(guess, n + 1)
        else if (!late && v <= guess - 1) v = ask(-n - 1, guess)
        known = sure
      }
      if (late) break
      certain &&= known
      round.push({ i, v })
      best = Math.max(best, v)
    }
    if (late) {
      certain = false
      // A search cut short still counts once it has looked at the old favorite.
      if (round.length && round.length < list.length) {
        const top = round.reduce((x, y) => (y.v > x.v ? y : x))
        list = [top, ...list.filter((o) => o.i !== top.i)]
      }
      break
    }
    list = round.sort((x, y) => y.v - x.v)
  }
  return { list, certain, nodes }
}
// Among moves that are equally good, take the one that is hardest to answer.
function bestPit(a, ms) {
  const { list, certain, nodes: looked } = study(a, ms),
    equal = list.filter((o) => certain && o.v === list[0].v)
  let pit = list[0].i,
    traps = -1
  if (equal.length > 1)
    for (const { i } of equal) {
      const b = new Uint8Array(13)
      sowInto(a, i, b, 0)
      const same = again[0]
      let score = 3
      if (!same && mine(b) && theirs(b)) {
        const n = mine(b) + theirs(b),
          worth = []
        stop = performance.now() + 150
        late = false
        for (let j = 0; j < 6; j++)
          if (b[j]) {
            const c = new Uint8Array(13),
              won = sowInto(b, j, c, 0),
              r = again[0]
                ? search(c, n - won, -n - 1, n + 1, 8, 1)
                : -search(c, n - won, -n - 1, n + 1, 8, 1)
            worth.push(won + r)
          }
        const top = Math.max(...worth)
        score = worth.reduce((t, v) => t + Math.min(top - v, 12), 0) / worth.length
      }
      if (score > traps) {
        traps = score
        pit = i
      }
    }
  return { pit, worth: list[0].v, certain, nodes: looked }
}

// --- The book: one digit for each position the rival can meet, in the order this walk meets them.
// It goes round by round: everything the player can do, then the rival's answer from the book.
function readBook(digits) {
  const book = new Map(),
    begin = new Uint8Array(12).fill(4)
  let at = 0,
    front = [begin]
  const gather = (list) => {
    const seen = new Set(),
      found = []
    const visit = (a) => {
      const key = a.join()
      if (seen.has(key)) return
      seen.add(key)
      for (let i = 0; i < 6; i++)
        if (a[i]) {
          const b = new Uint8Array(12)
          sowInto(a, i, b, 0)
          if (!mine(b) || !theirs(b)) continue
          if (again[0]) visit(b)
          else {
            const name = '>' + b.join()
            if (!seen.has(name) && !book.has(name.slice(1))) found.push(b)
            seen.add(name)
          }
        }
    }
    list.forEach(visit)
    return found
  }
  front.push(...gather([begin]))
  while (at < digits.length) {
    const after = []
    for (let a of front)
      for (;;) {
        const key = a.join()
        // A dash stands for a position that the search finds quickly enough by itself.
        if (!book.has(key)) book.set(key, digits[at++])
        if (book.get(key) === '-') break
        const b = new Uint8Array(12)
        sowInto(a, +book.get(key), b, 0)
        if (!mine(b) || !theirs(b)) break
        a = b
        if (!again[0]) {
          after.push(a)
          break
        }
      }
    front = gather(after)
  }
  return { book, front }
}

if (typeof importScripts === 'function') {
  let book = new Map()
  const reading = fetch('openings.txt' + location.search)
    .then((file) => (file.ok ? file.text() : ''))
    .then((digits) => (book = readBook(digits.trim()).book))
    .catch(() => {})
  onmessage = async ({ data: { key, pits, ms } }) => {
    await reading
    const pit = book.get(pits.join())
    postMessage({ key, ...(pit >= 0 ? { pit: +pit, certain: true } : bestPit(pits, ms)) })
  }
  // Get the endings ready while the first moves still come from the book.
  reading.then(() => endings || fillEndings())
}
