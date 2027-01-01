import test from 'node:test'
import assert from 'node:assert/strict'
import { anySets, load } from './context.js'
// The five mahjong styles: what known hands are worth, and whole games played by the rivals.
const files = [
  'tiles',
  'mahjong',
  'worth',
  'four',
  'hongkong',
  'riichi',
  'official',
  'taiwan',
  'american',
]
const open = () =>
  load(
    files.map((f) => 'sets/mahjong/' + f),
    `{readFace,readings,styles,rivalTurn,fourPlayers,tryWin,bestThrow,styleHint,waitsOf,american,americanHint,allHandsUS,bestHandsUS,throwUS,swapsUS,ownCard,us:(more)=>{id=1107;g={};american('init');Object.assign(g,more);return g},state:()=>g,use:(i)=>{id=i;g={};fourPlayers('init');return g}}`,
    { performance },
    anySets + 'let id=0,g={};const finish=(won,why)=>{g.end=true;g.won=won;g.result=why};',
  )
const kit = open()
// "b1 b2 b3 R R +RRR kong" : hidden tiles, then claimed sets after a plus. The last hidden tile
// is the one that finished the hand.
function worth(style, text, more = {}) {
  const [hidden, ...claimed] = text.split(' + '),
    faces = hidden.split(' ').map(kit.readFace),
    n = Array(34).fill(0)
  for (const f of faces) n[f]++
  const sets = claimed.map((c) => {
    const [name, k, shut] = c.split(':')
    return { f: kit.readFace(name), k, shut: !!shut }
  })
  const h = {
    n,
    open: sets,
    last: faces.at(-1),
    drawn: false,
    seat: 1,
    round: 0,
    flowers: [],
    waits: 2,
    signs: [],
    under: [],
    ...more,
  }
  const found = kit.styles[style].worth(h)
  return found && { n: found.n, why: found.parts.map((p) => p[1]), fu: found.parts.fu, found, h }
}
const same = (style, text, n, more) => {
  const got = worth(style, text, more)
  assert.equal(got?.n, n, `${text}: ${got?.why.join(', ')}`)
  return got
}
// Where the last tile matters, it stands at the end.
test('Hong Kong counts faan by the usual table', () => {
  // All chows 1, nothing claimed 1.
  same(1103, 'b1 b2 b3 b4 b5 b6 d2 d3 d4 c5 c5 c7 c8 c9', 2)
  // One suit with honors 3, all pungs 3, red dragons 1, nothing claimed 1.
  same(1103, 'b1 b1 b1 b4 b4 b4 b9 b9 b9 E E R R R', 8)
  // The same, but the last tile made the pair, so four pungs were hidden: 3 + 8 + 1 + 1.
  same(1103, 'b1 b1 b1 b4 b4 b4 b9 b9 b9 R R R E E', 13)
  // One suit 7, nothing claimed 1.
  same(1103, 'b1 b2 b3 b5 b5 b5 b7 b8 b9 b4 b5 b6 b9 b9', 8)
  // Great dragons 8, nothing claimed 1.
  same(1103, 'b2 b3 b4 d5 d5 R R R G G G P P P', 9)
  same(1103, 'd1 d9 b1 b9 c1 c9 E S W N R G P P', 10)
  // All pungs 3, red dragons 1.
  same(1103, 'd2 d2 d2 c5 c5 + R:pung + b3:pung + c9:pung', 4)
})
test('riichi counts han and fu', () => {
  // Plain chows 1, simples 1. Thirty fu for a hidden hand, twenty when drawn.
  const text = 'b2 b3 b4 b6 b7 b8 d3 d4 d5 c5 c5 c6 c7 c8'
  assert.equal(same(1104, text, 2).fu, 30)
  assert.equal(same(1104, text, 3, { drawn: true }).fu, 20)
  assert.equal(same(1104, 'b2 b2 d3 d3 c4 c4 c7 c7 d8 d8 E E b9 b9', 2).fu, 25)
  // 20, hidden ones 8, claimed dragons 4, waited for the middle 2: 34, rounded up.
  assert.equal(same(1104, 'd1 d1 d1 b4 b5 b6 c2 c2 c7 c9 c8 + R:pung', 1).fu, 40)
  // Same chow in three suits. The wait for the pair rules out plain chows.
  same(1104, 'b2 b3 b4 d2 d3 d4 c2 c3 c4 c7 c8 c9 d5 d5', 2)
  // One suit 6, two times twin chows 3.
  same(1104, 'b1 b2 b3 b1 b2 b3 b7 b8 b9 b7 b8 b9 b5 b5', 9)
  // One to nine 2, plain chows 1.
  same(1104, 'b1 b2 b3 b4 b5 b6 b7 b8 b9 c5 c5 d2 d3 d4', 3)
  same(1104, 'E E E S S S W W W b2 b3 b4 N N', 13)
  // No pattern, so no win.
  same(1104, 'b1 b2 b3 d4 d5 d6 c2 c2 c9 c8 c7 + d9:pung', 0)
  const { styles } = kit
  assert.equal(styles[1104].price(1, 30), 240)
  assert.equal(styles[1104].price(3, 60), 1920)
  assert.equal(styles[1104].price(4, 40), 2000)
  assert.equal(styles[1104].price(6, 30), 3000)
})
test('the official rules count every pattern once', () => {
  // Stepped chows 6, all chows 2, nothing claimed 2.
  same(1105, 'b1 b2 b3 d2 d3 d4 c3 c4 c5 c5 c5 d7 d8 d9', 10)
  // Same chow in three suits 8, one chow twice 1, all chows 2, nothing claimed 2.
  same(1105, 'b2 b3 b4 d2 d3 d4 c2 c3 c4 c2 c3 c4 d9 d9', 13)
  // One suit 24, one to nine 16, all chows 2, nothing claimed 2.
  same(1105, 'b1 b2 b3 b4 b5 b6 b7 b8 b9 b2 b3 b4 b5 b5', 44)
  // Seven pairs 24, every family 6.
  same(1105, 'd1 d1 d3 d3 b5 b5 c6 c6 c9 c9 E E R R', 30)
  // Seven pairs 24, upside down 8, no honors 1.
  same(1105, 'd1 d1 d3 d3 b5 b5 b6 b6 b9 b9 d5 d5 d8 d8', 33)
  same(1105, 'd1 d4 d7 b2 b5 b8 c3 c6 E S W N R G', 12)
  same(1105, 'd1 d4 d7 b2 b5 b8 c3 E S W N R G P', 24)
  // Knitted one to nine 12, all chows is out, nothing claimed 2, no honors 1.
  same(1105, 'd1 d4 d7 b2 b5 b8 c3 c6 c9 d2 d3 d4 b6 b6', 15)
  // All pungs 6, one suit with honors 6, dragon 2, nines 1.
  same(1105, 'b2 b2 b5 b5 b5 + R:pung + b9:pung + b7:pung', 15)
  // Big three dragons 88, three hidden pungs 16, one suit with honors 6, nothing claimed 2.
  same(1105, 'R R R G G G P P P b2 b3 b4 b5 b5', 112)
  // Nothing at all is a pattern too.
  same(1105, 'b2 b3 b4 W W + d5:chow + c1:chow + d3:pung', 8)
  same(1105, 'b2 b3 b4 W W + d5:chow + c2:chow + c6:pung', 1)
})
test('Taiwan adds tai', () => {
  // All chows 2, nothing claimed 1.
  same(1106, 'b1 b2 b3 b4 b5 b6 d2 d3 d4 c5 c5 c2 c3 c4 c7 c8 c6', 3)
  // Nothing claimed 1, all pungs 4, five hidden pungs 8, red dragons 1, East is the round 1.
  same(1106, 'b2 b2 b2 d4 d4 d4 c9 c9 c9 E E E R R R d8 d8', 15)
  // All pungs 4, everything claimed 2.
  same(1106, 'd8 d8 + b2:pung + d4:pung + c9:pung + W:pung + N:pung', 6)
})
for (const [style, hands] of [
  [1103, 6],
  [1104, 6],
  [1105, 4],
  [1106, 6],
])
  test(`${{ 1103: 'Hong Kong', 1104: 'riichi', 1105: 'official', 1106: 'Taiwan' }[style]} games end, and no points appear from nowhere`, () => {
    const g = kit.use(style),
      start = g.score.reduce((a, b) => a + b, 0)
    let wins = 0,
      deals = 0
    for (let k = 0; k < 6000 && !g.end && deals < hands; k++) {
      if (g.auto) kit.fourPlayers('step')
      else if (g.phase === 'next') {
        deals++
        if (g.winner != null) wins++
        assert.equal(g.score.reduce((a, b) => a + b, 0) + g.sticks, start)
        kit.fourPlayers('play', -1)
      } else {
        // You follow every hint.
        const hint = kit.styleHint(),
          tiles = [
            ...g.h.flat(),
            ...g.open.flat().flatMap((m) => m.t),
            ...g.river.flat(),
            ...g.bloom.flat(),
            ...g.wall,
          ]
        const dead = g.spare
          ? g.spare.length + g.under.length + g.hiddenSigns.length + g.signs.length
          : 0
        assert.equal(tiles.length + dead, style === 1104 ? 136 : 144)
        assert.ok(hint?.from, 'a hint for every moment')
        kit.fourPlayers('play', Number(hint.from))
      }
    }
    assert.ok(g.end || deals === hands)
    assert.ok(deals > 0)
  })

