// A handful of stones, beads, beans or coins, and somewhere to put them.
addSet('stones', {
  name: 'Stones',
  first: 500,
  categories: ['Sowing', 'Taking', 'Lines'],
  featured: [500, 'Pick up a pit, drop the stones one by one, and count your way to more.'],
  shared: ['app/pieces.css', 'style.css', 'app/duel', 'stones', 'sow'],
  scripts: (i) => (i === 500 ? ['rival'] : []),
  engine: () => duel,
  drag: true,
  games: [
    {
      name: 'Mancala',
      category: 0,
      players: '2 players',
      about: 'Sow stones and fill your store.',
    },
    {
      name: 'Oware',
      category: 0,
      players: '2 players',
      about: 'Mancala’s West African cousin.',
    },
    {
      name: 'Nim',
      category: 1,
      players: '2 players',
      about: 'Take the last stone to win.',
    },
    {
      name: 'Gomoku',
      category: 2,
      players: '2 players',
      about: 'Five in a row on a grid.',
    },
    {
      name: 'Nine Men’s Morris',
      category: 2,
      players: '2 players',
      about: 'Make mills, take stones.',
    },
  ],
  art(i, large) {
    const pit = (x, y, n, tone = 0) =>
        `<ellipse cx="${x}" cy="${y}" rx="37" ry="40" fill="#24110a" stroke="#c9a25c" stroke-width="2.500"/>` +
        arr(n)
          .map(
            (k) =>
              `<circle cx="${x + [0, -14, 14, -6, 9][k]}" cy="${y + [0, 13, 12, -17, -15][k]}" r="11" fill="${['#eeb04a', '#3fae8c', '#d6473f', '#f4ecdc', '#5a83d6'][(k + tone) % 5]}" stroke="#0005"/>`,
          )
          .join(''),
      wood = (w, h) =>
        `<rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="44" fill="#6b3b22" stroke="#3a1d0f" stroke-width="5"/><rect x="${9 - w / 2}" y="${9 - h / 2}" width="${w - 18}" height="${h - 18}" rx="36" fill="none" stroke="#c9a25c" stroke-width="2"/>`,
      stone = (x, y, dark) => place3(x, y, 0, drawMan(dark, 21)),
      grid =
        '<rect x="-150" y="-150" width="300" height="300" rx="8" fill="#d9ad6b"/><path d="' +
        arr(6)
          .map((n) => `M-125 ${n * 50 - 125}H125M${n * 50 - 125} -125V125`)
          .join('') +
        '" stroke="#6b4a24" stroke-width="2"/>'
    const body = {
      500:
        wood(430, 230) +
        arr(8)
          .map((n) => pit((n % 4) * 92 - 138, n < 4 ? -52 : 52, [3, 4, 2, 5, 4, 1, 4, 3][n], n))
          .join(''),
      501:
        wood(330, 230) +
        arr(6)
          .map((n) => pit((n % 3) * 98 - 98, n < 3 ? -52 : 52, [4, 2, 3, 3, 5, 4][n], n + 2))
          .join(''),
      502: [3, 4, 5]
        .map((n, r) =>
          arr(n)
            .map((k) => stone((k - (n - 1) / 2) * 58, r * 66 - 66, r === 1))
            .join(''),
        )
        .join(''),
      503:
        grid +
        [
          [-75, -75],
          [-25, -25],
          [25, 25],
          [75, 75],
        ]
          .map(([x, y]) => stone(x, y))
          .join('') +
        [
          [-25, 25],
          [25, -25],
          [75, -25],
        ]
          .map(([x, y]) => stone(x, y, 1))
          .join(''),
      504:
        '<rect x="-150" y="-150" width="300" height="300" rx="8" fill="#d9ad6b"/><path d="M-125 -125H125V125H-125ZM-83 -83H83V83H-83ZM-42 -42H42V42H-42ZM0 -125V-42M0 42V125M-125 0H-42M42 0H125" fill="none" stroke="#6b4a24" stroke-width="3"/>' +
        stone(-125, -125) +
        stone(0, -125) +
        stone(125, -125) +
        stone(83, 0, 1) +
        stone(0, 42, 1) +
        stone(-42, 0, 1),
    }[i]
    return picture(place3(279, 168, -5, body, large ? 0.84 : 0.92), large)
  },
})
