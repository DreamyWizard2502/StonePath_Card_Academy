// Five or six ordinary dice, and something to write the score on.
addSet('dice', {
  name: 'Dice',
  first: 200,
  categories: ['Push your luck', 'Combinations', 'Bluffing', 'Pure luck'],
  featured: [200, 'Keep rolling or keep your points? One die, one hard question.'],
  shared: ['app/pieces.css', 'style.css', 'die'],
  scripts: () => ['app/real', 'luck', 'combos', 'rounds', 'dice'],
  engine: () => dice,
  felt: 'tray',
  games: [
    {
      name: 'Pig',
      category: 0,
      players: '2 players',
      about: 'Roll on, or bank what you have.',
    },
    {
      name: 'Farkle',
      category: 0,
      players: '2 players',
      about: 'Set dice aside and dare to roll again.',
    },
    {
      name: 'Yacht',
      category: 1,
      players: '2 players',
      about: 'Twelve boxes, three rolls each.',
    },
    {
      name: 'Shut the Box',
      category: 1,
      players: '2 players',
      about: 'Flip numbers down until you are stuck.',
    },
    {
      name: 'Ship, Captain, Crew',
      category: 1,
      players: '2 players',
      about: 'Find a 6, a 5 and a 4, in that order.',
    },
    {
      name: 'Chicago',
      category: 1,
      players: '2 players',
      about: 'Eleven rounds, one target each.',
    },
    {
      name: 'Liar’s Dice',
      category: 2,
      players: '3 players',
      about: 'Bid high, bluff, and call the liars.',
    },
    { name: 'Poker Dice', category: 1, players: '2 players', about: 'Best hand in three rolls.' },
    {
      name: 'Generala',
      category: 1,
      players: '2 players',
      about: 'Ten boxes, South American style.',
    },
    { name: 'Bunco', category: 3, players: '2 players', about: 'Six rounds, one number each.' },
    { name: 'Threes', category: 0, players: '2 players', about: 'Threes are free. Lowest wins.' },
    { name: 'Cee-lo', category: 3, players: '2 players', about: 'Hope for 4-5-6.' },
    {
      name: 'Going to Boston',
      category: 3,
      players: '2 players',
      about: 'Keep the highest, three times.',
    },
    {
      name: 'Mexico',
      category: 0,
      players: '3 players',
      about: 'Never be the lowest. 21 is best.',
    },
  ],
  art(i, large) {
    // A row of dice, or of poker dice, each leaning its own way.
    const fan = (list) =>
      [...list].map((n, k) => [
        +n || n,
        (k - (list.length - 1) / 2) * (list.length > 3 ? 74 : 118),
        k % 2 ? -36 : 22,
        ((k * 17) % 31) - 14,
      ])
    const throwOf = {
      200: [[1, 0, 0, -12, 1.9]],
      201: [
        [1, -120, -30, -14],
        [1, 0, -52, 10],
        [1, 118, -26, 24],
        [5, -62, 72, 16],
        [5, 66, 76, -20],
      ],
      202: [
        [6, -142, 20, -18],
        [6, -72, -44, 8],
        [6, 4, 26, -8],
        [6, 78, -42, 16],
        [6, 146, 24, -6],
      ],
      203: [
        [4, -66, 62, -12],
        [5, 66, 62, 14],
      ],
      204: [
        [6, -140, -10, -10],
        [5, -40, 20, 9],
        [4, 60, -14, -14],
        [3, 146, 44, 20, 0.8],
      ],
      205: [
        [1, -62, 0, -14, 1.4],
        [6, 84, 10, 14, 1.4],
      ],
      206: [
        [2, -150, 52, -12, 0.9],
        [2, 150, 52, 16, 0.9],
      ],
      207: fan('AAAKK'),
      208: fan('55555'),
      209: fan('111'),
      210: fan('33331'),
      211: fan('456'),
      212: fan('642'),
      213: [
        [2, -62, 0, -14, 1.4],
        [1, 84, 10, 14, 1.4],
      ],
    }[i]
    const extra = {
      203:
        '<rect x="-190" y="-112" width="380" height="92" rx="12" fill="#6f4426"/>' +
        arr(7)
          .map(
            (n) =>
              `<rect x="${n * 52 - 178}" y="-102" width="44" height="72" rx="6" fill="${n % 3 === 1 ? '#4a2c18' : '#f4e3bd'}"/>${n % 3 === 1 ? '' : `<text x="${n * 52 - 156}" y="-54" text-anchor="middle" font-size="36" font-family="Georgia,serif" fill="#5b2b22">${n + 1}</text>`}`,
          )
          .join(''),
      206: '<path d="M-74 -104H74L98 96Q0 122 -98 96Z" fill="#8a4b2d" stroke="#5a2e1a" stroke-width="5"/><path d="M-70 -78H70M-90 66Q0 88 90 66" stroke="#d9ab68" stroke-width="6" fill="none"/>',
    }
    return picture(
      place3(
        279,
        165,
        0,
        (extra[i] || '') +
          throwOf
            .map(([n, x, y, turn, size = 1.1], k) =>
              place3(
                x,
                y,
                turn,
                n > 0
                  ? drawDie(n, i > 203 && k === 1)
                  : drawDie(0) + drawText(n, 74, n === 'K' ? '#a8322f' : '#122b35', 26),
                size,
              ),
            )
            .join(''),
        large ? 0.86 : 1,
      ),
      large,
    )
  },
})
