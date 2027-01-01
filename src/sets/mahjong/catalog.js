// A mahjong set: 144 tiles. Four copies of 34 faces, plus four flowers and four seasons.
addSet('mahjong', {
  name: 'Mahjong',
  first: 1100,
  categories: ['Matching', 'Four players'],
  featured: [1100, 'A mountain of tiles. Take it apart two at a time.'],
  shared: ['app/pieces.css', 'style.css', 'tiles'],
  // The five styles share a table (four.js), and each has a file that says what hands are worth.
  scripts: (i) =>
    i < 1102
      ? ['pairs']
      : i === 1102
        ? ['mahjong']
        : [
            'mahjong',
            'worth',
            'four',
            {
              1103: 'hongkong',
              1104: 'riichi',
              1105: 'official',
              1106: 'taiwan',
              1107: 'american',
            }[i],
          ],
  engine: (i) => (i < 1102 ? pairs : i === 1102 ? mahjong : i === 1107 ? american : fourPlayers),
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
      about: 'A short, simple version to start with.',
    },
    {
      name: 'Hong Kong Mahjong',
      category: 1,
      players: '4 players',
      about: 'The classic. Build a hand worth three faan.',
    },
    {
      name: 'Riichi Mahjong',
      category: 1,
      players: '4 players',
      about: 'The Japanese game. Bet on a hidden hand.',
    },
    {
      name: 'Chinese Official',
      category: 1,
      players: '4 players',
      about: 'Eighty-one patterns. Collect eight points.',
    },
    {
      name: 'Taiwanese Mahjong',
      category: 1,
      players: '4 players',
      about: 'Sixteen tiles each, and every win counts.',
    },
    {
      name: 'American Mahjong',
      category: 1,
      players: '4 players',
      about: 'Jokers, passing and a card of hands.',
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
      1103:
        tile(-120, 22, red, -5) +
        tile(-42, 10, red) +
        tile(36, 10, red) +
        tile(118, 22, drawText('九', 44, '#b23a35', 15), 5) +
        tile(0, -78, green, -3, 0.8),
      1104:
        tile(-116, 8, dots(3)) +
        tile(-38, 8, dots(4)) +
        tile(40, 8, '<circle r="25" fill="none" stroke="#b23a35" stroke-width="5"/>' + dots(5)) +
        tile(132, 18, bars(1), 90) +
        '<rect x="-96" y="-104" width="192" height="26" rx="8" fill="#fff7df" stroke="#d3bd8c" stroke-width="2"/><circle cy="-91" r="7" fill="#b23a35"/>',
      1105:
        tile(-152, 24, dots(1), -8) +
        tile(-76, 2, bars(2), -4) +
        tile(0, -6, dots(3)) +
        tile(76, 2, bars(4), 4) +
        tile(152, 24, dots(5), 8),
      1106:
        arr(5)
          .map((k) => tile(-148 + k * 74, 44, [dots(2), bars(3), red, dots(6), green][k]))
          .join('') +
        arr(4)
          .map((k) => tile(-111 + k * 74, -44, [bars(2), east, dots(4), bars(3)][k]))
          .join(''),
      1107:
        tile(-120, 14, drawText('★', 50, '#d6473f', 17), -6) +
        tile(-40, 0, dots(4)) +
        tile(40, 0, dots(4)) +
        tile(120, 14, drawText('★', 50, '#d6473f', 17), 6),
    }[i]
    return picture(place3(279, 168, 0, body, large ? 0.9 : 1.02), large)
  },
})
