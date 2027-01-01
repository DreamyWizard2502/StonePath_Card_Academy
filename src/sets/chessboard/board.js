// Rules for every game on the chessboard. Squares are 0 (a8) to 63 (h1), read like a page.
// A piece is kind * 100 + its own number, so the same piece can be followed across the board.
const kindOf = (v) => Math.floor(v / 100),
  rowOf = (i) => i >> 3,
  colOf = (i) => i & 7,
  squareName = (i) => 'abcdefgh'[colOf(i)] + (8 - rowOf(i)),
  squareAt = (name) => 'abcdefgh'.indexOf(name[0]) + 8 * (8 - name[1]),
  onBoard = (r, c) => r >= 0 && r < 8 && c >= 0 && c < 8
// The frame names every square, because the hints and the lessons do. Extra is html above and
// below the board.
function drawSquares(s, piece, [above, below] = ['', '']) {
  // Empty strips on the far sides keep the frame even.
  const files = (names) =>
      `<div class="files" aria-hidden="true">${[...names].map((x) => `<b>${x}</b>`).join('')}</div>`,
    ranks = (names) =>
      `<div class="ranks" aria-hidden="true">${[...names].map((x) => `<b>${x}</b>`).join('')}</div>`
  return (
    '<div class="duelboard chessframe">' +
    above +
    files('') +
    ranks('87654321') +
    '<div class="chessboard">' +
    s.b
      .map((v, i) => cell(i, v ? piece(v, i) : '', (rowOf(i) + colOf(i)) % 2 ? 'dark' : 'light'))
      .join('') +
    '</div>' +
    ranks('') +
    files('abcdefgh') +
    below +
    '</div>'
  )
}
// Lesson diagrams use the usual shorthand: rows split by "/", numbers for empty squares.
function readSquares(text, letters) {
  let n = 0
  const b = text
    .split('/')
    .flatMap((row) =>
      [...row].flatMap((x) => (x > 0 ? Array(+x).fill(0) : [letters[x] * 100 + ++n])),
    )
  return { b, t: 0, q: 0, c: 0, e: -1 }
}
const board = { cells: 64, at: squareAt, name: (i) => 'Move to ' + squareName(i) }

// --- Chess. Kinds 1–6 are your pawn, knight, bishop, rook, queen and king. 7–12 are the rival's.
const chessNames = ['', 'pawn', 'knight', 'bishop', 'rook', 'queen', 'king'],
  worth = [0, 100, 320, 330, 500, 900, 0],
  sideOf = (v) => (v ? +(kindOf(v) > 6) : -1),
  typeOf = (v) => (v ? ((kindOf(v) - 1) % 6) + 1 : 0),
  diagonal = [
    [1, 1],
    [1, -1],
    [-1, 1],
    [-1, -1],
  ],
  straight = [
    [0, 1],
    [0, -1],
    [1, 0],
    [-1, 0],
  ],
  jumps = [
    [1, 2],
    [2, 1],
    [-1, 2],
    [-2, 1],
    [1, -2],
    [2, -1],
    [-1, -2],
    [-2, -1],
  ],
  steps = [, , jumps, diagonal, straight, [...diagonal, ...straight], [...diagonal, ...straight]]
