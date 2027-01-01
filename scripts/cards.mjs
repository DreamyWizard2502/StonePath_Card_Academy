// Draws the faces and the back of the deck into src/app/cards.webp.
//
// Only needed to change how the cards look: CHROMIUM_PATH=... node scripts/cards.mjs
// The corner at the top left is not in the picture. It is real text, so that it stays sharp on
// small cards and can be read aloud. Columns run from two to ace, rows are clubs, diamonds,
// hearts and spades, and the back is the fourteenth column. The paper itself comes from the page.
import { writeFile } from 'node:fs/promises'
import { chromium } from '@playwright/test'

const W = 250,
  H = 355,
  SIZE = 200, // pixels for the width of one card
  ranks = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A'],
  ink = '#17202b',
  red = '#b8242b',
  gold = '#e3ab35',
  blue = '#2c4b80',
  skin = '#fbe3cb',
  paper = '#fffdf6'
const shapes = [
  // club, diamond, heart, spade, each about 100 wide around the middle
  'M0-50C15-50 26-39 26-25 26-16 21-9 14-5 20-9 50-11 50 14 50 29 38 39 25 39 15 39 8 34 4 27 5 39 9 46 16 50H-16C-9 46-5 39-4 27-8 34-15 39-25 39-38 39-50 29-50 14-50-11-20-9-14-5-21-9-26-16-26-25-26-39-15-50 0-50Z',
  'M0-54C10-34 24-16 40 0 24 16 10 34 0 54-10 34-24 16-40 0-24-16-10-34 0-54Z',
  'M0 50C-9 29-48 9-48-20-48-38-36-48-23-48-11-48-3-40 0-29 3-40 11-48 23-48 36-48 48-38 48-20 48 9 9 29 0 50Z',
  'M0-52C9-31 47-12 47 15 47 30 36 39 24 39 15 39 8 34 4 27 5 39 9 46 16 50H-16C-9 46-5 39-4 27-8 34-15 39-24 39-36 39-47 30-47 15-47-12-9-31 0-52Z',
]
const tone = (s) => (s === 1 || s === 2 ? red : ink),
  at = (x, y, body, more = '') => `<g transform="translate(${x} ${y}) ${more}">${body}</g>`,
  pip = (s, x, y, size, more = '', fill = tone(s)) =>
    at(x, y, `<path d="${shapes[s]}" fill="${fill}"/>`, `${more} scale(${size / 100})`),
  path = (d, fill = 'none', width = 2.2, stroke = ink) =>
    `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}" stroke-linejoin="round" stroke-linecap="round"/>`,
  ring = (x, y, r, fill, width = 1.6) =>
    `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${ink}" stroke-width="${width}"/>`

// Where the pips of two to ten stand. Columns -1, 0 and 1, height from 0 at the top to 1.
const two = [0, 1],
  three = [0, 0.5, 1],
  four = [0, 1 / 3, 2 / 3, 1]
const sides = (rows) =>
    rows.flatMap((y) => [
      [-1, y],
      [1, y],
    ]),
  middle = (rows) => rows.map((y) => [0, y])
const spots = [
  middle(two),
  middle(three),
  sides(two),
  [...sides(two), [0, 0.5]],
  sides(three),
  [...sides(three), [0, 0.25]],
  [...sides(three), [0, 0.25], [0, 0.75]],
  [...sides(four), [0, 0.5]],
  [...sides(four), [0, 1 / 6], [0, 5 / 6]],
]
const corner = (r, s) =>
  at(
    W - 27,
    H - 17,
    `<g transform="rotate(180)"><text x="0" y="52" text-anchor="middle" font-family="Liberation Serif, Times New Roman" font-weight="700" font-size="60" letter-spacing="${ranks[r] === '10' ? -9 : 0}" ${ranks[r] === '10' ? 'dx="-4"' : ''} fill="${tone(s)}">${ranks[r]}</text>${pip(s, 0, 72, 35)}</g>`,
  )

