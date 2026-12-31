import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'

// Test the same global scripts shipped to a table in a fresh isolated context.
function rules(files, expression, scope = {}, before = '') {
  const source = files.map((file) => readFileSync('src/' + file + '.js', 'utf8')).join('\n')
  return runInNewContext(before + source + '\n(' + expression + ')', { assert, ...scope })
}
const deck = rules(['deck', 'solo', 'social'], '{shuffle,arr,bj,gin,thirty,poker,n99,catches}')
const classic = rules(
  ['classics/cards'],
  '{bridgeScore,winner,options,auction,deal,bidAI,calls,lay,suggest,collect,piquet,exchange,discards}',
)
test('all cards survive a shuffle exactly once', () => {
  assert.deepEqual(
    [...deck.shuffle(deck.arr(52))].sort((a, b) => a - b),
    Array.from({ length: 52 }, (_, i) => i),
  )
})
test('blackjack aces change value when necessary', () => {
  assert.equal(deck.bj([0, 13, 8]), 21)
  assert.equal(deck.bj([0, 13, 8, 11]), 21)
  assert.equal(deck.bj([0, 11]), 21)
})
test('gin uses disjoint melds and minimizes deadwood', () => {
  assert.equal(deck.gin([0, 1, 2, 15, 28, 41, 10]), 10)
  assert.equal(deck.gin([0, 1, 2, 15, 28]), 3)
})
test('poker ranks wheels below six-high straights and breaks ties by kicker', () => {
  let p = deck.poker
  assert.equal(p([0, 9, 10, 11, 12]).name, 'Royal flush')
  assert.ok(p([0, 1, 2, 3, 17]).value < p([1, 2, 3, 4, 18]).value)
  assert.ok(p([0, 13, 2, 3, 5]).value > p([0, 13, 2, 3, 4]).value)
})
test('thirty-one counts only one suit or three of a kind', () => {
  assert.equal(deck.thirty([39, 51, 34]), 21)
  assert.equal(deck.thirty([39, 50, 51]), 31)
  assert.equal(deck.thirty([5, 18, 31]), 30.5)
})
test('Scopa prioritizes a single equal capture', () => {
  assert.deepEqual([...deck.catches([5, 1, 3], 18)[0]], [5])
  assert.equal(deck.catches([1, 3], 18)[0].length, 2)
})
test('Ninety-Nine hold, reverse and ceiling values', () => {
  assert.equal(deck.n99(98, 12), 99)
  assert.equal(deck.n99(99, 9), 89)
  assert.equal(deck.n99(99, 3), 99)
})
test('a trump outranks the led ace but following suit is required', () => {
  const lead = [{ i: 2, x: 12 }]
  assert.deepEqual([...classic.options([39, 1], lead)], [1])
  assert.equal(classic.winner([...lead, { i: 1, x: 39 }], 3), 1)
})
test('duplicate bridge game, overtrick and doubled undertrick scores', () => {
  const score = (need, tricks, tr, mult = 1) =>
    classic.bridgeScore({ need, count: [tricks], side: 0, tr, mult })
  assert.equal(score(9, 9, 4), 400)
  assert.equal(score(10, 11, 3), 450)
  assert.equal(score(10, 6, 3, 2), -800)
})
for (const [i, name] of ['Bridge', 'Whist', 'Piquet'].entries()) {
  test(name + ' deals complete with legal plays', () => {
    for (let n = 0; n < 25; n++) {
      let g = i === 2 ? classic.piquet() : classic.deal(i)
      if (i === 2) {
        g.sel = classic.discards(g.h[0], g.max)
        classic.exchange(g)
        g.phase = 'play'
      }
      while (g.phase === 'bid') {
        let call = classic.bidAI(g)
        assert.ok(classic.calls(g).includes(call))
        classic.auction(g, call)
      }
      for (let j = 0; j < 52 && g.phase !== 'over'; j++) {
        const c = classic.suggest(g)
        assert.ok(classic.options(g.h[g.turn], g.t).includes(c))
        classic.lay(g, c)
        if (g.phase === 'trick') classic.collect(g)
      }
      assert.equal(g.phase, 'over')
      assert.ok(g.score.every(Number.isFinite))
      assert.ok(g.h.every((h) => h.length === 0) || g.result.includes('passed'))
    }
  })
}

