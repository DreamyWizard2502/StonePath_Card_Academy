// Publish the same static build from either branch-based Pages source.
import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises'
await mkdir('docs', { recursive: true })
await rm('docs/app', { recursive: true, force: true })
await cp('dist', 'docs/app', { recursive: true })
const html = await readFile('dist/index.html', 'utf8')
for (const [root, base] of [
  ['.', './docs/app/'],
  ['docs', './app/'],
]) {
  await writeFile(
    root + '/index.html',
    html.replace('<html lang="en">', '<html lang="en">\n  <base href="' + base + '" />'),
  )
  await writeFile(root + '/.nojekyll', '')
}
