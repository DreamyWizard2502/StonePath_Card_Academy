import { transform } from 'esbuild'
import { mkdir, readFile, writeFile, rm, readdir } from 'node:fs/promises'
import { gzipSync } from 'node:zlib'
import { join, extname } from 'node:path'
const source = 'src',
  out = 'dist'
await rm(out, { recursive: true, force: true })
// Loaded when a game, lesson or lab opens. Everything else counts toward the first visit.
const lazy = ['solo', 'social', 'tricks', 'labs', 'audio', 'learn', 'motion', 'hints'].map(
  (name) => name + '.js',
)
let initial = 0,
  all = 0
for (const folder of ['', 'classics']) {
  await mkdir(join(out, folder), { recursive: true })
  for (const file of await readdir(join(source, folder), { withFileTypes: true })) {
    if (!file.isFile()) continue
    const name = join(folder, file.name),
      ext = extname(name).slice(1)
    let bytes = await readFile(join(source, name))
    // Classic scripts share global functions with button handlers. Preserve the top-level API.
    if (['js', 'css'].includes(ext)) {
      const result = await transform(bytes, {
        loader: ext,
        target: 'es2022',
        minify: true,
        charset: 'utf8',
        legalComments: 'none',
      })
      bytes = Buffer.from(result.code)
    }
    await writeFile(join(out, name), bytes)
    const size = gzipSync(bytes).length
    all += size
    if (!folder && !lazy.includes(name)) initial += size
  }
}
console.log('Gzip bytes (individual files)', { initial, all })
if (initial > 21000 || all > 84000) throw new Error('Exceeded static asset budget')
