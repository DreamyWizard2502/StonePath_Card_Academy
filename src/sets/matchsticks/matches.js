// Fix the Sum: seven-segment digits made of matches. A sum is [a, sign, b, c], each a bit mask.
// Digit bits: 0 top, 1 top left, 2 top right, 3 middle, 4 bottom left, 5 bottom right, 6 bottom.
// Sign bits: 0 the bar, 1 the upright that turns minus into plus.
const digitMask = [119, 36, 93, 109, 46, 107, 123, 37, 127, 111],
  readDigit = (m) => digitMask.indexOf(m)
function sumTruth([a, sign, b, c]) {
  const [x, y, z] = [a, b, c].map(readDigit)
  // null is not a sum at all, otherwise true or false.
  if (x < 0 || y < 0 || z < 0 || !(sign & 1)) return null
  return (sign & 2 ? x + y : x - y) === z
}
const slotsIn = [7, 2, 7, 7]
// Every way to move one match somewhere else.
function matchMoves(q) {
  const list = []
  q.forEach((m, i) => {
    for (let a = 0; a < slotsIn[i]; a++)
      if ((m >> a) & 1)
        q.forEach((n, j) => {
          for (let b = 0; b < slotsIn[j]; b++)
            if (!((n >> b) & 1)) list.push({ from: i * 10 + a, to: j * 10 + b })
        })
  })
  return list
}
function moveMatch(q, { from, to }) {
  const next = [...q]
  next[Math.floor(from / 10)] ^= 1 << from % 10
  next[Math.floor(to / 10)] ^= 1 << to % 10
  return next
}
// Start from a true sum and spoil it with one move, so there is always a way back.
function newPuzzle(seen = []) {
  for (;;) {
    const a = below(10),
      b = below(10),
      plus = below(2),
      c = plus ? a + b : a - b
    if (c < 0 || c > 9) continue
    const q = [digitMask[a], plus ? 3 : 1, digitMask[b], digitMask[c]],
      wrong = matchMoves(q)
        .map((m) => moveMatch(q, m))
        .filter((p) => sumTruth(p) === false && !seen.includes(p.join()))
    if (wrong.length) return pick(wrong)
  }
}
function stick(i, kind, tap, look = '') {
  const tag = tap ? 'button' : 'span'
  return `<${tag} class="match s${i % 10} ${kind} ${look}" ${tap ? `onclick="${tap}" aria-label="${kind === 'gap' ? 'Gap' : 'Match'} ${i + 1}"` : ''}></${tag}>`
}
function drawSum(q, { sel = null, live = false, glow = [], right = null } = {}) {
  const thereAt = (i) => (q[Math.floor(i / 10)] >> i % 10) & 1,
    // A lesson asks for either a match or a gap, and only that kind can be tapped.
    wantsGap = right != null && !thereAt(right),
    gaps = sel != null || wantsGap
  const glyph = (n) =>
    `<div class="glyph ${n === 1 ? 'signs' : ''}">${arr(slotsIn[n])
      .map((b) => {
        const i = n * 10 + b,
          there = thereAt(i)
        if (!there && !gaps && !glow.includes(i)) return ''
        const tap =
          right != null
            ? !there === wantsGap && `lessonTap(${right === i},this)`
            : live && (there || sel != null) && `act(${i})`
        return stick(
          i,
          there ? 'stick' : 'gap',
          tap || '',
          (sel === i ? 'up pick ' : '') + (glow.includes(i) ? 'glow' : ''),
        )
      })
      .join('')}</div>`
  return `<div class="sum">${glyph(0)}${glyph(1)}${glyph(2)}<div class="glyph signs equals"><span class="match s0 stick"></span><span class="match s1 stick"></span></div>${glyph(3)}</div>`
}
// A plain row for the lessons. Matches are counted from the right, the end you take from.
const drawRow = (n, look, tap) =>
  '<div class="duelboard matchrow">' +
  arr(n)
    .map((i) => {
      const k = n - i,
        on = tap && k < 4
      return `<div class="cell"><span class="match tall stick ${look(k)}"></span>${on ? `<button class="land" aria-label="Take ${k}" onclick="${tap(k)}"></button>` : ''}</div>`
    })
    .join('') +
  '</div>'
