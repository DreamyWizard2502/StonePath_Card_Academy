// A standard double-six set: 28 tiles, every pair of numbers from blank to six once.
addSet('dominoes', {
  name: 'Dominoes',
  first: 100,
  categories: ['Matching', 'Scoring', 'Partnership'],
  featured: [100, 'Match the ends, empty your hand. Ten minutes from never played to playing.'],
  shared: ['app/pieces.css', 'style.css', 'tiles'],
  scripts: () => ['dominoes'],
  engine: () => dominoes,
  drag: true,
  games: [
    {
      name: 'Draw Dominoes',
      category: 0,
      players: '2 players',
      about: 'Match the ends or draw a tile.',
    },
    {
      name: 'Block Dominoes',
      category: 0,
      players: '2 players',
      about: 'No drawing. Get stuck and you pass.',
    },
    {
      name: 'All Fives',
      category: 1,
      players: '2 players',
      about: 'Make the ends add up to fives.',
    },
    {
      name: 'Partner Dominoes',
      category: 2,
      players: '4 players',
      about: 'Two against two, no boneyard.',
    },
  ],
  art(i, large) {
    const tiles = {
      100: [
        [6, 6, -22, 0],
        [6, 3, 8, 14],
        [3, 5, 34, -8],
      ],
      101: [
        [5, 5, -14, 0],
        [5, 2, 12, -10],
        [2, 2, -4, 12],
      ],
      102: [
        [5, 0, -26, 4],
        [5, 5, 0, -6],
        [4, 6, 24, 4],
      ],
      103: [
        [6, 6, 0, -6],
        [1, 4, -24, 10],
        [3, 2, 24, 10],
      ],
    }[i]
    return picture(
      tiles
        .map(([a, b, turn, y], n) =>
          place3(150 + n * 128, 165 + y, turn, drawBone(a, b), large ? 1 : 1.12),
        )
        .join(''),
      large,
    )
  },
})
