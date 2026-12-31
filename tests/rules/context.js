// Run the same global scripts the page uses, in a fresh context without a browser.
import assert from 'node:assert/strict'
import { webcrypto } from 'node:crypto'
import { readFileSync, readdirSync } from 'node:fs'
import { runInNewContext } from 'node:vm'
export function load(files, expression, scope = {}, before = '') {
  const source = ['app/util', ...files]
    .map((file) => readFileSync('src/' + file + '.js', 'utf8'))
    .join('\n')
  return runInNewContext(before + source + '\n;(' + expression + ')', {
    assert,
    crypto: webcrypto,
    ...scope,
  })
}
// Every set as the shelf sees it.
export const catalog = () =>
  load(
    [
      'app/sets',
      'app/covers',
      'sets/cards/art',
      ...readdirSync('src/sets').map((set) => `sets/${set}/catalog`),
    ],
    '{sets,catalog,rules}',
  )
// Stands in for the shelf when a set's own files are all a test needs.
export const anySets = 'const sets=new Proxy({},{get:(all,key)=>(all[key]??={})});'