// Every move the pieces can make, before asking whether the king is left in danger.
function chessReach(s, takes = false) {
  const list = [],
    w = s.t
  s.b.forEach((v, f) => {
    if (sideOf(v) !== w) return
    const type = typeOf(v),
      r = rowOf(f),
      c = colOf(f)
    if (type === 1) {
      const up = w ? 1 : -1,
        one = f + 8 * up
      if (!takes || rowOf(one) === (w ? 7 : 0)) {
        if (!s.b[one]) {
          list.push({ f, t: one })
          if (r === (w ? 1 : 6) && !s.b[one + 8 * up]) list.push({ f, t: one + 8 * up })
        }
      }
      for (const d of [-1, 1])
        if (onBoard(r + up, c + d)) {
          const t = one + d
          if (sideOf(s.b[t]) === 1 - w || t === s.e) list.push({ f, t, x: 1 })
        }
      return
    }
    for (const [a, b] of steps[type])
      for (let n = 1; n < (type === 2 || type === 6 ? 2 : 8); n++) {
        if (!onBoard(r + a * n, c + b * n)) break
        const t = f + n * (a * 8 + b),
          there = sideOf(s.b[t])
        if (there === w) break
        if (there >= 0) list.push({ f, t, x: 1 })
        else if (!takes) list.push({ f, t })
        if (there >= 0) break
      }
  })
  // Trades of little for much come first, which makes the search far quicker.
  const gain = (m) => (m.x ? 10 * worth[typeOf(s.b[m.t])] - worth[typeOf(s.b[m.f])] + 5000 : 0)
  return list.sort((x, y) => gain(y) - gain(x))
}
function attacked(s, i, by) {
  const r = rowOf(i),
    c = colOf(i)
  const find = (dirs, far, types) =>
    dirs.some(([a, b]) => {
      for (let n = 1; n <= far; n++) {
        if (!onBoard(r + a * n, c + b * n)) return false
        const v = s.b[i + n * (a * 8 + b)]
        if (v) return sideOf(v) === by && types.includes(typeOf(v))
      }
      return false
    })
  const pawn = by ? -1 : 1
  return (
    find(jumps, 1, [2]) ||
    find(diagonal, 7, [3, 5]) ||
    find(straight, 7, [4, 5]) ||
    find(steps[6], 1, [6]) ||
    find(
      [
        [pawn, 1],
        [pawn, -1],
      ],
      1,
      [1],
    )
  )
}
const kingOf = (s, w) => s.b.findIndex((v) => kindOf(v) === (w ? 12 : 6))
const inCheck = (s, w) => {
  const k = kingOf(s, w)
  return k >= 0 && attacked(s, k, 1 - w)
}
// s.c holds castling rights as bits: 1 and 2 for your king and queen side, 4 and 8 for theirs.
function chessPlay(s, m) {
  const b = [...s.b],
    v = b[m.f],
    type = typeOf(v),
    pawn = type === 1
  let c = s.c
  b[m.f] = 0
  b[m.t] = v
  if (pawn && m.t === s.e) b[m.t + (s.t ? -8 : 8)] = 0
  if (pawn && [0, 7].includes(rowOf(m.t)) && !s.pawns) b[m.t] = v + 400
  if (type === 6) {
    if (Math.abs(m.t - m.f) === 2) {
      const right = m.t > m.f,
        rook = right ? m.f + 3 : m.f - 4
      b[m.f + (right ? 1 : -1)] = b[rook]
      b[rook] = 0
    }
    c &= s.t ? 3 : 12
  }
  for (const [square, bit] of [
    [63, 1],
    [56, 2],
    [7, 4],
    [0, 8],
  ])
    if (m.f === square || m.t === square) c &= ~bit
  return {
    ...s,
    b,
    c,
    t: 1 - s.t,
    e: pawn && Math.abs(m.t - m.f) === 16 ? (m.t + m.f) / 2 : -1,
    q: pawn || s.b[m.t] ? 0 : s.q + 1,
  }
}
function chessMoves(s) {
  const list = chessReach(s)
  const home = s.t ? 4 : 60
  if (kingOf(s, s.t) === home && !attacked(s, home, 1 - s.t))
    for (const [bit, way, gaps] of [
      [1, 1, [1, 2]],
      [2, -1, [-1, -2, -3]],
    ])
      if (
        s.c & (bit << (s.t * 2)) &&
        gaps.every((n) => !s.b[home + n]) &&
        !attacked(s, home + way, 1 - s.t)
      )
        list.push({ f: home, t: home + 2 * way })
  return list.filter((m) => !inCheck(chessPlay(s, m), s.t))
}
function chessOver(s) {
  if (s.hill) {
    const w = 1 - s.t
    if ([27, 28, 35, 36].includes(kingOf(s, w)))
      return { win: w, why: (w ? 'Your rival’s' : 'Your') + ' king reached the center.' }
  }
  if (!chessMoves(s).length)
    return inCheck(s, s.t)
      ? { win: 1 - s.t, why: s.t ? 'Checkmate. The king has no escape.' : 'Checkmate.' }
      : { win: -1, why: 'Stalemate. There is no legal move, but no check either.' }
  if (s.q >= 100) return { win: -1, why: 'Fifty moves each without a capture or a pawn move.' }
  const rest = s.b.filter((v) => v && typeOf(v) !== 6)
  if (!s.hill && (!rest.length || (rest.length === 1 && [2, 3].includes(typeOf(rest[0])))))
    return { win: -1, why: 'Too few pieces are left to checkmate.' }
  return null
}
function chessScore(s, w) {
  let n = 0,
    heavy = 0
  for (const v of s.b) if (typeOf(v) > 1 && typeOf(v) < 6) heavy += worth[typeOf(v)]
  s.b.forEach((v, i) => {
    if (!v) return
    const side = sideOf(v),
      type = typeOf(v),
      r = side ? 7 - rowOf(i) : rowOf(i),
      middle = 3.5 - Math.max(Math.abs(rowOf(i) - 3.5), Math.abs(colOf(i) - 3.5))
    let p = worth[type]
    if (type === 1) p += (6 - r) ** 2 * (heavy < 2600 ? 4 : 1.5) + (colOf(i) % 7 ? middle * 5 : 0)
    if (type === 2 || type === 3) p += middle * 9 - (r === 7 ? 12 : 0)
    if (type === 5) p += middle * 2
    if (type === 6) p += s.hill ? middle * 30 : heavy < 2600 ? middle * 10 : r === 7 ? 25 : -20
    n += side === w ? p : -p
  })
  return n + (s.t === w ? 8 : -8)
}
const drawChess = (s) => {
  const checked = [0, 1].map((w) => (inCheck(s, w) ? kingOf(s, w) : -1))
  return drawSquares(s, (v, i) => {
    const side = sideOf(v),
      type = typeOf(v)
    return man(
      i,
      (side ? 'Black ' : 'White ') + chessNames[type] + ' ' + (v % 100),
      'chess ' + (side ? 'black' : 'white') + (checked.includes(i) ? ' danger' : ''),
      '♟♞♝♜♛♚'[type - 1] + '\uFE0E',
    )
  })
}
const backRow = [4, 2, 3, 5, 6, 3, 2, 4]
const chess = {
  ...board,
  goal: 'Attack the enemy king so it cannot escape. Tap a piece to see where it can go, or drag it.',
  start: () => ({
    t: 0,
    q: 0,
    c: 15,
    e: -1,
    b: arr(64).map((i) => {
      const r = rowOf(i),
        kind = { 0: backRow[colOf(i)] + 6, 1: 7, 6: 1, 7: backRow[colOf(i)] }[r]
      return kind ? kind * 100 + colOf(i) + (r === 0 || r === 7 ? 9 : 1) : 0
    }),
  }),
  title: (s) => (inCheck(s, 0) ? 'You are in check' : 'Your turn'),
  moves: chessMoves,
  play: chessPlay,
  over: chessOver,
  score: chessScore,
  draw: drawChess,
  repeat: (s) => s.b.map(kindOf).join() + s.t + s.c + s.e,
  read: (text) =>
    readSquares(text, {
      P: 1,
      N: 2,
      B: 3,
      R: 4,
      Q: 5,
      K: 6,
      p: 7,
      n: 8,
      b: 9,
      r: 10,
      q: 11,
      k: 12,
    }),
  // Inside the search, losing the king is the end. That is much cheaper than testing for mate.
  fast: {
    moves: (s) => chessReach(s),
    noisy: (s) => chessReach(s, true),
    over: (s) =>
      kingOf(s, s.t) < 0
        ? { win: 1 - s.t }
        : s.hill && [27, 28, 35, 36].includes(kingOf(s, 1 - s.t)) && !inCheck(s, 1 - s.t)
          ? { win: 1 - s.t }
          : null,
  },
  level: { ms: 260, depth: 2, slack: 14 },
  sight: 4,
  why(s, i) {
    if (sideOf(s.b[i]) !== 0) return 'Pick one of your own white pieces first.'
    return inCheck(s, 0)
      ? 'Your king is under attack. Find a move that saves it.'
      : `That ${chessNames[typeOf(s.b[i])]} has no safe move right now.`
  },
  say(s, m) {
    const next = chessPlay(s, m),
      name = chessNames[typeOf(s.b[m.f])],
      go = `Move the ${name} from ${squareName(m.f)} to ${squareName(m.t)}. `
    if (chessOver(next)?.win === 0) return go + 'That wins the game.'
    if (inCheck(s, 0)) return go + 'It gets your king out of danger.'
    if (s.b[m.t]) return go + `It takes a ${chessNames[typeOf(s.b[m.t])]}.`
    if (inCheck(next, 1)) return go + 'It attacks the king and forces an answer.'
    if (name === 'king' && Math.abs(m.t - m.f) === 2)
      return 'Castle. It tucks your king away and wakes up the rook.'
    if (attacked(s, m.f, 1)) return go + 'It was under attack there.'
    if ([2, 3].includes(typeOf(s.b[m.f])) && rowOf(m.f) === 7)
      return go + 'Bring your pieces out early, toward the middle.'
    if ([27, 28, 35, 36].includes(m.t)) return go + 'Pieces in the center reach more squares.'
    return go + 'It improves your position without giving anything away.'
  },
}
duels[400] = chess
duels[401] = {
  ...chess,
  start: () => ({ ...chess.start(), hill: 1 }),
  goal: 'Checkmate, or walk your king safely onto one of the four glowing middle squares.',
  draw: (s) => drawChess(s).replace('"chessboard', '"chessboard hill'),
  read: (text) => ({ ...chess.read(text), hill: 1 }),
}
duels[402] = {
  ...chess,
  start: () => {
    const s = chess.start()
    return { ...s, c: 0, pawns: 1, b: s.b.map((v) => (typeOf(v) === 1 ? v : 0)) }
  },
  goal: 'Get one pawn to the far row, or take every enemy pawn. Pawns capture diagonally.',
  title: () => 'Your turn',
  read: (text) => ({ ...chess.read(text), pawns: 1 }),
  moves: (s) => chessReach(s),
  over(s) {
    const w = 1 - s.t
    if (s.b.some((v, i) => sideOf(v) === w && rowOf(i) === (w ? 7 : 0)))
      return {
        win: w,
        why: (w ? 'A rival' : 'Your') + ' pawn made it across.',
      }
    if (!s.b.some((v) => sideOf(v) === s.t))
      return { win: w, why: 'No pawns are left on one side.' }
    return chessReach(s).length ? null : { win: -1, why: 'The pawns are stuck. Nobody can move.' }
  },
  fast: null,
  score: (s, w) =>
    s.b.reduce((n, v, i) => {
      if (!v) return n
      const side = sideOf(v),
        gone = side ? rowOf(i) - 1 : 6 - rowOf(i),
        ahead = (r, c) => (side ? r > rowOf(i) : r < rowOf(i)) && Math.abs(c - colOf(i)) < 2,
        free = !s.b.some((x, j) => sideOf(x) === 1 - side && ahead(rowOf(j), colOf(j)))
      return n + (side === w ? 1 : -1) * (100 + gone * 6 + (free ? 60 + gone ** 2 * 20 : 0))
    }, 0),
  level: { ms: 160, depth: 4, slack: 8 },
  sight: 7,
  why: (s, i) =>
    sideOf(s.b[i]) ? 'Pick one of your own white pawns first.' : 'That pawn is blocked for now.',
  say(s, m) {
    const go = `Move the pawn on ${squareName(m.f)} to ${squareName(m.t)}. `
    if (rowOf(m.t) === 0) return go + 'It reaches the far side and wins.'
    if (m.x) return go + 'It takes a pawn and opens the way.'
    return go + 'Keep your pawns side by side so they guard each other.'
  },
}

