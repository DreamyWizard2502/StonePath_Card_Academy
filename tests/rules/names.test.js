import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { __debug } from 'prettier'

// Every script shares one global scope, and a visitor may open games from many sets in one visit.
// Two files that declare the same top-level name would break or overwrite each other.
const names = (p) =>
  p.type === 'Identifier'
    ? [p.name]
    : p.type === 'ObjectPattern'
      ? p.properties.flatMap((q) => names(q.value))
      : p.type === 'ArrayPattern'
        ? p.elements.flatMap((q) => (q ? names(q) : []))
        : []
test('no two scripts declare the same global name', async () => {
  const files = readdirSync('src', { recursive: true }).filter(
      // perfect.js runs in a worker, which shares nothing with the page.
      (f) => f.endsWith('.js') && !f.includes('classics') && !f.endsWith('perfect.js'),
    ),
    owner = {},
    clashes = []
  for (const file of files) {
    const { ast } = await __debug.parse(readFileSync('src/' + file, 'utf8'), { parser: 'acorn' })
    for (const n of ast.body) {
      const list =
        n.type === 'FunctionDeclaration'
          ? [n.id.name]
          : n.type === 'VariableDeclaration'
            ? n.declarations.flatMap((d) => names(d.id))
            : []
      for (const name of list) {
        if (owner[name]) clashes.push(`${name}: ${owner[name]} and ${file}`)
        owner[name] = file
      }
    }
  }
  assert.deepEqual(clashes, [])
})
