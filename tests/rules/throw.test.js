import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import vm from 'node:vm'

const context = vm.createContext({ window: {} })
vm.runInContext(
  'const last = (a) => a[a.length - 1];' + readFileSync('src/app/throw.js', 'utf8'),
  context,
)
const { aimed } = context.window.throwDice
// Opposite sides add up to seven, and these sides face up, right and down the page in a cube
// that has not been turned.
const sides = {
  1: [0, 0, 1],
  6: [0, 0, -1],
  3: [1, 0, 0],
  4: [-1, 0, 0],
  2: [0, -1, 0],
  5: [0, 1, 0],
}
const turn = (m, v) => m.map((row) => row[0] * v[0] + row[1] * v[1] + row[2] * v[2])

test('a thrown die moves like a solid cube and ends flat on the number that was drawn', () => {
  for (let i = 0; i < 120; i++) {
    const n = (i % 6) + 1,
      reach = [2.5, 5, 8][i % 3],
      { path, knocks } = aimed(n, [0.35, 1], reach),
      end = path.at(-1)
    for (const [side, v] of Object.entries(sides))
      assert.equal(Math.round(turn(end.m, v)[2]) + 0, +side === n ? 1 : +side === 7 - n ? -1 : 0)
    assert.ok(knocks.length > 1)
    assert.ok(path.length > 15 && path.length < 80, String(path.length))
    for (const [k, { at, m }] of path.entries()) {
      // Never through the table, never squashed or mirrored.
      const low = Math.min(...Object.values(sides).map((v) => turn(m, v)[2])) / 2
      assert.ok(at[2] + low > -0.12, `sank to ${at[2] + low}`)
      const det =
        m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) -
        m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) +
        m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0])
      assert.ok(Math.abs(det - 1) < 0.01, String(det))
      // No sudden jump, least of all when it comes to rest.
      if (!k) continue
      const before = path[k - 1]
      assert.ok(Math.hypot(...at.map((v, j) => v - before.at[j])) < 0.7)
    }
    const [x, y] = path.at(-2).at
    assert.ok(Math.hypot(x, y) < 0.05)
  }
})