// The upper half of a court card around x = 0. The waist is at y = 0 and the crown near -136.
function court(r, s) {
  const warm = s === 1 || s === 2,
    [coat, trim] = [
      [blue, red],
      [red, blue],
      [red, ink],
      [ink, red],
    ][s],
    hair = [
      ['#6b3f1d', '#d9962c', '#d9962c', '#30251f'],
      ['#6b3f1d', '#c9762a', '#e0a631', '#30251f'],
      ['#d8d2c4', '#a5592a', '#d8d2c4', '#57473b'],
    ][r - 9][s],
    parts = []
  const king = r === 11,
    queen = r === 10
  // Shoulders and coat.
  parts.push(
    path('M-82 30V-24C-70-48-44-54-24-58H24C44-54 70-48 82-24V30Z', coat),
    path('M-82-4C-60-24-46-34-38-54M82-4C60-24 46-34 38-54', 'none', 1.6, gold),
    path('M-82 10C-56-12-38-26-31-55M82 10C56-12 38-26 31-55', 'none', 5, gold),
  )
  for (const [x, y] of [
    [-66, -18],
    [-52, 8],
    [66, -18],
    [52, 8],
    [-70, 20],
    [70, 20],
  ])
    parts.push(pip(s, x, y, 15, '', warm && coat === red ? '#ffe7b0' : gold))
  // The front of the coat.
  if (king)
    parts.push(
      path('M-20-58H20L30 30H-30Z', paper),
      ...[-44, -26, -8, 10].flatMap((y, i) =>
        [-12, 0, 12].map((x) => path(`M${x + (i % 2 ? 4 : -2)} ${y}v7`, 'none', 2.4)),
      ),
      path('M-34-58C-22-44-12-40 0-40S22-44 34-58L28-66H-28Z', gold),
    )
  else if (queen)
    parts.push(
      path('M-24-58C-18-34-8-26 0-26S18-34 24-58Z', skin),
      path('M-24-58C-26-20-20 10-18 30H18C20 10 26-20 24-58 18-32 8-22 0-22S-18-32-24-58Z', trim),
      path('M-17-48C-9-37 9-37 17-48', 'none', 2.6, gold),
      ring(0, -36, 4.5, warm ? blue : red),
      ...[-10, 6, 22].map((y) => path(`M-16 ${y}L0 ${y + 9} 16 ${y}`, 'none', 2.6, gold)),
    )
  else
    parts.push(
      path('M-26-58L0-12 26-58 34 30H-34Z', trim),
      path('M-18-58L0-30 18-58Z', paper),
      ...[-4, 12].map((y) => path(`M-20 ${y}H20`, 'none', 4, gold)),
      path('M-30-62L-8-52 0-60 8-52 30-62 20-44 0-50-20-44Z', gold),
    )
  // Hair behind the head.
  if (queen)
    parts.push(
      path(
        'M-20-112C-42-104-36-76-42-58-44-48-34-42-26-50-20-60-20-80-18-96ZM20-112C42-104 36-76 42-58 44-48 34-42 26-50 20-60 20-80 18-96Z',
        hair,
      ),
      path('M-27-98C-33-82-30-66-36-54M27-98C33-82 30-66 36-54', 'none', 1.4),
    )
  else
    parts.push(
      path(
        'M-18-108C-36-104-32-90-36-80-40-70-34-62-26-66-18-70-20-84-16-96ZM18-108C36-104 32-90 36-80 40-70 34-62 26-66 18-70 20-84 16-96Z',
        hair,
      ),
      path('M-25-98C-30-88-27-78-32-71M25-98C30-88 27-78 32-71', 'none', 1.4),
    )
  // Head.
  parts.push(path('M-19-110V-88C-19-70-9-60 0-60S19-70 19-88V-110Z', skin))
  if (king)
    parts.push(
      path('M-19-88C-22-62-10-42 0-40 10-42 22-62 19-88 15-78 9-77 0-77S-15-78-19-88Z', hair),
      path('M-8-50L-5-66M0-47V-64M8-50L5-66', 'none', 1.3),
      path('M0-79C-6-84-13-80-15-75-8-73-3-74 0-77 3-74 8-73 15-75 13-80 6-84 0-79Z', hair, 1.6),
    )
  parts.push(
    path('M-13-97C-10-100-6-100-4-97M13-97C10-100 6-100 4-97', 'none', 2),
    path(
      'M-13-92C-10-95-6-95-4-92-7-90-10-90-13-92ZM13-92C10-95 6-95 4-92 7-90 10-90 13-92Z',
      '#fff',
      1.2,
    ),
    `<circle cx="-8" cy="-92" r="1.9" fill="${ink}"/><circle cx="9" cy="-92" r="1.9" fill="${ink}"/>`,
    path('M1-92C3-87 5-83 2-82H-2', 'none', 1.4),
  )
  if (!king) parts.push(path('M-6-72C-3-75-1-74 0-73 1-74 3-75 6-72 3-69-3-69-6-72Z', red, 1))
  if (queen)
    parts.push(
      `<circle cx="-12" cy="-80" r="3.4" fill="${red}" opacity=".28"/><circle cx="12" cy="-80" r="3.4" fill="${red}" opacity=".28"/>`,
    )
  // Crown or cap.
  if (king)
    parts.push(
      path('M-25-108L-31-134-16-122 0-140 16-122 31-134 25-108Z', gold),
      path('M-18-112L-16-120 0-132 16-120 18-112Z', trim, 1.4),
      path('M-26-104C-10-110 10-110 26-104V-112C10-118-10-118-26-112Z', gold),
      ...[-15, 0, 15].map((x) => ring(x, -109.5 - (x ? 0 : 1), 2.7, x ? red : blue, 1)),
      ring(-31, -135, 3.4, red),
      ring(31, -135, 3.4, red),
      ring(0, -141, 3.8, red),
    )
  else if (queen)
    parts.push(
      path('M-21-106C-24-116-16-122 0-122S24-116 21-106C10-112-10-112-21-106Z', hair),
      path(
        'M-21-112L-25-130-12-121-7-134 0-122 7-134 12-121 25-130 21-112C8-118-8-118-21-112Z',
        gold,
      ),
      ...[-25, -7, 7, 25].map((x) => ring(x, Math.abs(x) > 9 ? -131 : -135, 3, paper, 1.3)),
      ring(0, -117, 2.6, red, 1),
    )
  else
    parts.push(
      path('M-20-104C-20-112-10-114 0-114S20-112 20-104C10-109-10-109-20-104Z', hair, 1.6),
      path('M-27-110C-34-128-10-134 6-132 26-130 32-120 27-110 10-117-10-117-27-110Z', trim),
      path('M-27-110C-10-117 10-117 27-110L26-105C10-112-10-112-26-105Z', gold),
      path('M14-118C26-122 40-134 38-142 26-142 14-132 10-120Z', warm ? gold : paper),
      path('M12-119C20-126 28-134 36-141', 'none', 1.2),
    )
  // What they carry, and the hand around it.
  const fist = at(
    0,
    0,
    path('M-9-6C-9-11-3-12 1-10 7-12 11-8 10-3 12 2 8 7 2 7-5 8-10 3-9-6Z', skin) +
      path('M-3-9V-3M3-10V-3', 'none', 1.3),
  )
  if (king)
    parts.push(
      path('M-60 8V-116L-55-130-50-116V8Z', '#dfe5ea'),
      path('M-55-122V-30', 'none', 1.2),
      path('M-71-22H-39V-29H-71Z', gold),
      at(-55, -12, fist),
      path('M-64 8H-46V18H-64Z', gold),
    )
  else if (queen)
    parts.push(
      path('M-56 6C-54-30-60-60-57-84', 'none', 3.2, '#2f6b4c'),
      path(
        'M-57-44C-70-48-74-58-72-64-62-62-57-54-57-44ZM-57-56C-46-58-42-66-44-74-53-70-58-64-57-56Z',
        '#3c8560',
        1.5,
      ),
      ...[0, 72, 144, 216, 288].map((a) =>
        at(
          -57,
          -94,
          `<ellipse cy="-8.5" rx="6.6" ry="8.5" fill="${warm ? red : paper}" stroke="${ink}" stroke-width="1.5"/>`,
          `rotate(${a})`,
        ),
      ),
      ring(-57, -94, 4.6, gold),
      at(-56, -12, fist),
    )
  else
    parts.push(
      path('M-57 24V-108', 'none', 6.4),
      path('M-57 24V-108', 'none', 3, '#a8703b'),
      path(
        'M-57-104C-44-104-38-96-38-84-46-88-52-88-57-86ZM-57-104C-66-102-72-98-74-92-68-90-62-88-57-88Z',
        '#dfe5ea',
      ),
      path('M-61-106L-57-128-53-106Z', '#dfe5ea'),
      at(-57, -14, fist),
    )
  return parts.join('')
}
function face(r, s) {
  const out = [corner(r, s)]
  if (r === 12)
    out.push(
      s === 3
        ? pip(s, 125, 172, 150) +
            at(
              125,
              181,
              path(
                'M0-34C6-20 30-8 30 9 30 19 23 25 15 25 9 25 5 22 2 17H-2C-5 22-9 25-15 25-23 25-30 19-30 9-30-8-6-20 0-34Z',
                'none',
                2.4,
                '#e9c678',
              ),
            )
        : pip(s, 125, 177, 96),
    )
  else if (r < 9)
    for (const [x, y] of spots[r])
      out.push(pip(s, 127 + x * 38, 57 + y * 241, 45, y > 0.5 ? 'rotate(180)' : ''))
  else {
    const half = `<g clip-path="url(#half)">${at(0, 0, court(r, s), s % 2 ? 'scale(-1 1)' : '')}</g>`
    out.push(
      at(
        127,
        177.5,
        `<rect x="-71" y="-148" width="142" height="296" rx="3" fill="#fff8e6"/>${half}<g transform="rotate(180)">${half}</g>` +
          `<path d="M-71 12L71-12" stroke="${ink}" stroke-width="10"/><path d="M-71 12L71-12" stroke="${gold}" stroke-width="6"/>` +
          [-54, -36, -18, 0, 18, 36, 54]
            .map((x) => `<circle cx="${x}" cy="${-x * 0.169}" r="1.9" fill="${red}"/>`)
            .join('') +
          `<rect x="-71" y="-148" width="142" height="296" rx="3" fill="none" stroke="${blue}" stroke-width="2.6"/>` +
          pip(s, s % 2 ? -49 : 49, -124, 32) +
          pip(s, s % 2 ? 49 : -49, 124, 32, 'rotate(180)'),
      ),
    )
  }
  return out.join('')
}
function back() {
  const petals = (n, r, w, l, fill, line) =>
    Array.from(
      { length: n },
      (_, i) =>
        `<ellipse cy="${-r}" rx="${w}" ry="${l}" fill="${fill}" stroke="${line}" stroke-width="1.6" transform="rotate(${(i * 360) / n})"/>`,
    ).join('')
  const medal = (x, y, k) =>
    at(
      x,
      y,
      `<circle r="50" fill="#1d3a66"/><circle r="50" fill="none" stroke="#f6ecd2" stroke-width="3"/><circle r="44" fill="none" stroke="#e3ab35" stroke-width="1.6"/>${petals(12, 27, 6.5, 14, 'none', '#f6ecd2')}${petals(6, 14, 5, 12, '#e3ab35', '#1d3a66')}<circle r="6" fill="#f6ecd2"/>`,
      `scale(${k})`,
    )
  return `<rect x="15" y="15" width="220" height="325" rx="9" fill="#1d3a66"/><rect x="15" y="15" width="220" height="325" rx="9" fill="url(#lace)"/>
  <rect x="21" y="21" width="208" height="313" rx="6" fill="none" stroke="#f6ecd2" stroke-width="2.4"/><rect x="28" y="28" width="194" height="299" rx="4" fill="none" stroke="#e3ab35" stroke-width="1.5"/>
  ${[
    [28, 28],
    [222, 28],
    [28, 327],
    [222, 327],
  ]
    .map(([x, y]) =>
      at(
        x,
        y,
        `<path d="M0 0H34A34 34 0 0 1 0 34Z" fill="#1d3a66" stroke="#f6ecd2" stroke-width="2"/><circle cx="12" cy="12" r="4.5" fill="#e3ab35"/>`,
        `scale(${x > 100 ? -1 : 1} ${y > 100 ? -1 : 1})`,
      ),
    )
    .join('')}
  ${medal(125, 177.5, 1.18)}${medal(125, 84, 0.52)}${medal(125, 271, 0.52)}`
}
const cells = []
for (let s = 0; s < 4; s++)
  for (let r = 0; r < 13; r++)
    cells.push(
      `<svg x="${r * W}" y="${s * H}" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${face(r, s)}</svg>`,
    )
