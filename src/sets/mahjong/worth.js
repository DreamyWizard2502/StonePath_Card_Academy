// Reading a finished hand: every way to split it, and what all styles need to know about it.
//
// A finished hand is h = { n: how many of each face are hidden, the last tile included,
//   open: claimed sets { k, f, shut }, last: the face that finished it, drawn: from the wall,
//   seat and round: winds 0 to 3, flowers: faces, waits: how many faces would have finished it,
//   and true or false for end, over, rob, first, riichi, double, quick }.
const honor = (f) => f > 26,
  terminal = (f) => f < 27 && (f % 9 === 0 || f % 9 === 8),
  outer = (f) => honor(f) || terminal(f),
  familyOf = (f) => Math.floor(f / 9),
  outerFaces = [0, 8, 9, 17, 18, 26, 27, 28, 29, 30, 31, 32, 33],
  orders = [
    [0, 1, 2],
    [0, 2, 1],
    [1, 0, 2],
    [1, 2, 0],
    [2, 0, 1],
    [2, 1, 0],
  ],
  // Knitted: 1 4 7 in one suit, 2 5 8 in another, 3 6 9 in the third.
  knits = orders.map((o) => o.flatMap((s, k) => [0, 3, 6].map((r) => s * 9 + r + k)))
// All ways to split hidden tiles into sets and a pair.
function splits(n, need) {
  const found = [],
    sets4 = []
  const go = (i, pair) => {
    while (i < 34 && !n[i]) i++
    if (i > 33) return found.push({ pair, sets: [...sets4] })
    if (sets4.length === need) return
    if (n[i] > 2) {
      n[i] -= 3
      sets4.push({ k: 'pung', f: i, shut: true })
      go(i, pair)
      sets4.pop()
      n[i] += 3
    }
    if (i < 27 && i % 9 < 7 && n[i + 1] && n[i + 2]) {
      ;(n[i]--, n[i + 1]--, n[i + 2]--)
      sets4.push({ k: 'chow', f: i, shut: true })
      go(i, pair)
      sets4.pop()
      ;(n[i]++, n[i + 1]++, n[i + 2]++)
    }
  }
  for (let p = 0; p < 34; p++)
    if (n[p] > 1) {
      n[p] -= 2
      go(0, p)
      n[p] += 2
    }
  return found
}
const allOrphans = (n) => outerFaces.every((f) => n[f]) && sum(outerFaces.map((f) => n[f])) === 14,
  allPairs = (n, twice) => sum(n) === 14 && n.every((c) => !c || c === 2 || (twice && c === 4)),
  // Fourteen different tiles out of the knitted nine and the seven honors.
  allKnitted = (n) =>
    sum(n) === 14 &&
    n.every((c) => c < 2) &&
    knits.some((k) => n.every((c, f) => !c || honor(f) || k.includes(f)))
// Every reading of the hand. end is the set that the last tile finished, or 'pair'.
function readings(h, shapes, need = 4) {
  const list = [],
    done = h.open.length
  if (!done) {
    if (shapes.includes('orphans') && allOrphans(h.n)) list.push({ shape: 'orphans' })
    if (shapes.includes('pairs') && allPairs(h.n)) list.push({ shape: 'pairs' })
    if (shapes.includes('pairs4') && allPairs(h.n, true)) list.push({ shape: 'pairs' })
    if (shapes.includes('knitted') && allKnitted(h.n)) list.push({ shape: 'knitted' })
  }
  const use = (split, knit) => {
    const ends = split.sets.filter((s) =>
      s.k === 'chow' ? h.last >= s.f && h.last < s.f + 3 && h.last < 27 : s.f === h.last,
    )
    if (split.pair === h.last) ends.push('pair')
    for (const end of ends.length ? ends : [null]) {
      let wait = 'two'
      if (end === 'pair') wait = 'single'
      else if (end?.k === 'pung') wait = 'pung'
      else if (end) {
        const at = h.last - end.f
        if (at === 1) wait = 'closed'
        else if ((at === 2 && end.f % 9 === 0) || (at === 0 && end.f % 9 === 6)) wait = 'edge'
      }
      list.push({
        shape: 'sets',
        knit,
        pair: split.pair,
        end,
        wait,
        // A set of three that a thrown tile finished does not count as hidden.
        sets: [
          ...split.sets.map((s) =>
            s === end && !h.drawn && s.k === 'pung' ? { ...s, shut: false } : s,
          ),
          ...h.open,
        ],
      })
    }
  }
  for (const split of splits(h.n, need - done)) use(split)
  if (shapes.includes('knitted') && done < 2)
    for (const k of knits) {
      if (!k.every((f) => h.n[f])) continue
      const rest = [...h.n]
      for (const f of k) rest[f]--
      for (const split of splits(rest, 1 - done)) use(split, k)
    }
  return list
}
// What the styles ask about a reading.
function traits(h, v) {
  const all = [...h.n]
  for (const s of h.open)
    if (s.k === 'chow') for (const d of [0, 1, 2]) all[s.f + d]++
    else all[s.f] += s.k === 'kong' ? 4 : 3
  const faces = arr(34).filter((f) => all[f]),
    sets5 = v.sets ?? [],
    chows = sets5.filter((s) => s.k === 'chow').map((s) => s.f),
    threes5 = sets5.filter((s) => s.k !== 'chow'),
    suits5 = new Set(faces.filter((f) => f < 27).map(familyOf)),
    honors = faces.some(honor),
    alike = threes5.map((s) => s.f)
  return {
    all,
    faces,
    chows: sort(chows),
    alike: sort(alike),
    threes: threes5,
    suits: suits5.size,
    honors,
    flush: suits5.size === 1 && !honors,
    half: suits5.size === 1 && honors,
    kongs: threes5.filter((s) => s.k === 'kong'),
    dragons: alike.filter((f) => f > 30),
    winds: alike.filter((f) => f > 26 && f < 31),
    hidden: threes5.filter((s) => s.shut).length,
    closed: h.open.every((s) => s.shut),
    allOuter: faces.every(outer),
    // Every set and the pair hold a one, a nine or an honor.
    outside:
      v.shape === 'sets' &&
      !v.knit &&
      outer(v.pair) &&
      sets5.every((s) => (s.k === 'chow' ? s.f % 9 === 0 || s.f % 9 === 6 : outer(s.f))),
  }
}
const nineGates = (h) => {
  const first = h.n.findIndex((c) => c),
    s = familyOf(first) * 9
  return (
    !h.open.length &&
    first < 27 &&
    sum(h.n.slice(s, s + 9)) === 14 &&
    h.n.slice(s, s + 9).every((c, r) => c >= (r % 8 ? 1 : 3))
  )
}
// Take the reading that is worth most. score(v, t) gives a list of [points, reason].
function bestReading(h, style, score) {
  let top = null
  for (const v of readings(h, style.shapes, style.need)) {
    const parts = score(v, traits(h, v)),
      n = sum(parts.map((p) => p[0]))
    if (!top || n > top.n || (n === top.n && parts.fu > top.parts.fu))
      top = { n, parts, v, all: traits(h, v).all }
  }
  return top
}
const windWord = (f) => windNames[f - 27].toLowerCase() + ' wind',
  dragonWord = (f) => faceName(f).toLowerCase()
