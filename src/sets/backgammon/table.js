// The board and the rules of movement. Each side counts its own way home: 24 is the far end,
// 1 the last point, 0 is off the board and 25 is the bar. Point p for one side is 25 - p for
// the other. A position is s.p[side], a list with the place of every checker that side owns.
const setups = {
  300: { 24: 2, 13: 5, 8: 3, 6: 5 },
  301: { 24: 1, 23: 1, 22: 1 },
  302: { 24: 2, 23: 2, 13: 4, 8: 3, 6: 4 },
  303: { 24: 15 },
}
const pinning = () => id === 303
const startMen = () => Object.entries(setups[id]).flatMap(([p, n]) => Array(n).fill(Number(p)))
const countAt = (men, p) => men.reduce((n, x) => n + (x === p), 0)
// s.pin maps a point (in side 0's numbers) to the side that is stuck there.
const pinnedAt = (s, w, p) => s.pin?.[w ? 25 - p : p] === w
function canLand(s, w, to) {
  // A checker pinned here belongs to the point's owner: always open to them, closed to its own side.
  if (pinnedAt(s, 1 - w, 25 - to)) return true
  return countAt(s.p[1 - w], 25 - to) < 2 && !pinnedAt(s, w, to)
}
function dieMoves(s, w, die) {
  const men = s.p[w],
    far = Math.max(...men),
    list = []
  for (const from of far === 25 ? [25] : [...new Set(men)]) {
    if (!from || pinnedAt(s, w, from)) continue
    const to = from - die
    if (to > 0) {
      if (canLand(s, w, to)) list.push({ from, to, die })
    } else if (far < 7 && (to === 0 || from === far)) list.push({ from, to: 0, die })
  }
  return list
}
function shift(s, w, { from, to }) {
  const p = [[...s.p[0]], [...s.p[1]]],
    pin = { ...s.pin },
    here = (x) => (w ? 25 - x : x)
  p[w][p[w].indexOf(from)] = to
  if (pinning()) {
    // Leaving a pinned checker alone sets it free.
    if (!p[w].includes(from) && pin[here(from)] === 1 - w) delete pin[here(from)]
    if (to && p[1 - w].includes(25 - to)) pin[here(to)] = 1 - w
  } else if (to) {
    const hit = p[1 - w].indexOf(25 - to)
    if (hit >= 0) p[1 - w][hit] = 25
  }
  return { p, pin }
}
// The most dice that can be used from here.
function reach(s, w, dice) {
  if (!dice.length) return 0
  let top = 0
  for (const die of new Set(dice)) {
    const rest = [...dice]
    remove(rest, die)
    for (const m of dieMoves(s, w, die)) {
      top = Math.max(top, 1 + reach(shift(s, w, m), w, rest))
      if (top === dice.length) return top
    }
  }
  return top
}
// Moves that keep to the rule of using as many dice as possible, or else the higher one.
function legal(s, w, dice) {
  const most = reach(s, w, dice)
  if (!most) return []
  const list = [...new Set(dice)].flatMap((die) => {
    const rest = [...dice]
    remove(rest, die)
    return dieMoves(s, w, die).filter((m) => 1 + reach(shift(s, w, m), w, rest) === most)
  })
  const high = Math.max(...list.map((m) => m.die))
  return most === 1 && dice.length === 2 ? list.filter((m) => m.die === high) : list
}
const pipCount = (men) => sum(men)

