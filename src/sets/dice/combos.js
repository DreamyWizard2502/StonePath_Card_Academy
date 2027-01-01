// Games of combinations: Yacht, Generala, Shut the Box and Ship, Captain, Crew.
const boxes = [
  'Ones',
  'Twos',
  'Threes',
  'Fours',
  'Fives',
  'Sixes',
  'Full house',
  'Four of a kind',
  'Little straight',
  'Big straight',
  'Choice',
  'Yacht',
]
function yachtScore(d, box) {
  const n = arr(7).map((v) => d.filter((x) => x === v).length),
    top = Math.max(...n),
    text = [...d].sort().join('')
  if (box < 6) return n[box + 1] * (box + 1)
  if (box === 6) return n.includes(3) && n.includes(2) ? sum(d) : 0
  if (box === 7) return top > 3 ? 4 * n.findIndex((c) => c > 3) : 0
  if (box === 8) return text === '12345' ? 30 : 0
  if (box === 9) return text === '23456' ? 30 : 0
  if (box === 10) return sum(d)
  return top === 5 ? 50 : 0
}
// What each box usually brings in. A good fill is one that beats this.
const usual = [2, 5, 8, 12, 15, 19, 14, 10, 9, 9, 22, 8]
// All rolls of n dice as sorted lists with how many ways each comes up.
const throws = (() => {
  const all = [new Map([['', 1]])]
  for (let n = 1; n < 6; n++) {
    const next = new Map()
    for (const [key, ways] of all[n - 1])
      for (let v = 1; v < 7; v++) {
        const k = [...(key + v)].sort().join('')
        next.set(k, (next.get(k) || 0) + ways)
      }
    all.push(next)
  }
  return all
})()
const joined = new Map()
const join5 = (a, b) => {
  const k = a + '|' + b
  if (!joined.has(k)) joined.set(k, [...(a + b)].sort().join(''))
  return joined.get(k)
}
// Look at every way to keep dice and every way the rest can land. worth says how good five sorted
// dice are at the end. Returns the numbers to keep, which are all five when it is time to stop.
function bestHold(d, rolls, worth) {
  let value = new Map([...throws[5].keys()].map((key) => [key, worth(key)]))
  const kept = new Map()
  const keep = (key) => {
    // The average result of keeping these dice and rolling the others once.
    if (!kept.has(key)) {
      let total = 0
      for (const [rest, ways] of throws[5 - key.length]) total += ways * value.get(join5(key, rest))
      kept.set(key, total / 6 ** (5 - key.length))
    }
    return kept.get(key)
  }
  const parts = (key) => [
    ...new Set(arr(32).map((m) => [...key].filter((_, i) => (m >> i) & 1).join(''))),
  ]
  for (let r = 1; r < rolls; r++) {
    const next = new Map([...value.keys()].map((key) => [key, Math.max(...parts(key).map(keep))]))
    value = next
    kept.clear()
  }
  const now = [...d].sort().join('')
  return rolls ? best(parts(now).reverse(), keep) : now
}
// Generala is the South American cousin. A combination in the first roll is called served.
const generalaBoxes = [...boxes.slice(0, 6), 'Straight', 'Full house', 'Poker', 'Generala'],
  generalaUsual = [2, 5, 8, 12, 15, 19, 9, 13, 14, 5]
