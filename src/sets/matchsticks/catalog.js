// A box of matches. Nothing gets lit.
addSet('matchsticks', {
  name: 'Matchsticks',
  first: 1000,
  categories: ['Puzzles', 'Taking'],
  featured: [1000, 'The sum is wrong. Move one match and make it right.'],
  shared: ['app/pieces.css', 'style.css', 'app/duel', 'matches'],
  scripts: () => [],
  engine: (i) => (i === 1000 ? fixSum : duel),
  games: [
    {
      name: 'Fix the Sum',
      category: 0,
      players: 'Solo',
      about: 'Move one match to repair it.',
    },
    {
      name: 'Last Match',
      category: 1,
      players: '2 players',
      about: 'Do not take the last one.',
    },
  ],
  art(i, large) {
    const stick = (x, y, turn, long = 104) =>
      `<g transform="translate(${x} ${y}) rotate(${turn})"><rect x="${-long / 2}" y="-5" width="${long}" height="10" rx="3" fill="#ecd09a" stroke="#b08a4c"/><rect x="${long / 2 - 16}" y="-7" width="19" height="14" rx="7" fill="#b5342e"/></g>`
    const body =
      i === 1000
        ? stick(-150, -56, 0, 62) +
          stick(-116, -26, 90, 54) +
          stick(-150, 4, 0, 62) +
          stick(-184, 34, 90, 54) +
          stick(-150, 64, 0, 62) +
          stick(-66, 4, 0, 50) +
          stick(-66, 4, 90, 50) +
          stick(6, -26, 90, 54) +
          stick(6, 34, 90, 54) +
          stick(72, -8, 0, 50) +
          stick(72, 16, 0, 50) +
          stick(150, -56, 0, 62) +
          stick(184, -26, 90, 54) +
          stick(150, 4, 0, 62) +
          stick(184, 34, 90, 54) +
          stick(150, 64, 0, 62)
        : arr(9)
            .map((n) => stick(n * 42 - 168, (n % 2) * 6, 86 + ((n * 7) % 9), 150))
            .join('')
    return picture(place3(279, 158, -4, body, large ? 0.98 : 1.1), large)
  },
})
