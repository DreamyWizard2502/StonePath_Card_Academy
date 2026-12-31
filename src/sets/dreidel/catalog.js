// A dreidel and a pile of anything small: chocolate coins, nuts or buttons.
addSet('dreidel', {
  name: 'Dreidel',
  first: 800,
  categories: ['Spinning'],
  featured: [800, 'Spin the top and see whether the pot is yours.'],
  shared: ['app/pieces.css', 'style.css', 'dreidel'],
  scripts: () => [],
  engine: () => dreidel,
  games: [
    {
      name: 'Dreidel',
      category: 0,
      players: '4 players',
      about: 'A Hanukkah favorite. Four letters decide.',
    },
  ],
  art(i, large) {
    const coin = (x, y, r = 22) =>
      `<g transform="translate(${x} ${y})"><circle r="${r}" fill="#d9a441" stroke="#9a6a1d" stroke-width="3"/><circle r="${r * 0.68}" fill="none" stroke="#f3d58c" stroke-width="2"/></g>`
    return picture(
      place3(
        279,
        158,
        12,
        '<path d="M-9 -128h18v58H-9Z" fill="#c9954f"/><path d="M-66 -72H66V44L0 118L-66 44Z" fill="#3d6d9c" stroke="#1d3d5e" stroke-width="5"/>' +
          drawText('ג', 104, '#fff3cf', 34),
        large ? 0.94 : 1.04,
      ) +
        coin(130, 236) +
        coin(172, 252, 20) +
        coin(396, 240) +
        coin(436, 222, 19) +
        coin(422, 264, 21),
      large,
    )
  },
})
