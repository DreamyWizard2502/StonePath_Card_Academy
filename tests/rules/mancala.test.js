import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { performance } from 'node:perf_hooks'
import { runInNewContext } from 'node:vm'
import { anySets, load } from './context.js'
// The impossible mancala rival: its own fast copy of the rules, its book and its search.
const game = load(
    ['app/duel', 'sets/stones/stones', 'sets/stones/lessons'],
    '(id=500,duels[500])',
    { performance, document: {} },
    anySets + 'const lessons={},quizzes={};let id=0,g={};',
  ),
  mind = runInNewContext(
    readFileSync('src/sets/stones/perfect.js', 'utf8') +
      ';({readBook,bestPit,study,sowInto,again,ending,fillEndings})',
    { performance },
  ),
  digits = readFileSync('src/sets/stones/openings.txt', 'utf8').trim(),
  { book, front } = mind.readBook(digits)
mind.fillEndings()
let seed = 7
const below = (n) => (seed = (seed * 48271) % 2147483647) % n,
  counts = (s) => s.p.map((pit) => pit.length),
  // The side to move first, as perfect.js sees it.
  view = (s) => {
    const c = counts(s)
    return s.t ? [...c.slice(7, 13), ...c.slice(0, 6)] : [...c.slice(0, 6), ...c.slice(7, 13)]
  },
  ahead = (s) => s.p[6].length - s.p[13].length

test('the impossible rival plays by the same rules as the table', () => {
  for (let n = 0; n < 60; n++) {
    let s = game.start()
    while (!s.rest) {
      const list = game.moves(s),
        m = list[below(list.length)],
        next = game.play(s, m),
        b = new Uint8Array(12),
        won = mind.sowInto(view(s), m.t % 7, b, 0),
        store = s.t ? 13 : 6
      assert.equal(won, next.p[store].length - s.p[store].length)
      if (!next.rest) {
        assert.deepEqual([...b], [...view(next)])
        assert.equal(!!mind.again[0], next.t === s.t)
      }
      s = next
    }
  }
})
test('endings are worth what trying every move says', () => {
  const worth = (s) => {
    if (s.rest) {
      const c = view(s)
      return c.slice(0, 6).reduce((a, b) => a + b) - c.slice(6).reduce((a, b) => a + b)
    }
    const store = s.t ? 13 : 6
    return Math.max(
      ...game.moves(s).map((m) => {
        const next = game.play(s, m)
        // Leftovers are counted for the side that t names.
        const v = worth(next)
        return next.p[store].length - s.p[store].length + (next.t === s.t ? v : -v)
      }),
    )
  }
  for (let n = 0; n < 40; n++) {
    const p = Array(14).fill(0)
    p[below(6)]++
    p[7 + below(6)]++
    for (let k = below(6); k >= 0; k--) p[[0, 1, 2, 3, 4, 5, 7, 8, 9, 10, 11, 12][below(12)]]++
    const s = { ...game.read(p.join()), t: below(2) },
      a = Uint8Array.from(view(s))
    assert.equal(
      mind.ending(
        a,
        a.reduce((x, y) => x + y),
        0,
      ),
      worth(s),
      p.join(),
    )
  }
})
// Worked out by scripts/mancala.cpp: the pits of the side to move, its rival's, and the worth.
const KNOWN = [
  ['1,2,0,10,0,3,0,2,0,4,0,4', 10],
  ['0,1,2,1,8,0,0,7,2,7,0,2', 8],
  ['1,2,0,10,0,1,0,9,7,2,0,2', 8],
  ['0,2,3,7,0,1,1,6,0,2,7,6', 7],
  ['1,3,0,10,0,1,4,4,5,4,0,0', 14],
  ['0,1,2,1,8,0,0,7,0,8,2,2', 11],
]
test('the search finds the worth that the solver found', () => {
  for (const [pits, worth] of KNOWN) {
    const { list, certain } = mind.study(pits.split(',').map(Number), 20000)
    assert.ok(certain)
    assert.equal(list[0].v, worth, pits)
  }
})
test('the book ends where the search takes over', () => {
  assert.match(digits, /^[0-5-]+$/)
  assert.equal(book.size, digits.length)
  assert.equal(front.length, 0)
  for (const [pits, pit] of book) if (pit !== '-') assert.ok(+pits.split(',')[pit] > 0)
})
test('the impossible rival never loses when it starts', () => {
  // With perfect play it wins by eight. Anything else can only help it.
  for (let n = 0; n < 8; n++) {
    let s = { ...game.start(), t: 1 }
    while (!game.over(s)) {
      const list = game.moves(s),
        pit = book.get(view(s).join())
      let m
      if (s.rest) m = list.at(-1)
      else if (s.t) m = { t: 7 + +(pit >= 0 ? pit : mind.bestPit(view(s), 4000).pit) }
      // The player grabs the most stones at once, or sometimes anything.
      else if (below(4))
        m = list.reduce((a, b) => (ahead(game.play(s, b)) > ahead(game.play(s, a)) ? b : a))
      else m = list[below(list.length)]
      s = game.play(s, m)
    }
    assert.ok(ahead(s) <= -8, 'ahead by ' + -ahead(s))
  }
})
