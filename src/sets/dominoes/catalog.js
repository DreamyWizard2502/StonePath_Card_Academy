// A standard double-six set: 28 tiles, every pair of numbers from blank to six once. Mexican Train
// needs the bigger double-nine box.
addSet('dominoes', {
  name: 'Dominoes',
  first: 100,
  categories: ['Matching', 'Scoring', 'Partnership', 'Branching'],
  featured: [100, 'Match the ends, empty your hand. Ten minutes from never played to playing.'],
  shared: ['app/pieces.css', 'style.css', 'tiles', 'branches'],
  scripts: () => ['dominoes', 'trains'],
  engine: (i) => (i > 106 ? trains : dominoes),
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
    {
      name: 'Matador',
      category: 0,
      players: '2 players',
      about: 'The ends make seven.',
    },
    {
      name: 'Bergen',
      category: 1,
      players: '2 players',
      about: 'Score when both ends match.',
    },
    {
      name: 'Fives and Threes',
      category: 1,
      players: '2 players',
      about: 'The pub game. Hit exactly 61.',
    },
    {
      name: 'Mexican Train',
      category: 3,
      players: '3 players',
      about: 'Build your own train.',
    },
    {
      name: 'Chicken Foot',
      category: 3,
      players: '3 players',
      about: 'Every double grows three toes.',
    },
  ],
  art(i, large) {
    // Three tiles each, leaning in a fan.
    const tiles = {
      100: '666335',
      101: '555222',
      102: '505546',
      103: '146632',
      104: '615243',
      105: '244442',
      106: '535563',
      107: '666225',
      108: '414442',
    }[i].match(/../g)
    return picture(
      tiles
        .map(([a, b], n) =>
          place3(
            150 + n * 128,
            n === 1 ? 157 : 173,
            n * 24 - 24,
            drawBone(+a, +b),
            large ? 1 : 1.12,
          ),
        )
        .join(''),
      large,
    )
  },
})
