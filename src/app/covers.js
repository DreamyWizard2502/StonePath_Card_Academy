// Cover drawings for the sets without cards. Each picture is a few shapes on a 550 by 320 canvas.
const picture = (body, large) =>
  `<svg class="${large ? 'heroArt' : ''}" aria-hidden="true" viewBox="0 0 550 320" style="overflow:hidden">${
    large
      ? '<g stroke="#f1d395" fill="none" opacity=".34"><circle cx="279" cy="170" r="150"/><circle cx="279" cy="170" r="160" stroke-dasharray="1 6" stroke-width="6"/></g>'
      : ''
  }${body}</svg>`
const place3 = (x, y, turn, body, size = 1) =>
  `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${size})">${body}</g>`
// Pip positions on a face from -1 to 1.
const pipSpots = [
  [],
  [[0, 0]],
  [
    [-1, -1],
    [1, 1],
  ],
  [
    [-1, -1],
    [0, 0],
    [1, 1],
  ],
  [
    [-1, -1],
    [1, -1],
    [-1, 1],
    [1, 1],
  ],
  [
    [-1, -1],
    [1, -1],
    [0, 0],
    [-1, 1],
    [1, 1],
  ],
  [
    [-1, -1],
    [1, -1],
    [-1, 0],
    [1, 0],
    [-1, 1],
    [1, 1],
  ],
]
const drawPips = (n, x, y, gap, r, fill) =>
  pipSpots[n]
    .map(([a, b]) => `<circle cx="${x + a * gap}" cy="${y + b * gap}" r="${r}" fill="${fill}"/>`)
    .join('')
const drawDie = (n, dark) =>
  `<rect x="-48" y="-43" width="100" height="100" rx="20" fill="#0a1018" opacity=".3"/><rect x="-50" y="-50" width="100" height="100" rx="20" fill="${dark ? '#8d302f' : '#fff7df'}" stroke="${dark ? '#4a1518' : '#dcc697'}" stroke-width="2"/>` +
  drawPips(n, 0, 0, 27, 9, dark ? '#ffe6c4' : '#122b35')
const drawBone = (a, b) =>
  `<rect x="-41" y="-89" width="92" height="188" rx="14" fill="#0a1018" opacity=".3"/><rect x="-46" y="-96" width="92" height="188" rx="14" fill="#fff7df" stroke="#dcc697" stroke-width="2"/><path d="M-34 -2H34" stroke="#b79b63" stroke-width="3"/>` +
  drawPips(a, 0, -49, 25, 8, '#122b35') +
  drawPips(b, 0, 45, 25, 8, '#122b35')
const drawMan = (dark, r = 44) =>
  `<ellipse cx="4" cy="8" rx="${r}" ry="${r}" fill="#0a1018" opacity=".3"/><circle r="${r}" fill="${dark ? '#8d302f' : '#fbefd5'}" stroke="${dark ? '#4a1518' : '#c9b17d'}" stroke-width="3"/><circle r="${r * 0.6}" fill="none" stroke="${dark ? '#c9716a' : '#cdb684'}" stroke-width="4"/>`
const drawText = (text, size, fill, y = 0) =>
  `<text text-anchor="middle" y="${y}" font-size="${size}" fill="${fill}" font-family="Georgia,serif">${text}</text>`