// --- Checkers. Kinds: 1 your man, 2 your king, 3 rival man, 4 rival king.
const checkSide = (v) => (v ? +(kindOf(v) > 2) : -1),
  crowned = (v) => kindOf(v) === 2 || kindOf(v) === 4
function checkerMoves(s) {
  const slides = [],
    takes = [],
    ways = (v) => (crowned(v) ? diagonal : diagonal.filter(([a]) => a === (s.t ? 1 : -1)))
  s.b.forEach((v, f) => {
    if (checkSide(v) !== s.t) return
    for (const [a, b] of ways(v)) {
      const r = rowOf(f) + a,
        c = colOf(f) + b
      if (onBoard(r, c) && !s.b[r * 8 + c]) slides.push({ f, t: r * 8 + c })
    }
    const jump = (at, gone) => {
      let more = false
      for (const [a, b] of ways(v)) {
        const over = at + a * 8 + b,
          r = rowOf(at) + 2 * a,
          c = colOf(at) + 2 * b,
          to = r * 8 + c
        if (
          !onBoard(r, c) ||
          checkSide(s.b[over]) !== 1 - s.t ||
          gone.includes(over) ||
          (s.b[to] && to !== f)
        )
          continue
        more = true
        // Reaching the far row crowns a man and ends the turn.
        if (!crowned(v) && r === (s.t ? 7 : 0)) takes.push({ f, t: to, x: [...gone, over] })
        else jump(to, [...gone, over])
      }
      if (!more && gone.length) takes.push({ f, t: at, x: gone })
    }
    jump(f, [])
  })
  return takes.length ? takes.sort((x, y) => y.x.length - x.x.length) : slides
}
function checkerPlay(s, m) {
  const b = [...s.b],
    v = b[m.f],
    crown = !crowned(v) && rowOf(m.t) === (s.t ? 7 : 0)
  b[m.f] = 0
  for (const i of m.x || []) b[i] = 0
  b[m.t] = v + (crown ? 100 : 0)
  return { ...s, b, t: 1 - s.t, q: m.x || !crowned(v) ? 0 : s.q + 1 }
}
const checkers = {
  ...board,
  goal: 'Jump over enemy pieces to take them. If you can jump, you must.',
  start: () => ({
    t: 0,
    q: 0,
    b: arr(64).map((i) =>
      (rowOf(i) + colOf(i)) % 2 && (rowOf(i) < 3 || rowOf(i) > 4)
        ? (rowOf(i) < 3 ? 300 : 100) + i
        : 0,
    ),
  }),
  moves: checkerMoves,
  play: checkerPlay,
  over(s) {
    if (!checkerMoves(s).length)
      return {
        win: 1 - s.t,
        why: s.b.some((v) => checkSide(v) === s.t)
          ? s.t
            ? 'Your rival has no move left.'
            : 'You have no move left.'
          : s.t
            ? 'You took every piece.'
            : 'Your rival took every piece.',
      }
    return s.q >= 80 ? { win: -1, why: 'Forty moves each with nothing taken.' } : null
  },
  score: (s, w) =>
    s.b.reduce((n, v, i) => {
      if (!v) return n
      const side = checkSide(v),
        gone = side ? rowOf(i) : 7 - rowOf(i),
        p = crowned(v)
          ? 175 + 4 * (3.5 - Math.abs(colOf(i) - 3.5))
          : 100 + gone * 3 + (gone ? 0 : 9)
      return n + (side === w ? p : -p)
    }, 0),
  // Finish a run of jumps before judging the position.
  fast: { noisy: (s) => checkerMoves(s).filter((m) => m.x) },
  level: { ms: 140, depth: 4, slack: 5 },
  sight: 8,
  read: (text) => readSquares(text, { m: 1, K: 2, r: 3, k: 4 }),
  title: (s) => (checkerMoves(s)[0]?.x ? 'You must jump' : 'Your turn'),
  draw(s) {
    // Jumping is not a choice, so show which pieces can do it.
    const must = look.live && !s.t ? checkerMoves(s).flatMap((m) => (m.x ? [m.f] : [])) : [],
      lost = [0, 1].map((w) => 12 - s.b.filter((v) => checkSide(v) === w).length),
      shelf = (w, name) =>
        `<div class="shelf12"><span>${name} <b>${lost[w]}</b></span>${`<i class="${w ? 'theirs' : 'mine'}"></i>`.repeat(lost[w])}</div>`
    return drawSquares(
      s,
      (v, i) =>
        man(
          i,
          (checkSide(v) ? 'Red ' : 'White ') + (crowned(v) ? 'king ' : 'man ') + (v % 100),
          'checker ' +
            (checkSide(v) ? 'theirs' : 'mine') +
            (crowned(v) ? ' crowned' : '') +
            (must.includes(i) ? ' must' : ''),
          crowned(v) ? '♛\uFE0E' : '',
        ),
      look.live ? [shelf(0, 'Rival took'), shelf(1, 'You took')] : undefined,
    )
  },
  why(s, i) {
    if (checkSide(s.b[i]) !== 0) return 'Pick one of your own cream pieces first.'
    return checkerMoves(s)[0]?.x
      ? 'You can jump somewhere, so you must. Look for a piece next to a red one.'
      : 'That piece is blocked for now.'
  },
  say(s, m) {
    const go = `Move ${squareName(m.f)} to ${squareName(m.t)}. `
    if (m.x) return `Jump from ${squareName(m.f)} to ${squareName(m.t)} and take ${m.x.length}.`
    if (!crowned(s.b[m.f]) && rowOf(m.t) === 0) return go + 'You get a king.'
    if (colOf(m.t) % 7 === 0) return go + 'Nothing can jump you at the edge.'
    return go + 'It keeps your pieces covered.'
  },
}
duels[403] = checkers
duels[404] = {
  ...checkers,
  goal: 'Turn it around: get rid of all your pieces. If you can jump, you must.',
  over(s) {
    const end = checkers.over(s)
    if (!end || end.win < 0) return end
    return {
      win: s.t,
      why: s.t ? 'Your rival ran out first.' : 'You ran out of pieces or moves first.',
    }
  },
  score: (s, w) => -checkers.score(s, w),
  say(s, m) {
    const go = `Move ${squareName(m.f)} to ${squareName(m.t)}. `
    if (m.x) return go + 'You have to jump, and this one costs you the least.'
    const forced = checkerMoves(checkerPlay(s, m))[0]?.x
    return go + (forced ? 'It offers a piece your rival must take.' : 'It sets up a giveaway.')
  },
}

