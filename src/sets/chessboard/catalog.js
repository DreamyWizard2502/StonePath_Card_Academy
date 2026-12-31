// The chessboard: chess, checkers and the smaller games that share the board.
addSet('chessboard', {
  name: 'Chessboard',
  first: 400,
  categories: ['Chess', 'Checkers', 'Hunt'],
  featured: [403, 'Slide forward, jump over, get crowned. The friendliest way onto the board.'],
  shared: ['app/pieces.css', 'style.css', 'app/duel', 'board'],
  scripts: () => [],
  engine: () => duel,
  drag: true,
  games: [
    {
      name: 'Chess',
      category: 0,
      players: '2 players',
      about: 'Trap the enemy king.',
    },
    {
      name: 'King of the Hill',
      category: 0,
      players: '2 players',
      about: 'Chess, but the center wins.',
    },
    {
      name: 'Pawn Battle',
      category: 0,
      players: '2 players',
      about: 'Only pawns. First across wins.',
    },
    {
      name: 'Checkers',
      category: 1,
      players: '2 players',
      about: 'Jump every enemy piece.',
    },
    {
      name: 'Giveaway Checkers',
      category: 1,
      players: '2 players',
      about: 'Lose all your pieces to win.',
    },
    {
      name: 'Fox and Hounds',
      category: 2,
      players: '2 players',
      about: 'Four hounds corner one fox.',
    },
  ],
  art(i, large) {
    const squares = arr(24)
        .map((n) => {
          const x = n % 6,
            y = Math.floor(n / 6)
          return `<rect x="${x * 74 - 222}" y="${y * 74 - 148}" width="74" height="74" fill="${(x + y) % 2 ? '#5b3a2a' : '#e8d3a6'}"/>`
        })
        .join(''),
      piece = (x, y, body) => place3(x * 74 - 185, y * 74 - 111, 0, body),
      chess = (x, y, glyph, dark) =>
        piece(x, y, drawText(glyph + '\uFE0E', 78, dark ? '#1c1512' : '#fffaf0', 27)),
      man = (x, y, dark) => piece(x, y, drawMan(dark, 29))
    const pieces = {
      400: chess(1, 2, '♛') + chess(3, 1, '♚', 1) + chess(4, 2, '♞'),
      401: chess(2, 1, '♚') + chess(4, 2, '♜', 1) + chess(0, 1, '♝'),
      402: chess(1, 2, '♟') + chess(2, 1, '♟', 1) + chess(3, 2, '♟') + chess(4, 1, '♟', 1),
      403: man(1, 2) + man(2, 1, 1) + man(4, 1, 1) + man(3, 2),
      404: man(1, 2) + man(2, 1, 1) + man(3, 2),
      405: man(1, 2) + man(3, 2) + man(2, 1, 1) + man(4, 1) + man(2, 3),
    }[i]
    return picture(place3(279, 170, -7, squares + pieces, large ? 0.86 : 1.02), large)
  },
})
