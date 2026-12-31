// Games that need only a pencil and a sheet of paper.
addSet('paper', {
  name: 'Pen and paper',
  first: 600,
  categories: ['Drawing', 'Guessing'],
  featured: [601, 'Join the dots, close a box, go again. Harder than it looks.'],
  shared: ['app/pieces.css', 'style.css', 'app/duel', 'grids', 'guessing'],
  scripts: () => [],
  engine: (i) => (i < 602 ? duel : guessing),
  games: [
    {
      name: 'Tic-Tac-Toe',
      category: 0,
      players: '2 players',
      about: 'Three in a row on nine squares.',
    },
    {
      name: 'Dots and Boxes',
      category: 0,
      players: '2 players',
      about: 'Close more boxes than your rival.',
    },
    {
      name: 'Hangman',
      category: 1,
      players: 'Solo',
      about: 'Guess the word letter by letter.',
    },
    {
      name: 'Battleships',
      category: 1,
      players: '2 players',
      about: 'Find the hidden fleet first.',
    },
  ],
  art(i, large) {
    const ink = '#27435c',
      red = '#b23d38',
      line = (d, c = ink, w = 7) =>
        `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`,
      ring = (x, y, r = 25) =>
        `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${red}" stroke-width="7"/>`,
      cross = (x, y) => line(`M${x - 22} ${y - 22}l44 44m0 -44l-44 44`),
      page =
        '<rect x="-158" y="-150" width="330" height="330" rx="6" fill="#0a1018" opacity=".3"/><rect x="-165" y="-160" width="330" height="330" rx="6" fill="#fdf8ea"/>' +
        line(
          arr(12)
            .map((n) => `M-165 ${n * 26 - 128}h330`)
            .join(''),
          '#b9cfdd',
          1.5,
        )
    const body = {
      600:
        line('M-40 -115V125M42 -118V122M-122 -36H124M-120 46H122') +
        cross(-80, -76) +
        ring(1, 4) +
        cross(82, 86) +
        ring(84, -78) +
        cross(1, -78),
      601:
        arr(16)
          .map(
            (n) =>
              `<circle cx="${(n % 4) * 76 - 114}" cy="${Math.floor(n / 4) * 76 - 110}" r="8" fill="${ink}"/>`,
          )
          .join('') +
        '<rect x="-38" y="-34" width="76" height="76" fill="#b23d3844"/>' +
        line('M-114 -110H38M-38 -110V42M38 -34V42M-38 42H114M-38 -34H38') +
        line('M-114 42V118H-38', red),
      602:
        line('M-120 90h36m18 0h36m18 0h36m18 0h36m18 0h20') +
        `<g font-family="Georgia,serif" font-size="50" fill="${ink}"><text x="-117" y="80">P</text><text x="-9" y="80">P</text><text x="45" y="80">E</text></g>` +
        arr(6)
          .map(
            (n) =>
              `<ellipse cx="0" cy="-94" rx="17" ry="30" fill="#d9807a" transform="translate(0 0) rotate(${n * 60} 0 -56)"/>`,
          )
          .join('') +
        '<circle cx="0" cy="-56" r="17" fill="#e8b84d"/>',
      603:
        line(
          arr(6)
            .map((n) => `M${n * 50 - 125} -120V130M-125 ${n * 50 - 120}H125`)
            .join(''),
          ink,
          2,
        ) +
        '<rect x="-118" y="-62" width="136" height="34" rx="17" fill="#5f7c91"/><rect x="82" y="-12" width="36" height="134" rx="17" fill="#5f7c91"/>' +
        cross(-50, -46) +
        cross(0, -46) +
        `<circle cx="-50" cy="54" r="8" fill="${ink}"/><circle cx="50" cy="-94" r="8" fill="${ink}"/>`,
    }[i]
    return picture(place3(279, 160, -6, page + body, large ? 0.82 : 0.94), large)
  },
})
