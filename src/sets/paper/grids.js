// Tic-Tac-Toe and Dots and Boxes. See app/duel.js for what each function means.
const rowsOfThree = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
]
const nine = [
  'top left',
  'top',
  'top right',
  'left',
  'center',
  'right',
  'bottom left',
  'bottom',
  'bottom right',
]
duels[600] = {
  cells: 9,
  at: (n) => n - 1,
  goal: 'Tap a square to draw an X. Three in a row wins.',
  name: (i) => 'Mark the ' + nine[i],
  start: () => ({ t: 0, b: Array(9).fill(0) }),
  read: (text) => ({ t: 0, b: [...text].map((c) => '.XO'.indexOf(c)) }),
  moves: (s) => s.b.flatMap((v, t) => (v ? [] : [{ t }])),
  play: (s, m) => ({ t: 1 - s.t, b: s.b.with(m.t, s.t + 1) }),
  over(s) {
    const line = rowsOfThree.find((l) => s.b[l[0]] && l.every((i) => s.b[i] === s.b[l[0]]))
    if (line)
      return {
        win: s.b[line[0]] - 1,
        why: s.t ? 'Three in a row.' : 'Your rival got three in a row.',
      }
    return s.b.includes(0)
      ? null
      : { win: -1, why: 'The grid is full. Good defending on both sides.' }
  },
  score: () => 0,
  // A perfect rival never loses, which is no fun. This one is sometimes careless.
  level: { ms: 60, depth: 9, slip: 0.4 },
  sight: 9,
  draw: (s) =>
    `<div class="duelboard paper three">${s.b
      .map((v, i) =>
        cell(
          i,
          v
            ? `<span class="card ink ${v === 1 ? 'x' : 'o'}" aria-label="${'XO'[v - 1]} ${nine[i]}"></span>`
            : '',
        ),
      )
      .join('')}</div>`,
  say(s, m) {
    const makes = (v) =>
      rowsOfThree.some((l) => l.includes(m.t) && l.every((i) => i === m.t || s.b[i] === v))
    if (makes(1)) return `Take the ${nine[m.t]}. That is three in a row.`
    if (makes(2)) return `Take the ${nine[m.t]}, or your rival gets three in a row.`
    if (m.t === 4) return 'Take the center. Four different lines run through it.'
    const next = s.b.with(m.t, 1),
      threats = rowsOfThree.filter(
        (l) => l.filter((i) => next[i] === 1).length === 2 && l.some((i) => !next[i]),
      ).length
    if (threats > 1)
      return `Take the ${nine[m.t]}. It makes two threats at once, and only one can be blocked.`
    return `Take the ${nine[m.t]}. ${m.t % 2 ? 'It keeps a line open.' : 'Corners are part of three lines.'}`
  },
}

// Lines 0–19 run across, row by row. Lines 20–39 run down, row by row.
const wide = 4,
  boxLines = arr(16).map((n) => {
    const r = Math.floor(n / wide),
      c = n % wide
    return [r * wide + c, (r + 1) * wide + c, 20 + r * 5 + c, 20 + r * 5 + c + 1]
  }),
  boxesOf = arr(40).map((e) => arr(16).filter((n) => boxLines[n].includes(e)))
const sides = (e, n) => boxLines[n].filter((i) => e[i]).length
duels[601] = {
  cells: 40,
  at: Number,
  goal: 'Tap between two dots to draw a line. The fourth side of a box makes it yours, and you go again.',
  name: (i) => 'Line ' + (i + 1),
  start: () => ({ t: 0, e: Array(40).fill(0), o: Array(16).fill(0) }),
  // Lessons list the lines already drawn: "0,4,20,21". Finished boxes count as yours.
  read(text) {
    const s = this.start()
    if (text !== '-') for (const i of text.split(',')) s.e[i] = 1
    s.o = s.o.map((_, n) => +(sides(s.e, n) === 4))
    return s
  },
  moves(s) {
    // Finish boxes first, avoid giving one away, and only then open a chain.
    const rank = (t) => {
      const list = boxesOf[t].map((n) => sides(s.e, n))
      return list.includes(3) ? 0 : list.includes(2) ? 2 : 1
    }
    return s.e.flatMap((v, t) => (v ? [] : [{ t, r: rank(t) }])).sort((a, b) => a.r - b.r)
  },
  play(s, m) {
    const e = s.e.with(m.t, s.t + 1),
      o = [...s.o]
    let won = false
    for (const n of boxesOf[m.t])
      if (sides(e, n) === 4) {
        o[n] = s.t + 1
        won = true
      }
    return { e, o, t: won ? s.t : 1 - s.t }
  },
  over(s) {
    if (s.e.includes(0)) return null
    const mine = s.o.filter((v) => v === 1).length
    return {
      win: mine === 8 ? -1 : +(mine < 8),
      why: `You closed ${mine} boxes and your rival closed ${16 - mine}.`,
    }
  },
  score(s, w) {
    const owned = s.o.reduce((n, v) => n + (v ? (v === w + 1 ? 1 : -1) : 0), 0),
      open = arr(16).filter((n) => sides(s.e, n) === 3).length
    return owned * 10 + open * (s.t === w ? 8 : -8)
  },
  fast: {
    moves(s) {
      const list = duels[601].moves(s)
      // A box on offer is almost always worth taking, so do not read past it.
      return list[0]?.r === 0 ? list.filter((m) => m.r === 0).slice(0, 2) : list.slice(0, 10)
    },
  },
  level: { ms: 120, depth: 3, slip: 0.1 },
  sight: 6,
  draw(s) {
    let html = ''
    for (let y = 0; y < 9; y++)
      for (let x = 0; x < 9; x++) {
        const r = y >> 1,
          c = x >> 1
        if (y % 2 && x % 2) {
          const v = s.o[r * wide + c]
          html += `<div class="box ${['', 'x', 'o'][v]}">${['', 'You', 'Rival'][v]}</div>`
        } else if (y % 2 || x % 2) {
          const i = y % 2 ? 20 + r * 5 + c : r * wide + c
          html += cell(i, '', (y % 2 ? 'down ' : 'across ') + ['', 'x', 'o'][s.e[i]])
        } else html += '<i class="dot"></i>'
      }
    return (
      '<div class="scores"><div>You<b>' +
      s.o.filter((v) => v === 1).length +
      '</b></div><div>Rival<b>' +
      s.o.filter((v) => v === 2).length +
      '</b></div></div><div class="duelboard paper dots16 quietland">' +
      html +
      '</div>'
    )
  },
  say(s, m) {
    const now = boxesOf[m.t].map((n) => sides(s.e, n))
    if (now.includes(3)) return 'Close this box. You get it and another turn.'
    if (now.includes(2))
      return 'Every line gives something away now. This one gives away the least.'
    return 'This line is safe. No box next to it will have three sides.'
  },
}