// --- Fox and Hounds. Kind 1 is a hound, 3 is the fox.
duels[405] = {
  ...checkers,
  title: () => 'Your turn',
  goal: 'Close in on the fox so it cannot move. Your hounds only go forward, so stay in line.',
  start: () => ({
    t: 1,
    q: 0,
    b: arr(64).map((i) => (i === 3 ? 301 : [56, 58, 60, 62].includes(i) ? 100 + i : 0)),
  }),
  read: (text) => readSquares(text, { h: 1, f: 3 }),
  moves: (s) =>
    s.b.flatMap((v, f) =>
      checkSide(v) !== s.t
        ? []
        : diagonal
            .filter(([a]) => s.t || a < 0)
            .map(([a, b]) => [rowOf(f) + a, colOf(f) + b])
            .filter(([r, c]) => onBoard(r, c) && !s.b[r * 8 + c])
            .map(([r, c]) => ({ f, t: r * 8 + c })),
    ),
  play: (s, m) => {
    const b = [...s.b]
    b[m.t] = b[m.f]
    b[m.f] = 0
    return { ...s, b, t: 1 - s.t }
  },
  over(s) {
    if (rowOf(s.b.findIndex((v) => kindOf(v) === 3)) === 7)
      return { win: 1, why: 'The fox slipped past and reached your side.' }
    if (this.moves(s).length) return null
    return s.t
      ? { win: 0, why: 'The fox is trapped.' }
      : { win: 1, why: 'Your hounds have no move left, so the fox gets away.' }
  },
  // How far is the fox from freedom? Walk outward from it and see what it can reach.
  score(s, w) {
    const fox = s.b.findIndex((v) => kindOf(v) === 3),
      seen = new Set([fox])
    let edge = [fox],
      far = 0,
      free = 0
    while (edge.length && !free) {
      far++
      const next = []
      for (const i of edge)
        for (const [a, b] of diagonal) {
          const r = rowOf(i) + a,
            c = colOf(i) + b,
            to = r * 8 + c
          if (!onBoard(r, c) || s.b[to] || seen.has(to)) continue
          seen.add(to)
          next.push(to)
          if (r === 7) free = far
        }
      edge = next
    }
    const rows = s.b.flatMap((v, i) => (kindOf(v) === 1 ? [rowOf(i)] : [])),
      gap = Math.max(...rows) - Math.min(...rows),
      good = free ? 400 - free * 25 + gap * 6 : -300 + seen.size * 6 + gap * 8
    return w ? good : -good
  },
  fast: null,
  level: { ms: 150, depth: 5, slack: 4 },
  sight: 10,
  draw: (s) =>
    drawSquares(s, (v, i) =>
      kindOf(v) === 3
        ? man(i, 'The fox', 'checker theirs', '<span class="tag">Fox</span>')
        : man(i, 'Hound ' + (v % 100), 'checker mine'),
    ),
  why: (s, i) =>
    kindOf(s.b[i]) === 3 ? 'That is the fox. You move the hounds.' : 'That hound is blocked.',
  say: (s, m) =>
    `Move the hound on ${squareName(m.f)} to ${squareName(m.t)}. It keeps the line closed, with no gap for the fox.`,
}
sets.chessboard.help = duelHelp