cells.push(
  `<svg x="${13 * W}" y="0" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${back()}</svg>`,
)
const wide = 14 * SIZE,
  high = 4 * Math.round((SIZE * H) / W)
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${wide}" height="${high}" viewBox="0 0 ${14 * W} ${4 * H}" preserveAspectRatio="none"><defs><clipPath id="half"><path d="M-71-148H71V-12L-71 12Z"/></clipPath><pattern id="lace" width="20" height="20" patternUnits="userSpaceOnUse" patternTransform="translate(5 7.5)"><path d="M10 0L20 10 10 20 0 10Z" fill="none" stroke="#a9bbd6" stroke-width="1.5"/><path d="M10 6L14 10 10 14 6 10Z" fill="#a9bbd6"/><circle r="2" fill="#e3ab35"/><circle cx="20" r="2" fill="#e3ab35"/><circle cy="20" r="2" fill="#e3ab35"/><circle cx="20" cy="20" r="2" fill="#e3ab35"/></pattern></defs>${cells.join('')}</svg>`
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH })
const page = await browser.newPage()
const data = await page.evaluate(
  async ([svg, wide, high]) => {
    const image = new Image()
    image.src = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }))
    await image.decode()
    const canvas = Object.assign(document.createElement('canvas'), { width: wide, height: high })
    canvas.getContext('2d').drawImage(image, 0, 0, wide, high)
    return canvas.toDataURL('image/webp', 0.62)
  },
  [svg, wide, high],
)
await browser.close()
await writeFile('src/app/cards.webp', Buffer.from(data.split(',')[1], 'base64'))