const fixGoal = 5
function fixSum(mode, x) {
  if (mode === 'init') {
    g.solved = 0
    g.tries = 0
    g.seen = []
    g.q = newPuzzle()
  } else if (mode === 'play') {
    g.msg = ''
    if (x === -1) {
      g.seen.push(g.q.join())
      g.q = newPuzzle(g.seen)
      g.right = 0
      g.rolled = true
      return
    }
    const there = (g.q[Math.floor(x / 10)] >> x % 10) & 1
    if (there) g.sel = g.sel[0] === x ? [] : [x]
    else if (g.sel.length) {
      const next = moveMatch(g.q, { from: g.sel[0], to: x }),
        truth = sumTruth(next)
      g.sel = []
      g.tries++
      if (truth) {
        g.q = next
        g.solved++
        g.right = 1
        g.rolled = true
        window.tableCue?.('success')
        if (g.solved === fixGoal) finish(true, `Five sums fixed in ${g.tries} tries.`)
      } else {
        g.msg =
          truth === null
            ? 'That does not make a number. The match goes back.'
            : 'It reads as a sum, but it is still wrong. The match goes back.'
        motion.toast(g.msg)
      }
    }
  } else
    return [
      drawSum(g.q, { sel: g.sel[0] ?? null, live: !g.right && !g.end }) +
        `<div class="tally">Fixed <b>${g.solved}</b> of ${fixGoal}</div>`,
      g.right ? 'That is right' : g.sel.length ? 'Where does it go?' : 'Move one match',
      g.right
        ? 'The sum is true now.'
        : g.sel.length
          ? 'Tap a gap to put the match down, or tap the match again to keep it.'
          : 'The sum is wrong. Tap a match to pick it up.',
      g.right ? action('Next puzzle', -1) : '',
    ]
}
duels[1001] = {
  cells: 4,
  at: Number,
  goal: 'Tap one of the last three matches to take it and everything after it. Whoever takes the very last one loses.',
  name: (i) => 'Take ' + i,
  // Leaving one more than a multiple of four wins, so you never start from there.
  start: () => ({ t: 0, n: pick([18, 19, 20, 22, 23, 24]) }),
  read: (text) => ({ t: 0, n: +text }),
  moves: (s) => [1, 2, 3].filter((n) => n <= s.n).map((t) => ({ t })),
  play: (s, m) => ({ t: 1 - s.t, n: s.n - m.t, took: m.t }),
  over: (s) =>
    s.n ? null : { win: s.t, why: (s.t ? 'You' : 'Your rival') + ' had to take the last match.' },
  score: (s, w) => (s.n % 4 === 1 ? -1 : 1) * (s.t === w ? 1 : -1),
  level: { ms: 50, depth: 1, slip: 0 },
  draw: (s) =>
    '<div class="duelboard matchrow quietland">' +
    arr(s.n)
      .map((i) => {
        const k = s.n - i
        return k < 4
          ? cell(k, '<span class="match tall stick"></span>')
          : '<div class="cell"><span class="match tall stick"></span></div>'
      })
      .join('') +
    `</div><div class="tally">Matches left <b>${s.n}</b></div>`,
  say(s, m) {
    const left = s.n - m.t
    return left % 4 === 1
      ? `Take ${m.t} and leave ${left}. From there, whatever your rival takes, you can make it four together.`
      : `Take ${m.t}. Your rival has the upper hand, so wait for a slip.`
  },
}
// A rival that always knew the trick could never be beaten from every start, so it sometimes guesses.
const lastPlay = duels[1001].moves
duels[1001].fast = { moves: lastPlay }
duels[1001].level.slip = 0.3
sets.matchsticks.help = {
  ...duelHelp,
  hint() {
    if (id === 1001) return duelHelp.hint()
    if (g.right) return { text: 'On to the next one.', from: '-1' }
    const m = matchMoves(g.q).find((m) => sumTruth(moveMatch(g.q, m))),
      next = moveMatch(g.q, m),
      shape = [
        readDigit(next[0]),
        next[1] & 2 ? '+' : '−',
        readDigit(next[2]),
        '=',
        readDigit(next[3]),
      ].join(' ')
    if (g.sel[0] === m.from)
      return { text: `Put it here. That makes ${shape}.`, from: String(m.to) }
    return { text: 'Pick up this match. It can do more good somewhere else.', from: String(m.from) }
  },
  coach: () =>
    id === 1001
      ? duelHelp.coach()
      : 'Look for a number that is one match away from another: 6 and 8, 3 and 9, or 1 and 7.',
  targets: null,
}
