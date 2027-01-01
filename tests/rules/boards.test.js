import test from 'node:test'
import assert from 'node:assert/strict'
import { anySets, catalog, load } from './context.js'
// Games where nothing is hidden: move generators, endings and the positions used in lessons.
const boards = (set, files, more = '') =>
  load(
    ['app/duel', ...files.map((f) => `sets/${set}/${f}`), `sets/${set}/lessons`],
    `{duels,lessons,use:(i)=>(id=i,duels[i]),think:(s,o)=>think(s,o)${more}}`,
    { performance, document: {} },
    anySets + 'const lessons={},quizzes={};let id=0,g={};',
  )
const chessboard = boards('chessboard', ['board']),
  stones = boards('stones', ['stones'], ',nimSum'),
  paper = boards('paper', ['grids', 'guessing'], ',randomFleet,bestShot'),
  marbles = boards('marbles', ['hop', 'ring', 'star', 'marbles'], ',jumps33,holes33')
const count = (game, s, depth) =>
  depth ? game.moves(s).reduce((n, m) => n + count(game, game.play(s, m), depth - 1), 0) : 1
const play = (game, s, ...moves) => moves.reduce((s, m) => game.play(s, m), s)

test('chess finds exactly the known number of positions', () => {
  const chess = chessboard.use(400)
  assert.deepEqual(
    [1, 2, 3].map((d) => count(chess, chess.start(), d)),
    [20, 400, 8902],
  )
  // Castling, en passant, pins and checks all at once.
  const busy = {
    ...chess.read('r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R'),
    c: 15,
  }
  assert.deepEqual(
    [1, 2].map((d) => count(chess, busy, d)),
    [48, 2039],
  )
  const ending = chess.read('8/2p5/3p4/KP5r/1R3p1k/8/4P1P1/8')
  assert.deepEqual(
    [1, 2, 3, 4].map((d) => count(chess, ending, d)),
    [14, 191, 2812, 43238],
  )
})
test('chess knows mate from stalemate', () => {
  const chess = chessboard.use(400),
    over = (rows) => chess.over({ ...chess.read(rows), t: 1 })?.win
  assert.equal(over('4R1k1/5ppp/8/8/8/8/8/6K1'), 0)
  assert.equal(over('k7/2Q5/1K6/8/8/8/8/8'), -1)
  assert.equal(over('4k3/8/8/8/8/8/8/K3R3'), undefined)
})
test('checkers forces jumps and finds the known number of positions', () => {
  const checkers = chessboard.use(403)
  assert.deepEqual(
    [1, 2, 3, 4, 5].map((d) => count(checkers, checkers.start(), d)),
    [7, 49, 302, 1469, 7361],
  )
})
test('mancala keeps every stone, captures and gives another turn', () => {
  const mancala = stones.use(500),
    total = (s) => s.p.flat().length,
    first = play(mancala, mancala.start(), { t: 2 })
  assert.equal(first.p[6].length, 1)
  assert.equal(first.t, 0)
  const capture = play(mancala, mancala.read('1,0,0,0,4,0,5,0,0,0,0,6,2,3'), { t: 0 })
  assert.equal(capture.p[6].length, 5 + 1 + 6)
  // The rival runs out. What is left on your side waits for you.
  let end = play(mancala, mancala.read('3,2,0,0,0,1,20,0,0,0,0,0,0,22'), { t: 5 })
  assert.deepEqual([end.t, end.p[0].length, mancala.over(end)], [0, 3, null])
  end = play(mancala, end, { t: 0 })
  end = play(mancala, end, { t: 1 })
  assert.equal(mancala.over(end).win, 0)
  assert.equal(end.p[6].length, 26)
  for (const i of [500, 501]) {
    const game = stones.use(i)
    for (let n = 0; n < 20; n++) {
      let s = game.start()
      for (let k = 0; k < 500 && !game.over(s); k++) {
        const list = game.moves(s)
        s = game.play(s, list[(k * 7 + n) % list.length])
        assert.equal(total(s), 48)
      }
      assert.ok(game.over(s))
    }
  }
})
test('the nim hint always leaves a balanced table', () => {
  const nim = stones.use(502),
    s = nim.start(),
    next = nim.play(s, stones.think(s, { ms: 2000, depth: 12 }))
  assert.notEqual(stones.nimSum(s.p), 0)
  assert.equal(stones.nimSum(next.p), 0)
})
test('a careful tic-tac-toe player never loses', () => {
  const game = paper.use(600)
  const seen = new Set()
  ;(function walk(s) {
    const key = s.b.join('') + s.t
    if (seen.has(key)) return
    seen.add(key)
    const end = game.over(s)
    if (end) return assert.notEqual(end.win, 1)
    const list = s.t ? game.moves(s) : [paper.think(s, { ms: 5000, depth: 9 })]
    for (const m of list) walk(game.play(s, m))
  })(game.start())
})
test('closing a box in dots and boxes scores and earns another line', () => {
  const game = paper.use(601),
    s = play(game, game.read('0,4,20'), { t: 21 })
  assert.equal(s.o[0], 1)
  assert.equal(s.t, 0)
})
test('fleets never overlap and the hint never repeats a shot', () => {
  for (let n = 0; n < 200; n++) {
    const fleet = paper.randomFleet()
    assert.equal(new Set(fleet.flat()).size, 17)
    assert.ok(fleet.flat().every((i) => i >= 0 && i < 100))
  }
  const fleet = paper.randomFleet(),
    shots = []
  while (!fleet.flat().every((i) => shots.includes(i))) {
    const { shot } = paper.bestShot(fleet, shots)
    assert.ok(!shots.includes(shot))
    shots.push(shot)
  }
  assert.ok(shots.length < 90)
})
test('the marble boards have the right number of holes and moves', () => {
  assert.equal(marbles.holes33.length, 33)
  assert.equal(marbles.jumps33.length, 76)
  const star = marbles.use(1202)
  assert.equal(star.moves(star.start()).length, 14)
})
test('every practice move in a lesson is legal', () => {
  const { sets } = catalog()
  let checked = 0
  const wrong = []
  for (const [key, kit] of Object.entries({ chessboard, stones, paper, marbles }))
    for (const i of sets[key].ids) {
      const game = kit.duels[i]
      if (!game?.read) continue
      kit.use(i)
      for (const line of kit.lessons[i].split('\n')) {
        const row = /\|board (\S+) ([^|]*![^|]*)/.exec(line)
        if (!row) continue
        // The morris lessons show the first phase, with stones still in hand.
        const s = Object.assign(game.read(row[1]), i === 504 && { hand: [5, 5] }),
          right = [...row[2].matchAll(/!(\S+)/g)].map((m) => game.at(m[1])),
          legal = game.moves(s).flatMap((m) => [m.f, m.t])
        for (const cell of right)
          if (!legal.includes(cell))
            wrong.push(`${sets[key].games[i - sets[key].first].name}: ${line}`)
        checked++
      }
    }
  assert.deepEqual(wrong, [])
  assert.ok(checked > 15, 'found ' + checked)
})
