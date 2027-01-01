import { transform } from 'esbuild'
import { access, mkdir, readFile, writeFile, rm, readdir } from 'node:fs/promises'
import { gzipSync } from 'node:zlib'
import { createHash } from 'node:crypto'
import { join, extname, dirname } from 'node:path'
const source = 'src',
  out = 'dist'
await rm(out, { recursive: true, force: true })
const files = (await readdir(source, { recursive: true, withFileTypes: true }))
  .filter((file) => file.isFile())
  .map((file) => join(file.parentPath, file.name).slice(source.length + 1))
// The first visit loads what index.html names. Everything else waits until it is needed.
// Its scripts and its styles are joined into one file each, in the order the page lists them.
// They stay in app/, where the scripts look for their neighbors.
let page = await readFile(join(source, 'index.html'), 'utf8')
const joined = new Set(),
  tags = {
    js: /<script src="([^"]+)"><\/script>\s*/g,
    css: /<link rel="stylesheet" href="([^"]+)" \/>\s*/g,
  }
for (const [ext, tag] of Object.entries(tags)) {
  const names = [...page.matchAll(tag)].map((m) => m[1])
  const text = await Promise.all(names.map((name) => readFile(join(source, name), 'utf8')))
  const place = page.search(tag)
  page = page.replace(tag, '')
  page =
    page.slice(0, place) +
    (ext === 'js'
      ? '<script src="app/first.js"></script>'
      : '<link rel="stylesheet" href="app/first.css" />') +
    page.slice(place)
  await mkdir(join(out, 'app'), { recursive: true })
  await writeFile(join(out, 'app/first.' + ext), text.join('\n'))
  names.forEach((name) => joined.add(name))
}
page = page.replace(/<!--.*?-->\s*/gs, '')
// The classics have a page of their own, which still needs some of the joined files one by one.
const links = (html, name) =>
  [...html.matchAll(/(?:src|href)="([^":#?]+)(?:\?v=\w+)?"/g)].map((m) => join(dirname(name), m[1]))
for (const name of files)
  if (extname(name) === '.html' && name !== 'index.html')
    for (const link of links(await readFile(join(source, name), 'utf8'), name)) joined.delete(link)
// Browsers keep files for a while. A version in every address makes an update arrive at once, and
// never mixes old files with new ones. Scripts pass it on to whatever they load (core.js).
const hash = createHash('sha256')
for (const name of [...files].sort()) hash.update(name).update(await readFile(join(source, name)))
const version = hash.digest('hex').slice(0, 10)
const stamp = (html) =>
  String(html).replace(/((?:src|href)="[^":#?]+\.(?:js|css))"/g, `$1?v=${version}"`)
const first = new Set(['index.html', 'icon.svg', 'app/first.js', 'app/first.css'])
let initial = 0,
  all = 0,
  sound = 0,
  images = 0
for (const name of [...files, 'app/first.js', 'app/first.css']) {
  if (joined.has(name)) continue
  const ext = extname(name).slice(1)
  let bytes =
    name === 'index.html'
      ? page
      : await readFile(join(name.startsWith('app/first.') ? out : source, name))
  if (ext === 'html') bytes = Buffer.from(stamp(bytes))
  // Classic scripts share global functions with button handlers. Preserve the top-level API.
  if (['js', 'css'].includes(ext)) {
    const result = await transform(bytes, {
      loader: ext,
      target: 'es2022',
      minify: true,
      charset: 'utf8',
      legalComments: 'none',
    })
    bytes = Buffer.from(result.code.replace(/url\((\w+\.webp)\)/g, `url($1?v=${version})`))
  }
  await mkdir(dirname(join(out, name)), { recursive: true })
  await writeFile(join(out, name), bytes)
  // Recordings wait until somebody turns the sound on, and have a budget of their own.
  if (ext === 'mp3') {
    sound += bytes.length
    continue
  }
  // So do pictures, which load with the first table that shows them.
  if (ext === 'webp') {
    images += bytes.length
    continue
  }
  const size = gzipSync(bytes).length
  all += size
  if (first.has(name)) initial += size
}
console.log('Gzip bytes (individual files)', { initial, all, sound, images })
await writeFile(join(out, 'version.txt'), version)
const budget = { initial: 25000, all: 310000, sound: 150000, images: 350000 },
  used = { initial, all, sound, images }
if (Object.keys(budget).some((k) => used[k] > budget[k]))
  throw new Error('Exceeded static asset budget')
for (const name of files)
  if (extname(name) === '.html')
    for (const link of links(await readFile(join(out, name), 'utf8'), name))
      await access(join(out, link)).catch(() => {
        throw new Error(name + ' needs ' + link + ', which the build left out')
      })