// Tiles by face: the first free copies of each. J is a joker, F a flower.
const deal = (text) => {
  const used = {}
  return text.split(' ').map((name) => {
    const k = (used[name] = (used[name] ?? -1) + 1)
    return name === 'J' ? 144 + k : name === 'F' ? 136 + k : kit.readFace(name) * 4 + k
  })
}
test('every American hand has fourteen tiles and no tile is needed five times without a joker', () => {
  const all = kit.allHandsUS()
  assert.equal(new Set(all.map((h) => h.line)).size, kit.ownCard.length)
  for (const h of all) {
    assert.equal(
      h.groups.reduce((n, [, c]) => n + c, 0),
      14,
    )
    assert.equal(new Set(h.groups.map(([f]) => f)).size, h.groups.length)
    for (const [f, c] of h.groups) assert.ok(c <= (f === 34 ? 8 : 5))
  }
})
test('American jokers help threes and fours, never a pair', () => {
  const g = kit.us({ phase: 'play', round5: 6, river: [[], [], [], []], open: [[], [], [], []] })
  const away = (text) => {
    g.h[0] = deal(text)
    return kit.bestHandsUS(0).top.d
  }
  assert.equal(away('F F d6 d6 d6 d6 b6 b6 b6 b6 c6 c6 c6 c6'), -1)
  assert.equal(away('F F d6 d6 d6 J b6 b6 J J c6 c6 c6 c6'), -1)
  assert.equal(away('F J d6 d6 d6 d6 b6 b6 b6 b6 c6 c6 c6 c6'), 0)
  // A joker in an open set can be swapped for the real tile.
  g.h[0] = deal('d8 b1 b2')
  g.open[2] = [{ k: 'pung', f: 7, t: [29, 30, 144] }]
  assert.deepEqual(
    Array.from(kit.swapsUS(0), (s) => [s.p, s.joker]),
    [[2, 144]],
  )
})
test('an American game ends, no joker is passed and no points appear from nowhere', () => {
  const g = kit.us({})
  let deals = 0
  for (let k = 0; k < 6000 && !g.end; k++) {
    if (g.auto) kit.american('step')
    else {
      if (g.phase === 'next') {
        deals++
        assert.equal(
          g.score.reduce((a, b) => a + b, 0),
          0,
        )
      }
      const before = g.h[0].filter((t) => t > 143).length,
        hint = kit.americanHint()
      assert.ok(hint?.from, 'a hint for every moment')
      const passing = g.phase === 'pass'
      kit.american('play', Number(hint.from))
      if (passing) assert.equal(g.h[0].filter((t) => t > 143).length, before)
      const tiles = [...g.h, ...g.river, ...g.open.map((o) => o.flatMap((m) => m.t)), g.wall].flat()
      assert.equal(new Set(tiles).size, 152)
    }
  }
  assert.ok(g.end)
  assert.equal(deals, 4)
})