// Draw a position. opts: tap (point → handler), live (checkers can be picked up), pick (point),
// glow (points) and dice (html for the middle).
function drawTable(s, opts = {}) {
  const stack = (w, p, on) => {
    const list = arr(s.p[w].length).filter((i) => s.p[w][i] === p),
      n = list.length
    return list.map((i, k) => {
      const mine = !w,
        tap = opts.live && mine && p ? `act(${p})` : ''
      return {
        w,
        html: `<${tap ? 'button' : 'div'} class="card man checker ${mine ? 'mine' : 'theirs'}${opts.pick === p && mine && k === n - 1 ? ' pick' : ''}" ${tap ? `onclick="${tap}"` : ''} aria-label="${mine ? 'Your' : 'Rival'} checker ${i + 1}"></${tap ? 'button' : 'div'}>`,
      }
    })
  }
  const spot = (p, kind, men, name, area = '') => {
    const n = men.length,
      room = kind.includes('off') ? 15 : 4.6
    return `<div class="bgpoint ${kind}${opts.glow?.includes(p) ? ' glow' : ''}" data-point="${p}" style="--lap:${n > room ? (((n - room) / (n - 1)) * 100).toFixed(1) : 0}%${area}"><div class="men">${men.map((m) => m.html).join('')}</div>${
      opts.tap?.has(p)
        ? `<button class="land${men.some((m) => !m.w) && p ? ' tip' : ''}" aria-label="${name}" onclick="${opts.tap.get(p)}"></button>`
        : ''
    }${n > 5 ? `<small>${n}</small>` : ''}</div>`
  }
  const point = (p) => {
    let men = [...stack(0, p), ...stack(1, 25 - p)]
    // A pinned checker lies underneath, at the edge of the board.
    if (s.pin?.[p] != null) men = men.sort((a, b) => (b.w === s.pin[p]) - (a.w === s.pin[p]))
    return spot(p, (p > 12 ? 'upper' : 'lower') + (p % 2 ? ' odd' : ' even'), men, 'Point ' + p)
  }
  // The frame carries the numbers the coach uses, and says whose corner is whose.
  const enter = s.p[0].includes(25)
  const quarter = (row, col, from, step, label, kind = '') => {
    const list = arr(6).map((n) => from + n * step)
    return (
      `<div class="quarter" style="grid-area:${row}/${col}">${list.map(point).join('')}</div>` +
      `<div class="rail ${row < 3 ? 'above' : 'below'} ${kind}" style="grid-area:${row < 3 ? 1 : 5}/${col}"><em>${label}</em>${list
        .map((p) => `<b${opts.live && opts.tap?.has(p) ? ' class="on"' : ''}>${p}</b>`)
        .join('')}</div>`
    )
  }
  const at = (row, col) => `;grid-area:${row}/${col}`,
    tag = (row, col, text) =>
      `<div class="rail tag ${row > 1 ? 'low' : ''}" style="grid-area:${row}/${col}">${text}</div>`
  return (
    '<div class="bgboard">' +
    '<i class="bgfield" style="grid-area:2/1/5/2"></i><i class="bgbar" style="grid-area:2/2/5/3"></i>' +
    '<i class="bgfield" style="grid-area:2/3/5/4"></i><i class="bgtray" style="grid-area:2/4/5/5"></i>' +
    quarter(2, 1, 13, 1, '← Your way') +
    quarter(2, 3, 19, 1, enter ? 'You come in here' : 'Rival’s home', enter ? 'enter' : '') +
    tag(1, 2, 'Bar') +
    tag(1, 4, 'Off') +
    // Checkers on the bar wait next to the middle, clear of the points beside it.
    spot(-25, 'jail lower', stack(1, 25), 'Bar', at(2, 2)) +
    spot(-1, 'off upper', stack(1, 0), 'Rival off', at(2, 4)) +
    `<div class="middle">${opts.dice || ''}</div>` +
    quarter(4, 1, 12, -1, 'Your way →') +
    quarter(4, 3, 6, -1, 'Your home', 'home') +
    tag(5, 2, 'Bar') +
    tag(5, 4, 'Off') +
    spot(25, 'jail upper', stack(0, 25), 'Bar', at(4, 2)) +
    spot(0, 'off lower', stack(0, 0), 'Take it off', at(4, 4)) +
    '</div>'
  )
}
// A die of a double is played twice, so it carries the number of moves it has left.
const bgDie = (n, look = '', uses = 0) =>
  `<span class="die ${look}" data-n="${n}" aria-label="Die: ${n}${uses ? ', ' + uses + ' moves left' : ''}"><b class="pips p${n}"></b>${uses ? `<small>×${uses}</small>` : ''}</span>`
// Lessons: "board w24x2 w13x5 b6x5 d3 d1 *8 !5". b counts in your numbers. w0 is off, w25 the bar.
function bgDiagram(row, solved) {
  const s = { p: [[], []], pin: {} },
    glow = [],
    dice = [],
    tap = new Map(),
    asks = row.includes('!') && !solved
  if (asks) for (const p of arr(26)) tap.set(p, 'lessonTap(false,this)')
  for (const word of row.split(' ')) {
    const [, kind, a, b] = /^([wbd*!])(\d+)(?:x(\d+))?$/.exec(word) || []
    if (kind === 'w') s.p[0].push(...Array(+b || 1).fill(+a))
    else if (kind === 'b') s.p[1].push(...Array(+b || 1).fill(25 - a))
    else if (kind === 'd') dice.push(bgDie(+a))
    else if (kind === '*') glow.push(+a)
    else if (kind === '!') {
      if (asks) tap.set(+a, 'lessonTap(true,this)')
      else glow.push(+a)
    } else throw Error('Unknown mark ' + word)
  }
  for (const p of s.p[0]) if (p && p < 25 && s.p[1].includes(25 - p)) s.pin[p] = 1
  return drawTable(s, { glow, tap, dice: dice.join('') })
}
