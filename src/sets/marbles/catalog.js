// A bag of marbles, with a chalk ring, a peg board or a star board to play them on.
addSet('marbles', {
  name: 'Marbles',
  first: 1200,
  categories: ['Shooting', 'Boards'],
  featured: [1200, 'A chalk ring, thirteen marbles and one good flick.'],
  shared: (i) => [
    'app/pieces.css',
    'style.css',
    ...(i === 1202 ? ['app/duel', 'star'] : [i === 1201 ? 'hop' : 'ring']),
  ],
  scripts: () => ['marbles'],
  engine: (i) => (i === 1202 ? duel : i === 1201 ? hop : ring),
  drag: true,
  games: [
    {
      name: 'Ringer',
      category: 0,
      players: '2 players',
      about: 'Knock marbles out of the ring.',
    },
    {
      name: 'Marble Solitaire',
      category: 1,
      players: 'Solo',
      about: 'Jump until one is left.',
    },
    {
      name: 'Chinese Checkers',
      category: 1,
      players: '2 players',
      about: 'Hop across the star.',
    },
  ],
  art(i, large) {
    const ball = (x, y, r, tone) =>
      `<g transform="translate(${x} ${y})"><circle cx="3" cy="${r * 0.2}" r="${r}" fill="#0a1018" opacity=".3"/><circle r="${r}" fill="${tone}"/><path d="M${-r * 0.7} ${r * 0.25}Q0 ${-r * 0.5} ${r * 0.75} ${r * 0.1}Q0 ${r * 0.9} ${-r * 0.7} ${r * 0.25}Z" fill="#fff" opacity=".35"/><circle cx="${-r * 0.35}" cy="${-r * 0.4}" r="${r * 0.2}" fill="#fff" opacity=".8"/></g>`
    const tones = ['#3f7fb8', '#c1503f', '#d9a441', '#4c9a6b', '#8a5fa8']
    const body = {
      1200:
        '<circle r="136" fill="none" stroke="#f4ead2" stroke-width="5" stroke-dasharray="14 5"/>' +
        [
          [-46, 0],
          [0, 0],
          [46, 0],
          [0, -46],
          [0, 46],
          [92, -40],
        ]
          .map(([x, y], n) => ball(x, y, 19, tones[n % 5]))
          .join('') +
        ball(-112, 84, 31, '#e9e0cb'),
      1201:
        '<circle r="140" fill="#8a552f" stroke="#5c3519" stroke-width="6"/>' +
        arr(25)
          .filter((n) => n !== 12 && ![0, 4, 20, 24].includes(n))
          .map((n) => ball((n % 5) * 48 - 96, Math.floor(n / 5) * 48 - 96, 18, tones[(n * 3) % 5]))
          .join('') +
        '<circle r="15" fill="#3d2211"/>',
      1202:
        '<path d="M0 -146L42 -73H126L84 0L126 73H42L0 146L-42 73H-126L-84 0L-126 -73H-42Z" fill="#e8cf97" stroke="#7d5527" stroke-width="6"/>' +
        [
          [0, -112],
          [-19, -80],
          [19, -80],
        ]
          .map(([x, y]) => ball(x, y, 15, '#c1503f'))
          .join('') +
        [
          [0, 112],
          [-19, 80],
          [19, 80],
          [19, 14],
        ]
          .map(([x, y]) => ball(x, y, 15, '#3f7fb8'))
          .join(''),
    }[i]
    return picture(place3(279, 162, 0, body, large ? 0.94 : 1), large)
  },
})