function generalaScore(d, box, served) {
  const n = arr(7).map((v) => d.filter((x) => x === v).length),
    top = Math.max(...n),
    text = [...d].sort().join('')
  if (box < 6) return n[box + 1] * (box + 1)
  const made = [
    text === '12345' || text === '23456',
    n.includes(3) && n.includes(2),
    top > 3,
    top === 5,
  ][box - 6]
  return made ? (box - 4) * 10 + (served && box < 9 ? 5 : 0) : 0
}
const yacht = {
  names: () => (id === 208 ? generalaBoxes : boxes),
  // What the dice on the table bring in a box. They are served if this was the first roll.
  worth: (b, d = g.dice, served = g.rolls === 2) =>
    id === 208 ? generalaScore(d, b, served) : yachtScore(d, b),
  plan(w) {
    const open = this.open(w),
      norm = id === 208 ? generalaUsual : usual,
      gain = (d, served) => (b) => this.worth(b, d, served) - norm[b],
      fill = () => ({ box: best(open, gain(g.dice)) })
    // A served combination is worth taking at once.
    if (id === 208 && g.rolls === 2 && open.some((b) => b > 5 && b < 9 && this.worth(b)))
      return { box: best(open, (b) => this.worth(b)) }
    const hold = bestHold(g.dice, g.rolls, (key) =>
      Math.max(...open.map(gain([...key].map(Number), false))),
    )
    return hold.length === 5 ? fill() : { hold }
  },
  init() {
    g.card = [0, 1].map(() => this.names().map(() => null))
    g.turn = 0
    this.ready()
  },
  ready() {
    g.dice = []
    g.sel = []
    g.rolls = 3
  },
  open: (w) => arr(g.card[w].length).filter((b) => g.card[w][b] == null),
  throwDice(keep) {
    g.dice = arr(5).map((i) => (g.dice.length && keep.includes(i) ? g.dice[i] : roll()))
    g.kept = keep
    g.rolls--
    g.rolled = true
    if (id === 208 && g.rolls === 2 && g.dice.every((n) => n === g.dice[0]))
      finish(
        !g.turn,
        `${g.turn ? 'Your rival' : 'You'} rolled five alike in one throw. A served generala wins the game on the spot.`,
      )
  },
  write(w, box) {
    g.card[w][box] = this.worth(box)
    g.log = `${w ? 'Your rival' : 'You'} scored ${g.card[w][box]} in ${this.names()[box].toLowerCase()}.`
    this.ready()
    if (w && !this.open(1).length) {
      const [a, b] = g.card.map((c) => sum(c))
      return finish(a === b ? null : a > b, `Final score: you ${a}, rival ${b}.`)
    }
    g.turn = 1 - w
    g.auto = g.turn ? 900 : 0
  },
  play(x) {
    if (x < 5) g.sel = g.sel.includes(x) ? g.sel.filter((i) => i !== x) : [...g.sel, x]
    else if (x === 9) this.throwDice(g.dice.length ? g.sel : [])
    else if (x >= 20) this.write(0, x - 20)
  },
  // Turn the dice values worth keeping into positions on the table.
  spots(hold) {
    const free = arr(5)
    return [...hold].map((v) =>
      remove(
        free,
        free.find((i) => g.dice[i] === +v),
      ),
    )
  },
  step() {
    g.auto = 950
    if (!g.dice.length) return this.throwDice([])
    const plan = this.plan(1)
    if (plan.box != null) return this.write(1, plan.box)
    this.throwDice(this.spots(plan.hold))
  },
  view() {
    const mine = !g.turn && !g.end,
      live = mine && g.dice.length > 0,
      totals = g.card.map((c) => sum(c.map((n) => n || 0)))
    const row = g.dice.length
      ? g.dice
          .map((n, i) => {
            const held = mine && g.sel.includes(i)
            return die(
              n,
              (held ? 'held ' : '') +
                (g.kept?.includes(i) ? '' : 'fresh') +
                (mine ? '' : ' theirs'),
              live && g.rolls ? `act(${i})` : '',
              'Die ' + (i + 1),
            )
          })
          .join('')
      : arr(5)
          .map(() => die(0))
          .join('')
    const sheet = this.names()
      .map((name, b) => {
        const v = g.card[0][b]
        return `<div class="boxrow"><span>${name}</span>${
          v == null && live
            ? `<button class="fill" aria-label="${name}: score ${this.worth(b)}" onclick="act(${20 + b})">${this.worth(b)}</button>`
            : `<b>${v ?? ''}</b>`
        }<b class="rival">${g.card[1][b] ?? ''}</b></div>`
      })
      .join('')
    return [
      diceRow(row) +
        `<div class="sheet"><div class="boxrow titles"><span></span><b>You ${totals[0]}</b><b class="rival">Rival ${totals[1]}</b></div>${sheet}</div>`,
      !mine
        ? 'Your rival is rolling'
        : g.dice.length
          ? `${g.rolls} roll${g.rolls === 1 ? '' : 's'} left`
          : 'Your turn',
      !g.dice.length
        ? (g.log || `Fill ${id === 208 ? 'ten' : 'twelve'} boxes, one per turn.`) +
          (mine ? ' Roll all five dice.' : '')
        : !mine
          ? g.log || ''
          : g.rolls
            ? 'Tap dice to keep them, then roll the rest. Or tap a gold number to score it.'
            : 'Tap a gold number to fill that box.',
      mine && g.rolls
        ? action(
            g.dice.length ? `Roll ${5 - g.sel.length} dice` : 'Roll',
            9,
            'primary',
            g.dice.length > 0 && g.sel.length === 5,
          )
        : '',
    ]
  },
  hint() {
    if (!g.dice.length) return { text: 'Roll all five to begin.', from: '9' }
    const plan = this.plan(0)
    if (plan.box != null) {
      const n = this.worth(plan.box)
      return {
        text: n
          ? `Write ${n} in ${this.names()[plan.box].toLowerCase()}. That beats what the box usually brings.`
          : `Give up ${this.names()[plan.box].toLowerCase()} with a zero. It costs you the least.`,
        from: String(20 + plan.box),
      }
    }
    const want = this.spots(plan.hold),
      wrong = [...want.filter((i) => !g.sel.includes(i)), ...g.sel.filter((i) => !want.includes(i))]
    // Any die with the same number will do.
    if (
      [...g.sel]
        .map((i) => g.dice[i])
        .sort()
        .join('') === plan.hold ||
      !wrong.length
    )
      return { text: 'Good. Now roll the others.', from: '9' }
    return {
      text: want.length
        ? `Keep ${want.map((i) => words6[g.dice[i]]).join(', ')} and roll the rest.`
        : 'Keep nothing. Five fresh dice are worth more than any of these.',
      from: wrong.map(String),
    }
  },
}

