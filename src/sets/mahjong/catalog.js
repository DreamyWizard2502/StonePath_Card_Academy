// A mahjong set: 144 tiles. Four copies of 34 faces, plus four flowers and four seasons.
addSet('mahjong', {
  name: 'Mahjong',
  first: 1100,
  categories: ['Matching', 'Four players'],
  featured: [1100, 'A mountain of tiles. Take it apart two at a time.'],
  shared: ['app/pieces.css', 'style.css', 'tiles'],
  scripts: (i) => [i === 1102 ? 'mahjong' : 'pairs'],
  engine: (i) => (i === 1102 ? mahjong : pairs),
  games: [
    {
      name: 'Mahjong Solitaire',
      category: 0,
      players: 'Solo',
      about: 'Clear the mountain in pairs.',
    },
    {
      name: 'Four Rivers',
      category: 0,
      players: 'Solo',
      about: 'Join pairs with a bent line.',
    },
    {
      name: 'Mahjong',
      category: 1,
      players: '4 players',
      about: 'The real game. Draw, discard, complete.',
    },
  ],
  art(i, large) {
    const tile = (x, y, body, turn = 0, size = 1) =>
      place3(
        x,
        y,
        turn,
        '<rect x="-31" y="-38" width="74" height="94" rx="9" fill="#2f6b52"/><rect x="-37" y="-46" width="74" height="94" rx="9" fill="#fff7df" stroke="#d3bd8c" stroke-width="2"/>' +
          body,
        size,
      )
    const dots = (n) => drawPips(n, 0, 0, 19, 8, '#2b5f94'),
      bars = (n) =>
        arr(n)
          .map(
            (k) =>
              `<rect x="${(k - (n - 1) / 2) * 17 - 4}" y="-26" width="8" height="52" rx="4" fill="#2f7d4f"/>`,
          )
          .join(''),
      red = drawText('中', 52, '#b23a35', 18),
      green = drawText('發', 48, '#2f7d4f', 17),
      east = drawText('東', 48, '#23384a', 17)
    const body = {
      1100:
        tile(-120, 66, dots(5)) +
        tile(-42, 66, bars(3)) +
        tile(36, 66, east) +
        tile(114, 66, dots(2)) +
        tile(-81, -14, bars(2)) +
        tile(-3, -14, dots(4)) +
        tile(75, -14, green) +
        tile(-3, -92, red),
      1101:
        tile(-130, -58, red) +
        tile(-44, -58, dots(3)) +
        tile(124, -58, bars(3)) +
        tile(-130, 58, bars(2)) +
        tile(40, 58, east) +
        tile(124, 58, red) +
        '<path d="M-130 -58V-128H190V58H150" stroke="#ffcf62" stroke-width="6" fill="none" stroke-linejoin="round"/>',
      1102:
        tile(-152, 0, dots(2), -8) +
        tile(-76, -14, dots(3), -4) +
        tile(0, -18, dots(4)) +
        tile(76, -14, red, 4) +
        tile(152, 0, red, 8),
    }[i]
    return picture(place3(279, 168, 0, body, large ? 0.9 : 1.02), large)
  },
})
