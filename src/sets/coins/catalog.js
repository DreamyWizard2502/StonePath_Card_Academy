// Loose change: a coin to flip, or a few to slide around.
addSet('coins', {
  name: 'Coins',
  first: 900,
  categories: ['Flipping', 'Sliding'],
  featured: [900, 'Pick three flips in a row. Sounds fair. It is not.'],
  shared: ['app/pieces.css', 'style.css', 'app/duel', 'coins'],
  scripts: () => [],
  engine: () => coins,
  drag: true,
  games: [
    {
      name: 'Penney’s Game',
      category: 0,
      players: '2 players',
      about: 'Whose three flips show up first?',
    },
    {
      name: 'Matching Pennies',
      category: 0,
      players: '2 players',
      about: 'Can you stay unpredictable?',
    },
    {
      name: 'Swap the Coins',
      category: 1,
      players: 'Solo',
      about: 'Trade sides, one slide at a time.',
    },
  ],
  art(i, large) {
    const coin = (x, y, r, text, silver) =>
      `<g transform="translate(${x} ${y})"><circle cx="4" cy="7" r="${r}" fill="#0a1018" opacity=".3"/><circle r="${r}" fill="${silver ? '#c9ced2' : '#c98446'}" stroke="${silver ? '#7f878c' : '#7d4a1f'}" stroke-width="4"/><circle r="${r * 0.8}" fill="none" stroke="${silver ? '#eef1f2' : '#e8b17a'}" stroke-width="2.5"/>${drawText(text, r, silver ? '#59636a' : '#6b3c15', r * 0.34)}</g>`
    const body = {
      900: coin(-128, 10, 58, 'H') + coin(0, -14, 58, 'H') + coin(128, 10, 58, 'T'),
      901: coin(-76, 0, 74, 'H') + coin(84, 8, 74, 'T', 1),
      902: arr(7)
        .map((n) =>
          n === 3
            ? '<circle r="26" fill="none" stroke="#f1dba8" stroke-width="3" stroke-dasharray="6 7"/>'
            : coin((n - 3) * 66, 0, 29, '', n > 3),
        )
        .join(''),
    }[i]
    return picture(place3(279, 162, -4, body, large ? 0.94 : 1.04), large)
  },
})
