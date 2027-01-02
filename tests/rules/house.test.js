import test from 'node:test'
import assert from 'node:assert/strict'
import { anySets, load } from './context.js'
// Dice, dominoes, backgammon, cribbage, mahjong and the small sets.
const kit = (files, names, more = {}) =>
  load(
    files.map((f) => (f.startsWith('app/') ? f : 'sets/' + f)),
    `{${names},use:(i,state={})=>{id=i;g=state;return g},state:()=>g}`,
    { performance, ...more },
    anySets + 'let id=0,g={};const finish=(won,why)=>{g.end=true;g.won=won;g.result=why};',
  )
test('rolls and shuffles use the secure generator and are even', () => {
  const { below } = load([], '{below}'),
    seen = Array(6).fill(0)
  for (let i = 0; i < 60000; i++) seen[below(6)]++
  for (const n of seen) assert.ok(Math.abs(n - 10000) < 500, String(seen))
})
test('dice combinations score by the book', () => {
  const { farkleScore, yachtScore, chance } = kit(
    ['app/real', 'dice/die', 'dice/luck', 'dice/combos'],
    'farkleScore,yachtScore,chance',
  )
  assert.equal(farkleScore([1, 1, 1]), 1000)
  assert.equal(farkleScore([4, 4, 4, 4]), 800)
  assert.equal(farkleScore([1, 5]), 150)
  assert.equal(farkleScore([1, 2, 3, 4, 5, 6]), 1500)
  assert.equal(farkleScore([1, 3]), 0)
  assert.equal(yachtScore([3, 3, 3, 5, 5], 6), 19)
  assert.equal(yachtScore([3, 3, 3, 3, 5], 6), 0)
  assert.equal(yachtScore([4, 4, 4, 4, 2], 7), 16)
  assert.equal(yachtScore([5, 3, 1, 2, 4], 8), 30)
  assert.equal(yachtScore([6, 6, 6, 6, 6], 11), 50)
  assert.ok(Math.abs(chance(1, 3) - 19 / 27) < 1e-9)
})
test('backgammon enters from the bar first and uses as many dice as it can', () => {
  const { legal, dieMoves, shift, startMen, use } = kit(
    ['backgammon/table'],
    'legal,dieMoves,shift,startMen,use:(i)=>(id=i)',
  )
  use(300)
  const start = { p: [startMen(), startMen()] }
  assert.equal(start.p[0].length, 15)
  assert.equal(
    start.p[0].reduce((a, b) => a + b),
    167,
  )
  // The rival's five checkers on 13 and 6 block a five from the 24 point.
  assert.ok(!dieMoves(start, 0, 5).some((m) => m.from === 24))
  const bar = {
    p: [
      [25, 6, 6],
      [6, 6, 5, 5],
    ],
  }
  assert.deepEqual(
    [...legal(bar, 0, [3, 1])].map((m) => m.from),
    [25, 25],
  )
  assert.equal(
    legal(
      {
        p: [
          [25, 6],
          [6, 6, 5, 5],
        ],
      },
      0,
      [6, 5],
    ).length,
    0,
  )
  // Nothing leaves the board while a checker is still outside the home quarter.
  assert.ok(!dieMoves({ p: [[7, 2], [1]] }, 0, 2).some((m) => m.to === 0))
  assert.ok(dieMoves({ p: [[4, 2], [1]] }, 0, 6).some((m) => m.from === 4 && m.to === 0))
  // Only one die fits, so it must be the higher one.
  const one = {
    p: [
      [24, 10],
      [7, 7, 6, 6],
    ],
  }
  assert.deepEqual(
    [...legal(one, 0, [6, 5])].map((m) => m.die),
    [6],
  )
  assert.ok(shift({ p: [[6], [22]] }, 0, { from: 6, to: 3 }).p[1].includes(25))
})
test('backgammon rolls a double one time in six and plays it four times', () => {
  const { roll } = kit(
      ['app/real', 'backgammon/table', 'backgammon/backgammon'],
      'roll:()=>{g={};rollDice();return g}',
    ),
    seen = {}
  let doubles = 0
  for (let i = 0; i < 72000; i++) {
    const { shown, dice } = roll()
    seen[shown.join('')] = (seen[shown.join('')] || 0) + 1
    assert.equal(dice.length, shown[0] === shown[1] ? 4 : 2)
    doubles += dice.length === 4
  }
  assert.equal(Object.keys(seen).length, 36)
  assert.ok(Math.abs(doubles - 12000) < 600, String(doubles))
})
test('cribbage counts hands and never reaches an impossible score', () => {
  const { cribScore, pegScore, shuffle, arr } = kit(
    ['cards/deck', 'cribbage/cribbage'],
    'cribScore,pegScore,shuffle,arr',
  )
  const c = (rank, suit) => suit * 13 + rank - 1
  assert.equal(cribScore([c(5, 0), c(5, 1), c(5, 2), c(11, 3)], c(5, 3)).n, 29)
  assert.equal(cribScore([c(4, 0), c(5, 1), c(6, 2), c(5, 3)], c(11, 0)).n, 16)
  assert.equal(cribScore([c(2, 0), c(4, 0), c(8, 0), c(10, 0)], c(12, 1), true).n, 0)
  for (let i = 0; i < 4000; i++) {
    const [a, b, d, e, cut] = shuffle(arr(52))
    assert.ok(![19, 25, 26, 27].includes(cribScore([a, b, d, e], cut).n))
  }
  assert.equal(pegScore([c(7, 0), c(8, 1)]).n, 2)
  assert.equal(pegScore([c(4, 0), c(6, 1), c(5, 2)]).n, 5)
  assert.equal(pegScore([c(3, 0), c(3, 1), c(3, 2)]).n, 6)
})
test('mahjong measures how far a hand is from winning', () => {
  const { distance, tallyOf, readFace } = kit(
    ['mahjong/tiles', 'mahjong/mahjong'],
    'distance,tallyOf,readFace',
  )
  const away = (text) => distance(tallyOf(text.split(' ').map((t) => readFace(t) * 4)), 0)
  assert.equal(away('b1 b2 b3 d5 d5 d5 c7 c8 c9 E E E R R'), -1)
  assert.equal(away('b1 b2 b3 d5 d5 d5 c7 c8 c9 E E E R'), 0)
  assert.equal(away('b1 b2 b3 d5 d5 d5 c7 c8 E E E R R'), 0)
  assert.equal(away('b1 b4 b7 d2 d5 d8 c3 c6 c9 E S W N'), 8)
})
test('mahjong pair tables hold every tile and always have a move', () => {
  const { dealPairs, openPairs, mounds, touching, use } = kit(
    ['mahjong/tiles', 'mahjong/pairs'],
    'dealPairs,openPairs,mounds,touching,use:(i)=>(id=i)',
  )
  use(1100)
  mounds.forEach((mound, shape) => {
    const twins = Array.from({ length: mound.length / 2 }, (_, n) => [n % 34, n % 34]),
      places = mound.map((_, i) => i),
      faces = dealPairs(places, twins, shape, mound.length)
    assert.ok(faces.every((f) => f >= 0))
    assert.ok(openPairs(faces, shape).length)
  })
})
test('a double-six set has 28 different tiles and All Fives counts open ends', () => {
  const { allTiles, endTotal, openEnds, use } = kit(
    ['dominoes/tiles', 'dominoes/dominoes'],
    'allTiles,endTotal,openEnds,use:(i,s)=>{id=i;g=s}',
  )
  assert.equal(new Set(allTiles).size, 28)
  use(102, { root: [5, 5], arms: [[], [], [], []] })
  assert.equal(endTotal(), 10)
  use(102, { root: [5, 5], arms: [[[5, 0]], [[5, 4]], [[5, 1]], []] })
  assert.equal(endTotal(), 5)
  assert.deepEqual([...openEnds()], [0, 4, 1, 5])
})
test('the dreidel never loses a coin', () => {
  const { spin, use, state } = kit(['dreidel/dreidel'], 'spin')
  for (let n = 0; n < 200; n++) {
    use(800, { pot: 4, purse: [9, 9, 9, 9], round: 1, turn: 0 })
    for (let k = 0; k < 200 && !state().end; k++) {
      spin(state().turn)
      const { purse, pot } = state()
      assert.equal(pot + purse.reduce((a, b) => a + Math.max(0, b), 0), 40)
    }
    assert.ok(state().end)
  }
})
test('the coin swap takes 15 moves and every match puzzle has a one-move answer', () => {
  const { swapPath } = kit(['coins/coins'], 'swapPath')
  assert.equal(swapPath([1, 1, 1, 0, 2, 2, 2]).length, 15)
  const { newPuzzle, matchMoves, moveMatch, sumTruth } = kit(
    ['../app/duel', 'matchsticks/matches'],
    'newPuzzle,matchMoves,moveMatch,sumTruth',
  )
  for (let n = 0; n < 60; n++) {
    const q = newPuzzle()
    assert.equal(sumTruth(q), false)
    assert.ok(matchMoves(q).some((m) => sumTruth(moveMatch(q, m))))
  }
})
test('matador makes seven, Bergen counts headers and Fives and Threes stops at 61', () => {
  const { nearHalves, gainFor, use } = kit(
    ['dominoes/tiles', 'dominoes/dominoes'],
    'nearHalves,gainFor,use:(i,s)=>{id=i;g=s}',
  )
  const line = (root, right = [], left = []) => ({
    root,
    arms: [right, left, [], []],
    score: [0, 0],
  })
  use(104, line([6, 3]))
  assert.deepEqual([...nearHalves(64, 3)], [4])
  assert.deepEqual([...nearHalves(63, 3)], [])
  assert.deepEqual([...nearHalves(52, 0)], [5, 2])
  assert.deepEqual([...nearHalves(65, 0)], [])
  use(105, line([2, 2]))
  assert.equal(gainFor(0), 2)
  use(
    105,
    line(
      [2, 2],
      [
        [2, 5],
        [5, 2],
      ],
    ),
  )
  assert.equal(gainFor(0), 3)
  use(105, line([2, 4], [[4, 5]]))
  assert.equal(gainFor(0), 0)
  use(
    106,
    line(
      [6, 6],
      [
        [6, 2],
        [2, 3],
      ],
    ),
  )
  assert.equal(gainFor(0), 8)
  use(106, {
    ...line(
      [6, 6],
      [
        [6, 2],
        [2, 3],
      ],
    ),
    score: [54, 0],
  })
  assert.equal(gainFor(0), 0)
})
test('trains and chicken feet keep every tile and always come to an end', () => {
  const { nineTiles, play } = kit(
    ['dominoes/tiles', 'dominoes/branches', 'dominoes/dominoes', 'dominoes/trains'],
    `nineTiles, play(i, check) {
      id = i
      g = { sel: [], msg: '' }
      trains('init')
      for (let n = 0; !g.end && n < 5000; n++) {
        if (g.phase === 'next') trains('play', -3)
        // Everybody plays like a rival, you included.
        else trains('step')
        check(g, places28)
      }
      return g
    }`,
  )
  assert.equal(new Set(nineTiles).size, 55)
  for (let n = 0; n < 12; n++)
    for (const i of [107, 108]) {
      const end = play(i, (g) => {
        const table = i === 107 ? g.rails.flat().length + 1 : g.nodes.length
        assert.equal(g.h.flat().length + g.bone.length + table, i === 107 ? 55 : 28)
        for (const rail of g.rails)
          rail.forEach(([near], k) => assert.equal(near, k ? rail[k - 1][1] : g.hub))
        g.nodes.slice(1).forEach(({ t, up }) => assert.equal(t[0], g.nodes[up].t[1]))
      })
      assert.ok(end.end)
    }
})

