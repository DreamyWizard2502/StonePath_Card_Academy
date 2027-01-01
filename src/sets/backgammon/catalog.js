// The backgammon set: one board, thirty checkers, two dice, many starting positions.
addSet('backgammon', {
  name: 'Backgammon set',
  first: 300,
  categories: ['Race', 'Pinning', 'Blocking'],
  featured: [300, 'A race with ambushes. Five thousand years old and still fresh.'],
  shared: ['app/pieces.css', 'app/throw', 'style.css', 'table'],
  scripts: () => ['backgammon'],
  engine: () => backgammon,
  drag: true,
  games: [
    {
      name: 'Backgammon',
      category: 0,
      players: '2 players',
      about: 'Race home and hit what is left alone.',
    },
    {
      name: 'Hypergammon',
      category: 0,
      players: '2 players',
      about: 'Three checkers each. Fast and wild.',
    },
    {
      name: 'Nackgammon',
      category: 0,
      players: '2 players',
      about: 'Backgammon with more men behind.',
    },
    {
      name: 'Plakoto',
      category: 1,
      players: '2 players',
      about: 'Do not hit. Pin.',
    },
    { name: 'Fevga', category: 2, players: '2 players', about: 'No hitting. Build walls.' },
    { name: 'Narde', category: 2, players: '2 players', about: 'One off the pile each turn.' },
    {
      name: 'Acey-Deucey',
      category: 0,
      players: '2 players',
      about: 'The navy game. Roll 1 and 2.',
    },
    { name: 'Gul Bara', category: 2, players: '2 players', about: 'One double brings them all.' },
  ],
  art(i, large) {
    const points = arr(8)
        .map(
          (n) =>
            `<path d="M${n * 56 - 224} 150h56l-28 -128Z" fill="${n % 2 ? '#a5463c' : '#ecd5a4'}"/><path d="M${n * 56 - 224} -150h56l-28 128Z" fill="${n % 2 ? '#ecd5a4' : '#a5463c'}"/>`,
        )
        .join(''),
      man = (x, y, dark) => place3(x * 56 - 196, y, 0, drawMan(dark, 25)),
      die3 = (n, x, y, turn) => place3(x, y, turn, drawDie(n), 0.62)
    const row = (from, to, dark, side = 1) =>
        arr(to - from)
          .map((n) => man(from + n, side * 122, dark))
          .join(''),
      pile = (x, side, dark) => [122, 92, 62].map((y) => man(x, y * side, dark)).join('')
    const extra = {
      300:
        man(1, 122) +
        man(1, 74) +
        man(1, 26) +
        man(4, 122, 1) +
        man(4, 74, 1) +
        man(6, -122) +
        man(6, -74) +
        man(2, -122, 1) +
        die3(6, 10, -8, 14) +
        die3(5, 88, 6, -10),
      301:
        man(1, 122) +
        man(3, -122, 1) +
        man(5, 122) +
        man(6, -122, 1) +
        die3(3, -20, -4, -16) +
        die3(3, 52, 8, 12),
      302:
        man(6, -122) +
        man(6, -74) +
        man(5, -122) +
        man(5, -74) +
        man(1, 122) +
        man(1, 74) +
        man(3, 122, 1) +
        man(3, 74, 1) +
        die3(4, -30, 0, 12) +
        die3(2, 44, -6, -14),
      303:
        man(2, 122, 1) +
        man(2, 84) +
        man(5, -122) +
        man(5, -84, 1) +
        man(7, 122) +
        man(7, 74) +
        die3(5, -10, 2, -12) +
        die3(1, 66, -6, 16),
      304: row(1, 5) + row(0, 3, 1, -1) + die3(4, -20, 2, -12) + die3(1, 56, -6, 14),
      305: pile(7, -1) + pile(0, 1, 1) + die3(6, -30, 0, 10) + die3(6, 44, -6, -12),
      306: man(5, -122) + man(4, -122) + man(2, 122, 1) + die3(1, -40, 0, -14) + die3(2, 40, 0, 12),
      307:
        row(4, 8) +
        pile(0, 1, 1) +
        die3(3, -96, 0, -8) +
        die3(4, -28, 4, 10) +
        die3(5, 40, -4, -12) +
        die3(6, 108, 2, 8),
    }[i]
    return picture(
      place3(
        279,
        164,
        -4,
        '<rect x="-236" y="-160" width="472" height="320" rx="12" fill="#3f2417"/><rect x="-224" y="-150" width="448" height="300" fill="#6b4029"/>' +
          points +
          extra,
        large ? 0.86 : 1,
      ),
      large,
    )
  },
})