// --- Shut the Box. Open numbers are bits, so 511 is all nine.
const digitsOf = (m) =>
    arr(9)
      .filter((i) => (m >> i) & 1)
      .map((i) => i + 1),
  bitsOf = (list) => list.reduce((m, n) => m | (1 << (n - 1)), 0),
  sumsTo = arr(13).map((n) => arr(512).filter((m) => sum(digitsOf(m)) === n))
const hopes = new Map()
// The average score from here with perfect play.
function boxHope(m) {
  if (!m) return 0
  if (hopes.has(m)) return hopes.get(m)
  const after = (n) => {
    const ways = sumsTo[n].filter((c) => (c & m) === c)
    return ways.length ? Math.min(...ways.map((c) => boxHope(m & ~c))) : sum(digitsOf(m))
  }
  const two = sum(arr(11).map((k) => after(k + 2) * (6 - Math.abs(k - 5)))) / 36,
    one = m < 64 ? sum(arr(6).map((k) => after(k + 1))) / 6 : Infinity,
    v = Math.min(one, two)
  hopes.set(m, v)
  return v
}
const oneIsBetter = (m) => {
  if (m >= 64) return false
  const best1 = (n) => {
    const ways = sumsTo[n].filter((c) => (c & m) === c)
    return ways.length ? Math.min(...ways.map((c) => boxHope(m & ~c))) : sum(digitsOf(m))
  }
  return sum(arr(6).map((k) => best1(k + 1))) / 6 <= boxHope(m) + 1e-9
}
const shut = {
  init() {
    g.open = 511
    g.turn = 0
    g.dice = []
    g.final = [null, null]
  },
  ways: () => sumsTo[sum(g.dice)].filter((c) => (c & g.open) === c),
  toss(n) {
    g.dice = rollMany(n)
    g.rolled = true
    g.stuck = !this.ways().length
  },
  close(m) {
    g.open &= ~m
    g.dice = []
    g.sel = []
    if (!g.open) this.done()
  },
  done() {
    g.final[g.turn] = sum(digitsOf(g.open))
    if (g.turn) {
      const [a, b] = g.final
      return finish(a === b ? null : a < b, `You left ${a} and your rival left ${b}. Lower wins.`)
    }
    g.log = `You left ${g.final[0]}.`
    g.turn = 1
    g.open = 511
    g.dice = []
    g.sel = []
    g.stuck = false
    g.auto = 1300
  },
  play(x) {
    if (x > 20) this.toss(x - 20)
    else if (x === 19) this.done()
    else if (g.dice.length) {
      const sel = g.sel.includes(x) ? g.sel.filter((n) => n !== x) : [...g.sel, x],
        m = bitsOf(sel)
      // A choice that adds up closes at once.
      if (sum(sel) === sum(g.dice)) this.close(m)
      else if (this.ways().some((c) => (c & m) === m)) g.sel = sel
      else g.sel = [x].filter((n) => this.ways().some((c) => c & bitsOf([n])))
    }
  },
  step() {
    g.auto = 900
    if (g.stuck) return this.done()
    if (!g.dice.length) return this.toss(oneIsBetter(g.open) ? 1 : 2)
    this.close(best(this.ways(), (c) => -boxHope(g.open & ~c)))
  },
  view() {
    const mine = !g.turn,
      live = mine && g.dice.length > 0 && !g.stuck
    return [
      `<div class="flaps">${arr(9)
        .map((i) => {
          const n = i + 1,
            up = (g.open >> i) & 1
          return up
            ? `<button class="flap ${g.sel.includes(n) ? 'held' : ''}" ${live ? `onclick="act(${n})"` : 'disabled'} aria-label="Number ${n}">${n}</button>`
            : `<span class="flap down" aria-label="${n} closed"></span>`
        })
        .join('')}</div>` +
        diceRow(
          (g.dice.length ? g.dice : [0, 0])
            .map((n) => die(n, (g.sel.length ? '' : 'fresh') + (mine ? '' : ' theirs')))
            .join(''),
        ) +
        tally(`Still open <b>${sum(digitsOf(g.open))}</b>`),
      !mine
        ? 'Your rival is playing'
        : g.stuck
          ? 'No way to make ' + sum(g.dice)
          : g.dice.length
            ? 'Make ' + sum(g.dice)
            : 'Your roll',
      (g.turn && g.final[0] != null ? `You left ${g.final[0]}. ` : '') +
        (g.stuck
          ? mine
            ? `Your turn ends with ${sum(digitsOf(g.open))} left open.`
            : 'Your rival is stuck.'
          : live
            ? `Tap open numbers that add up to ${sum(g.dice)}.`
            : mine
              ? 'Close every number to shut the box. What stays open counts against you.'
              : 'Fewer points left open wins.'),
      !mine
        ? ''
        : g.stuck
          ? action('End turn', 19)
          : g.dice.length
            ? ''
            : action('Roll two dice', 22) +
              (g.open < 64 ? action('Roll one die', 21, 'outline') : ''),
    ]
  },
  hint() {
    if (g.stuck) return { text: 'Nothing adds up. End your turn.', from: '19' }
    if (!g.dice.length)
      return oneIsBetter(g.open)
        ? {
            text: 'Roll one die. Only small numbers are left, so two dice would often be too much.',
            from: '21',
          }
        : { text: 'Roll two dice.', from: '22' }
    const list = digitsOf(best(this.ways(), (c) => -boxHope(g.open & ~c)))
    return {
      text: `Close ${list.join(' and ')}. ${list[list.length - 1] > 6 ? 'High numbers are the hardest to get rid of.' : 'It keeps the most rolls playable.'}`,
      from: list.filter((n) => !g.sel.includes(n)).map(String),
    }
  },
}