test('the games of short rounds rank their rolls by the book', () => {
  const { pokerHand, ceeloRank, mexicoRank, threesKeep, generalaScore } = kit(
    ['app/real', 'dice/die', 'dice/luck', 'dice/combos', 'dice/rounds'],
    'pokerHand,ceeloRank,mexicoRank,threesKeep,generalaScore',
  )
  const rising = (list, rank) =>
    list.map(rank).forEach((v, i, all) => assert.ok(!i || v > all[i - 1], `${list[i]}: ${v}`))
  rising(
    [
      [1, 2, 3, 4, 6],
      [1, 1, 3, 4, 6],
      [6, 6, 3, 4, 5],
      [2, 2, 1, 1, 3],
      [3, 3, 3, 1, 2],
      [1, 2, 3, 4, 5],
      [6, 5, 4, 3, 2],
      [2, 2, 2, 1, 1],
      [1, 1, 1, 1, 2],
      [1, 1, 1, 1, 1],
    ],
    (d) => pokerHand(d).value,
  )
  rising(
    [
      [3, 2, 1],
      [6, 6, 1],
      [2, 6, 2],
      [1, 1, 1],
      [6, 6, 6],
      [5, 6, 4],
    ],
    ceeloRank,
  )
  assert.equal(ceeloRank([2, 4, 6]), null)
  rising(
    [
      [1, 3],
      [5, 6],
      [1, 1],
      [6, 6],
      [1, 2],
    ],
    mexicoRank,
  )
  assert.deepEqual([...threesKeep([5, 3, 1, 3, 2]).keep].sort(), [1, 3])
  assert.equal(threesKeep([5, 1, 1, 6, 2]).keep.length, 1)
  assert.equal(generalaScore([2, 2, 2, 5, 5], 7, true), 35)
  assert.equal(generalaScore([2, 3, 4, 5, 6], 6, false), 20)
  assert.equal(generalaScore([4, 4, 4, 4, 4], 9, true), 50)
})
test('games without hitting keep their own limits', () => {
  const { dieMoves, shift, facing, use } = kit(['backgammon/table'], 'dieMoves,shift,facing')
  const moves = (i, mine, theirs, die, more) => {
      use(i)
      return dieMoves({ p: [mine, theirs], pin: {}, ...more }, 0, die).map((m) => m.from)
    },
    pile = (n, ...others) => [...Array(n).fill(24), ...others]
  use(304)
  assert.equal(facing(24), 12)
  assert.equal(facing(facing(7)), 7)
  // The runner has to get past 12 before anybody follows. One checker closes a point.
  assert.deepEqual([...moves(304, pile(14, 13), pile(15), 2)], [13])
  assert.deepEqual([...moves(304, pile(14, 11), pile(15), 2)], [24, 11])
  assert.deepEqual([...moves(304, pile(14, 13), pile(15), 1)], [])
  // The last free point of the first quarter stays free.
  assert.ok(!moves(304, pile(5, 23, 22, 21, 20, 9), pile(15), 5).includes(24))
  // Narde: one from the head, and no wall of six while every rival is behind it.
  assert.deepEqual([...moves(305, pile(14, 20), pile(15), 2, { head: 0 })], [20])
  const wall = pile(8, 11, 10, 9, 8, 7, 7)
  assert.ok(!moves(305, wall, pile(15), 1, { head: 1 }).includes(7))
  assert.ok(moves(305, wall, pile(14, 3), 1, { head: 1 }).includes(7))
  // Acey-Deucey: waiting checkers may stay where they are, a checker on the bar may not.
  assert.deepEqual([...moves(306, [26, 26, 10], [26], 3)], [26, 10])
  assert.deepEqual([...moves(306, [26, 25, 10], [26], 3)], [25])
  assert.equal(shift({ p: [[26], [26]], pin: {} }, 0, { from: 26, to: 22 }).p[0][0], 22)
})
test('every practice move on a backgammon lesson board is legal', () => {
  const { lessons, dieMoves, facing, use } = load(
    ['sets/backgammon/table', 'sets/backgammon/lessons'],
    '{lessons,dieMoves,facing,use:(i)=>(id=i)}',
    {},
    anySets + 'const lessons={},quizzes={};let id=0,g={};',
  )
  for (const i of Object.keys(lessons)) {
    use(Number(i))
    for (const line of lessons[i].split('\n')) {
      const board = line.split('|')[2]?.replace('board ', '')
      if (!board) continue
      const s = { p: [[], []], pin: {}, head: 1 },
        dice = [],
        want = []
      for (const word of board.trim().split(' ')) {
        const [, kind, a, b = 1] = /^([wbd*!])(\d+)(?:x(\d+))?$/.exec(word)
        if (kind === 'w') s.p[0].push(...Array(+b).fill(+a))
        if (kind === 'b') s.p[1].push(...Array(+b).fill(a > 25 ? 26 : facing(+a)))
        if (kind === 'd') dice.push(+a)
        if (kind === '!') want.push(+a)
      }
      assert.ok(
        s.p.every((men) => men.length <= 15),
        i + line,
      )
      if (i !== '303')
        for (const p of s.p[0]) assert.ok(p > 24 || !p || !s.p[1].includes(facing(p)), i + line)
      for (const to of want)
        assert.ok(
          dice.some((d) => dieMoves(s, 0, d).some((m) => m.to === to)),
          i + line,
        )
    }
  }
})
test('cribbage tables of every size deal, count and end', () => {
  const { use, state, cribbage, cribScore, hint, readCard, ids } = kit(
    ['cards/deck', 'cribbage/cribbage'],
    'cribbage,cribScore,readCard,hint:()=>sets.cribbage.help.hint(),ids:Object.keys(cribTables).map(Number)',
    { innerWidth: 390, motion: { toast() {} } },
  )
  const score = (text, cut) => cribScore(text.split(' ').map(readCard), readCard(cut)).n
  assert.equal(score('5♥ 6♠ J♦', '4♣'), 7)
  assert.equal(score('2♥ 7♥ K♥', '9♥'), 4)
  assert.equal(score('4♥ 5♠ 6♦ J♣', '5♣'), 17)
  assert.equal(score('Q♥ 9♠ 10♦ 2♣', '5♣'), 4)
  assert.equal(score('7♠ 8♦ 8♥ 9♣', 'K♠'), 12)
  assert.equal(score('7♥ 8♦ 8♠ K♣', '5♣'), 8)
  assert.equal(score('6♣ 6♥ 9♠ 2♦', '9♦'), 12)
  assert.equal(score('10♠ J♥ 5♣ 2♦', '5♦'), 10)
  for (const i of ids) {
    use(i, { sel: [], msg: '' })
    cribbage('init')
    const seats = state().h.length
    for (let n = 0; !state().end; n++) {
      assert.ok(n < 3000)
      const g = state()
      if (g.phase === 'play') {
        // Nobody loses or finds a card.
        const held = [...g.h.flat(), ...g.pile.map((x) => x.c), ...g.done.map((x) => x.c)]
        assert.equal(new Set([...held, ...g.crib, g.cut]).size, seats * (i === 701 ? 3 : 4) + 5)
      }
      if (g.auto) cribbage('step')
      else for (const key of [hint().from].flat()) cribbage('play', Number(key))
    }
    assert.ok(Math.max(...state().score) <= 61)
  }
})
