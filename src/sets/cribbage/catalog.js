// A cribbage board is a scorekeeper for one great card game. The cards come from sets/cards/deck.js.
addSet('cribbage', {
  name: 'Cribbage board',
  first: 700,
  categories: ['Cards and pegs'],
  featured: [700, 'Fifteens, pairs and runs, pegged around a wooden board.'],
  shared: ['app/pieces.css', 'style.css', 'cribbage'],
  scripts: () => [],
  engine: () => cribbage,
  drag: true,
  games: [
    {
      name: 'Cribbage',
      category: 0,
      players: '2 players',
      about: 'Count fifteens and race the pegs.',
    },
    {
      name: 'Five-Card Cribbage',
      category: 0,
      players: '2 players',
      about: 'The old, quick original.',
    },
    {
      name: 'Three-Player Cribbage',
      category: 0,
      players: '3 players',
      about: 'Everyone for themselves.',
    },
    {
      name: 'Partner Cribbage',
      category: 0,
      players: '4 players',
      about: 'You and North share a peg.',
    },
    { name: 'Cribbage Solitaire', category: 0, players: 'Solo', about: 'Five deals to reach 61.' },
    { name: 'Muggins', category: 0, players: '2 players', about: 'Miss points and lose them.' },
  ],
  art(i, large) {
    const holes = arr(20)
      .map((n) =>
        [0, 1]
          .map(
            (r) =>
              `<circle cx="${n * 21 - 200 + Math.floor(n / 5) * 5}" cy="${r * 34 + 52}" r="5" fill="#3a2010"/>`,
          )
          .join(''),
      )
      .join('')
    const playing = (x, y, turn, text, red) =>
      place3(
        x,
        y,
        turn,
        `<rect x="-46" y="-64" width="92" height="128" rx="9" fill="#fff7df" stroke="#dcc697" stroke-width="2"/>` +
          drawText(text, 46, red ? '#b63438' : '#122b35', 17),
      )
    return picture(
      place3(
        279,
        160,
        -5,
        '5♥J♣5♠7♦8♣9♥4♠5♦6♣3♦6♥6♠A♥7♣7♦2♣K♦3♥'
          .match(/.{6}/g)
          [i - 700].match(/../g)
          .map((text, n) =>
            playing(n * 92 - 86, n === 1 ? -76 : -61, n * 13 - 12, text, /[♥♦]/.test(text)),
          )
          .join('') +
          '<rect x="-222" y="28" width="450" height="84" rx="18" fill="#9c6236" stroke="#64391b" stroke-width="5"/>' +
          holes +
          '<circle cx="-68" cy="52" r="9" fill="#f2d48c"/><circle cx="26" cy="86" r="9" fill="#b23d38"/>',
        large ? 0.86 : 0.96,
      ),
      large,
    )
  },
})