// --- Ship, Captain, Crew. g.found counts how many of 6, 5, 4 are set aside.
const crew = [6, 5, 4]
const ship = {
  init() {
    g.score = [0, 0]
    g.round = 1
    this.start(0)
  },
  start(w) {
    g.turn = w
    g.found = 0
    g.rolls = 3
    g.dice = []
    g.auto = w ? 1100 : 0
  },
  toss() {
    const d = rollMany(5 - g.found)
    while (g.found < 3 && d.includes(crew[g.found])) remove(d, crew[g.found++])
    g.dice = d
    g.rolls--
    g.rolled = true
  },
  cargo: () => (g.found === 3 ? sum(g.dice) : 0),
  end() {
    const n = this.cargo(),
      w = g.turn
    g.score[w] += n
    g.log = `${w ? 'Your rival' : 'You'} brought ${n ? n + ' cargo home' : 'nothing home'}.`
    if (w && g.round === 5) {
      const [a, b] = g.score
      return finish(a === b ? null : a > b, `Final cargo: you ${a}, rival ${b}.`)
    }
    g.round += w
    this.start(1 - w)
  },
  // Seven is the average of two dice, so roll again below that.
  again: () => g.rolls > 0 && (g.found < 3 || sum(g.dice) < 7),
  play(x) {
    if (x === 1) this.toss()
    else this.end()
  },
  step() {
    g.auto = 1000
    if (!g.dice.length || this.again()) this.toss()
    else this.end()
  },
  view() {
    const mine = !g.turn,
      tone = mine ? '' : ' theirs'
    const aside = ['Ship', 'Captain', 'Crew']
      .map(
        (name, i) =>
          `<div><div class="cap">${name}</div>${g.found > i ? die(crew[i], 'held' + tone) : `<span class="slot">${crew[i]}</span>`}</div>`,
      )
      .join('')
    const row = (g.dice.length ? g.dice : arr(5 - g.found).map(() => 0))
      .map((n) => die(n, 'fresh' + tone))
      .join('')
    return [
      scoreline([
        ['You', g.score[0]],
        ['Round', g.round],
        ['Rival', g.score[1]],
      ]) +
        `<div class="aboard">${aside}</div>` +
        diceRow(row) +
        tally(
          g.found === 3 ? `Cargo <b>${this.cargo()}</b>` : `Looking for a <b>${crew[g.found]}</b>`,
        ),
      !mine
        ? 'Your rival is rolling'
        : g.dice.length
          ? `${g.rolls} roll${g.rolls === 1 ? '' : 's'} left`
          : 'Your turn',
      (!g.dice.length && g.log ? g.log + ' ' : '') +
        (g.found === 3
          ? 'All aboard. The other two dice are your cargo.'
          : 'You need a 6, then a 5, then a 4.'),
      mine
        ? (g.rolls ? action(g.dice.length ? 'Roll again' : 'Roll', 1) : '') +
          (g.dice.length && (g.found === 3 || !g.rolls)
            ? action(
                g.found === 3 ? 'Keep ' + this.cargo() : 'End turn',
                2,
                g.rolls ? 'outline' : 'primary',
              )
            : '')
        : '',
    ]
  },
  hint() {
    if (!g.dice.length) return { text: 'Roll all five.', from: '1' }
    if (this.again())
      return {
        text:
          g.found < 3
            ? `Roll again. You still need a ${crew[g.found]}.`
            : 'Roll again. Two dice average seven, and you have less.',
        from: '1',
      }
    return {
      text:
        g.found === 3
          ? 'Keep it. That is at least as good as an average roll.'
          : 'No rolls left. End the turn.',
      from: '2',
    }
  },
}