const freecell = (expression) =>
  rules(
    ['deck', 'solo', 'hints'],
    expression,
    { performance, document: {}, engineName: () => 'solo' },
    'let id = 11, g, seed; const finish = () => (g.end = true);',
  )
test('FreeCell hints are legal and lead to a win', () => {
  // Fixed deals. The last two need a long search.
  const play = freecell(`(deal) => {
    seed = 1000 + deal * 7919
    Math.random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
    g = { d: shuffle(arr(52)), sel: [], a: [], b: [], t: [], msg: '' }
    solo('init')
    for (let n = 0; n < 400 && !g.end; n++) {
      if (canFinish()) {
        sendHome()
        continue
      }
      while (!freecellThink(20));
      const h = hintFor()
      if (!h.to) return h.text
      g.sel = h.from.split(',').map(Number)
      solo('play', ...h.to.split(',').map(Number))
      if (g.sel.length || g.msg) return 'illegal ' + h.text
    }
    return g.end ? 'won' : 'ran out of moves'
  }`)
  for (const deal of [0, 1, 2, 3, 4, 72, 132]) assert.equal(play(deal), 'won', 'deal ' + deal)
})
test('a lost FreeCell position is called lost instead of guessing', () => {
  const text = freecell(`() => {
    // Kings fill the cells and no exposed card fits on another.
    const tops = [2, 41, 4, 43, 6, 45, 8, 47],
      kings = [12, 25, 38, 51],
      rest = arr(52).filter((c) => !tops.includes(c) && !kings.includes(c))
    g = { a: tops.map((c) => [...rest.splice(0, 5), c]), cells: kings, f: [0, 0, 0, 0] }
    g = { ...g, down: arr(8).map(() => 0), b: [], d: [], sel: [] }
    while (!freecellThink(20));
    return hintFor().text
  }`)()
  assert.match(text, /no longer be won/)
})
test('a FreeCell run needs enough open space to move', () => {
  const fits = rules(
    ['deck', 'solo'],
    `(cells) => {
      id = 11
      // 5♣ 4♦ 3♣ onto 6♦
      g = { down: [0, 0], a: [[4, 16, 2], [18]], cells, f: [0, 0, 0, 0], b: [] }
      return soloFits(0, 0, 1)
    }`,
    {},
    'let id, g;',
  )
  assert.equal(fits([null, null, 9, 9]), true)
  assert.equal(fits([null, 9, 9, 9]), false)
})

test('a solitaire offers to finish only when the win is certain, and then always wins', () => {
  const run = rules(
    ['deck', 'solo'],
    `(game) => {
      id = game
      // Deal the rest of a won game: columns in descending order, some cards already home.
      const n = id === 3 ? 7 : 8
      g = { f: [3, 1, 4, 2], cells: [null, null, null, null], d: [], b: [], sel: [] }
      g = { ...g, a: arr(n).map(() => []), down: arr(n).map(() => 0) }
      const left = shuffle(arr(52).filter((c) => R(c) > g.f[S(c)]))
      if (id === 3) {
        g.d = left.splice(0, 9)
        g.b = left.splice(0, 4)
      } else g.cells = [left.pop(), null, left.pop(), null]
      left.sort((x, y) => R(y) - R(x)).forEach((c) => pick(g.a).push(c))
      const open = canFinish()
      // A king blocks only when it lands on a lower card, not on an empty column or a king.
      const buried = g.a.find((h) => h.length && R(last(h)) < R(12))
      if (id === 3) g.down[0] = 1
      else buried.push(12)
      const blocked = canFinish()
      if (id === 3) g.down[0] = 0
      else buried.pop()
      let moves = 0
      while (canFinish() && moves++ < 60) sendHome()
      return [open, blocked, g.end, moves].join()
    }`,
    {},
    'let id, g; const finish = () => (g.end = true);',
  )
  for (let i = 0; i < 50; i++)
    for (const game of [3, 11]) assert.equal(run(game), 'true,false,true,42')
})
