// Quick games played in rounds: Poker Dice, Bunco, Threes, Cee-lo, Going to Boston and Mexico.
const sideName = (w) => (w ? 'Your rival' : 'You')
// Two rows of dice, the rival's above yours. Each row is { dice, held, used, note, tap }.
const facingRows = (rows, look = '') =>
  [1, 0]
    .map((w) => {
      const { dice, held = [], fresh = [], note = '', tap } = rows[w]
      return (
        `<div class="seatrow"><div class="cap">${w ? 'Rival' : 'You'}</div>` +
        diceRow(
          dice
            .map((n, i) =>
              die(
                n,
                look +
                  (w ? ' theirs' : '') +
                  (held.includes(i) ? ' held' : '') +
                  (fresh.includes(i) ? ' fresh' : ''),
                tap ? `act(${i})` : '',
                tap ? 'Die ' + (i + 1) : '',
              ),
            )
            .join(''),
        ) +
        tally(note || '&nbsp;') +
        '</div>'
      )
    })
    .join('')
// Rounds won by each side, first to a goal.
const wins = (goal) =>
  scoreline([
    ['You', g.score[0]],
    ['First to', goal],
    ['Rival', g.score[1]],
  ])

// --- Poker Dice. The six faces are 9, 10, J, Q, K and A, kept as the numbers 1 to 6.
const royals = ['', 'nine', 'ten', 'jack', 'queen', 'king', 'ace'],
  handNames = [
    'Nothing',
    'A pair',
    'Two pairs',
    'Three of a kind',
    'A straight',
    'A full house',
    'Four of a kind',
    'Five of a kind',
  ]
function pokerHand(d) {
  const n = arr(7).map((v) => d.filter((x) => x === v).length),
    order = [...new Set(d)].sort((a, b) => n[b] - n[a] || b - a),
    [a, b = 0] = order.map((v) => n[v]),
    run = order.length === 5 && Math.max(...d) - Math.min(...d) === 4,
    kind = a === 5 ? 7 : a === 4 ? 6 : a === 3 ? (b === 2 ? 5 : 3) : run ? 4 : a === 2 ? b : 0
  // Equal hands are settled by the numbers in them, the biggest group first.
  return { kind, value: [0, 1, 2, 3, 4].reduce((v, i) => v * 7 + (order[i] || 0), kind) }
}
// How a hand compares with all others, from 0 to 1.
let ladder
const standing = (value) => {
  ladder ??= [...throws[5]].map(([key, ways]) => [pokerHand([...key].map(Number)).value, ways])
  return sum(ladder.map(([v, ways]) => (v < value ? ways : v === value ? ways / 2 : 0))) / 7776
}
const pokerDice = {
  goal: 3,
  init() {
    g.score = [0, 0]
    this.start(0)
  },
  start(w) {
    g.lead = w
    g.hands = [[], []]
    g.kept = []
    g.phase = 'roll'
    this.pass(w)
  },
  pass(w) {
    g.turn = w
    g.rolls = 3
    g.sel = []
    g.auto = w ? 1000 : 0
  },
  toss(keep) {
    const old = g.hands[g.turn]
    g.hands[g.turn] = arr(5).map((i) => (old.length && keep.includes(i) ? old[i] : roll()))
    g.kept = old.length ? keep : []
    g.rolls--
    g.rolled = true
    if (!g.rolls) this.stand()
  },
  stand() {
    const w = g.turn
    if (w === g.lead) return this.pass(1 - w)
    const [a, b] = g.hands.map((d) => pokerHand(d).value)
    g.won = a === b ? null : +(b > a)
    if (g.won != null) g.score[g.won]++
    g.auto = 0
    g.sel = []
    g.phase = 'next'
  },
  // The one who rolls second knows what to beat. The first aims as high as is sensible.
  plan(w) {
    const mark = w === g.lead ? null : pokerHand(g.hands[1 - w]).value
    return bestHold(g.hands[w], g.rolls, (key) => {
      const { value } = pokerHand([...key].map(Number))
      return mark == null ? standing(value) ** 4 : value > mark ? 1 : value === mark ? 0.5 : 0
    })
  },
  play(x) {
    if (x < 5) g.sel = g.sel.includes(x) ? g.sel.filter((i) => i !== x) : [...g.sel, x]
    else if (x === 9) this.toss(g.hands[0].length ? g.sel : [])
    else if (x === 8) this.stand()
    else if (Math.max(...g.score) === this.goal)
      finish(g.score[0] === this.goal, `Hands won: you ${g.score[0]}, rival ${g.score[1]}.`)
    else this.start(g.won == null ? g.lead : 1 - g.won)
  },
  step() {
    g.auto = 1100
    if (!g.hands[1].length) return this.toss([])
    const hold = this.plan(1)
    if (hold.length === 5) this.stand()
    else this.toss(this.spots(1, hold))
  },
  spots(w, hold) {
    const free = arr(5)
    return [...hold].map((v) =>
      remove(
        free,
        free.find((i) => g.hands[w][i] === +v),
      ),
    )
  },
  view() {
    const mine = !g.turn && g.phase === 'roll' && !g.end,
      live = mine && g.hands[0].length > 0,
      by = g.phase === 'next' || (!g.hands[g.turn].length && g.turn !== g.lead) ? null : g.turn,
      last = by ?? (g.phase === 'next' ? g.turn : 1 - g.turn),
      say = (w) => (g.hands[w].length ? handNames[pokerHand(g.hands[w]).kind] : '')
    return [
      wins(this.goal) +
        facingRows(
          [0, 1].map((w) => ({
            dice: g.hands[w].length ? g.hands[w] : [0, 0, 0, 0, 0],
            held: w || !mine ? [] : g.sel,
            fresh: w === last ? arr(5).filter((i) => !g.kept.includes(i)) : [],
            note: say(w),
            tap: !w && live,
          })),
          'royal',
        ),
      g.phase === 'next'
        ? 'Compare the hands'
        : !mine
          ? 'Your rival is rolling'
          : live
            ? `${g.rolls} roll${g.rolls === 1 ? '' : 's'} left`
            : 'Your turn',
      g.phase === 'next'
        ? g.won == null
          ? 'The hands are equal, so nobody scores.'
          : `${handNames[pokerHand(g.hands[g.won]).kind]} ${g.won ? 'wins it for your rival' : 'wins it for you'}.`
        : !mine
          ? ''
          : live
            ? 'Tap the dice you want to keep and roll the others, or stand with what you have.'
            : g.lead
              ? 'Beat the hand above. Roll all five.'
              : 'Roll all five. You have up to three rolls.',
      g.phase === 'next'
        ? action(Math.max(...g.score) === this.goal ? 'See the result' : 'Next hand', 7)
        : !mine
          ? ''
          : action(
              live ? `Roll ${5 - g.sel.length} dice` : 'Roll',
              9,
              'primary',
              live && g.sel.length === 5,
            ) + (live ? action('Stand', 8, 'outline') : ''),
    ]
  },
  hint() {
    if (g.phase === 'next') return { text: 'Go on to the next hand.', from: '7' }
    if (!g.hands[0].length) return { text: 'Roll all five.', from: '9' }
    const hold = this.plan(0)
    if (hold.length === 5)
      return {
        text: g.lead
          ? 'Stand. You are already ahead.'
          : 'Stand. Another roll is more likely to hurt than to help.',
        from: '8',
      }
    const want = this.spots(0, hold),
      held = g.sel
        .map((i) => g.hands[0][i])
        .sort()
        .join(''),
      wrong = [...want.filter((i) => !g.sel.includes(i)), ...g.sel.filter((i) => !want.includes(i))]
    if (held === hold || !wrong.length) return { text: 'Good. Now roll the others.', from: '9' }
    return {
      text: want.length
        ? `Keep ${[...hold].map((v) => 'the ' + royals[v]).join(', ')} and roll the rest.`
        : 'Keep nothing. Five fresh dice are worth more.',
      from: wrong.map(String),
    }
  },
}

// --- Bunco for two. Real tables play to 21, which takes a party. This one goes to ten.
const bunco = {
  goal: 10,
  init() {
    g.score = [0, 0]
    g.total = [0, 0]
    g.round = 0
    this.next(0)
  },
  next(w) {
    g.round++
    g.points = [0, 0]
    g.dice = []
    g.turn = w
    g.phase = 'roll'
    g.auto = w ? 1000 : 0
  },
  gain: (d, n) =>
    d.every((x) => x === d[0]) ? (d[0] === n ? 21 : 5) : d.filter((x) => x === n).length,
  toss() {
    const w = g.turn
    g.dice = rollMany(3)
    g.by = w
    g.rolled = true
    const n = this.gain(g.dice, g.round)
    g.points[w] += n
    g.total[w] += n
    g.log =
      n === 21
        ? `Bunco! ${w ? 'Your rival gets' : 'You get'} 21 points.`
        : n === 5
          ? `Three alike. ${w ? 'Your rival gets' : 'You get'} 5 points.`
          : n
            ? `${sideName(w)} scored ${n}.`
            : `No ${words6[g.round]} for ${w ? 'your rival' : 'you'}.`
    g.auto = w ? 1000 : 0
    if (g.points[w] >= this.goal) {
      g.score[w]++
      g.phase = 'next'
      g.auto = 0
      g.log += ` ${sideName(w)} won round ${g.round}.`
    } else if (!n) {
      g.turn = 1 - w
      g.auto = g.turn ? 1100 : 0
    }
  },
  play(x) {
    if (x === 1) return this.toss()
    if (g.round < 6) return this.next(1 - g.by)
    const [a, b] = g.score,
      [c, d] = g.total
    finish(
      a === b ? (c === d ? null : c > d) : a > b,
      `Rounds won: you ${a}, rival ${b}.${a === b ? ` Points decide: you ${c}, rival ${d}.` : ''}`,
    )
  },
  step() {
    this.toss()
  },
  view() {
    const done = g.phase === 'next'
    return [
      scoreline([
        ['You won', g.score[0]],
        ['Round', g.round],
        ['Rival won', g.score[1]],
      ]) +
        `<div class="goalrow"><div class="cap">Everyone wants</div>${die(g.round, 'mini')}</div>` +
        diceRow(
          (g.dice.length ? g.dice : [0, 0, 0])
            .map((n) => die(n, 'fresh' + (g.dice.length && g.by ? ' theirs' : '')))
            .join(''),
        ) +
        tally(`You <b>${g.points[0]}</b> · Rival <b>${g.points[1]}</b>`),
      done ? 'Round over' : g.turn ? 'Your rival is rolling' : 'Your roll',
      (g.log || `Roll ${words6[g.round]}s. Each one is a point.`) +
        (done || g.turn ? '' : ` First to ${this.goal} takes the round.`),
      done
        ? action(g.round < 6 ? 'Next round' : 'See the result', 2)
        : g.turn
          ? ''
          : action('Roll', 1),
    ]
  },
  hint() {
    return g.phase === 'next'
      ? { text: 'On to the next number.', from: '2' }
      : {
          text: `Just roll. You want ${words6[g.round]}s, and about four rolls in ten have at least one.`,
          from: '1',
        }
  },
}

// --- Threes. Threes count nothing, the rest their number, and the lowest total wins.
const threesPoints = (v) => (v === 3 ? 0 : v)
const threesHopes = [0]
// The total to expect from n dice that are still to be rolled, and the best dice to keep.
function threesKeep(d) {
  const order = arr(d.length).sort((a, b) => threesPoints(d[a]) - threesPoints(d[b])),
    count = best(
      arr(d.length).map((k) => k + 1),
      (k) =>
        -sum(order.slice(0, k).map((i) => threesPoints(d[i]))) - threesHope(d.length - k) + k / 1e6,
    ),
    keep = order.slice(0, count)
  return { keep, v: sum(keep.map((i) => threesPoints(d[i]))) + threesHope(d.length - count) }
}
function threesHope(n) {
  threesHopes[n] ??=
    sum([...throws[n]].map(([key, ways]) => ways * threesKeep([...key].map(Number)).v)) / 6 ** n
  return threesHopes[n]
}
const threesGame = {
  rounds: 5,
  init() {
    g.score = [0, 0]
    g.round = 1
    this.start(0)
  },
  start(w) {
    g.turn = w
    g.kept = []
    g.dice = []
    g.sel = []
    g.auto = w ? 1200 : 0
  },
  worth: () => sum(g.kept.map(threesPoints)) + sum(g.sel.map((i) => threesPoints(g.dice[i]))),
  toss() {
    g.dice = rollMany(5 - g.kept.length)
    g.sel = []
    g.rolled = true
  },
  keep() {
    g.kept.push(...g.sel.map((i) => g.dice[i]))
    g.sel = []
    if (g.kept.length < 5) return this.toss()
    const w = g.turn,
      n = this.worth()
    g.score[w] += n
    g.log = `${sideName(w)} finished with ${n}.`
    if (w && g.round === this.rounds) {
      const [a, b] = g.score
      return finish(a === b ? null : a < b, `Totals: you ${a}, rival ${b}. Lower wins.`)
    }
    g.round += w
    this.start(1 - w)
  },
  play(x) {
    if (x < 5) g.sel = g.sel.includes(x) ? g.sel.filter((i) => i !== x) : [...g.sel, x]
    else if (!g.dice.length) this.toss()
    else if (g.sel.length) this.keep()
  },
  step() {
    g.auto = 1000
    if (!g.dice.length) this.toss()
    else if (!g.sel.length) g.sel = threesKeep(g.dice).keep
    else this.keep()
  },
  view() {
    const mine = !g.turn,
      live = mine && g.dice.length > 0,
      tone = mine ? '' : ' theirs',
      left = g.dice.length - g.sel.length
    return [
      scoreline([
        ['You', g.score[0]],
        ['Round', g.round],
        ['Rival', g.score[1]],
      ]) +
        `<div class="seatrow"><div class="cap">Set aside</div><div class="dicerow small">${g.kept.map((n) => die(n, 'held' + tone)).join('') || '<span class="slot mini"></span>'}</div></div>` +
        diceRow(
          (g.dice.length ? g.dice : arr(5).map(() => 0))
            .map((n, i) =>
              die(
                n,
                (g.sel.includes(i) ? 'held' : '') + (g.sel.length ? '' : ' fresh') + tone,
                live ? `act(${i})` : '',
                live ? 'Die ' + (i + 1) : '',
              ),
            )
            .join(''),
        ) +
        tally(`This round <b>${this.worth()}</b>`),
      !mine ? 'Your rival is rolling' : live ? 'Keep at least one' : 'Your turn',
      (!g.dice.length && g.log ? g.log + ' ' : '') +
        (live
          ? 'Tap the dice to set aside. Threes cost nothing, the others cost their number.'
          : mine
            ? 'Roll all five. The lowest total wins.'
            : ''),
      !mine
        ? ''
        : !live
          ? action('Roll', 9)
          : action(
              !g.sel.length
                ? 'Roll again'
                : left
                  ? `Keep ${g.sel.length} and roll ${left}`
                  : 'Finish with ' + this.worth(),
              9,
              'primary',
              !g.sel.length,
            ),
    ]
  },
  hint() {
    if (!g.dice.length) return { text: 'Roll all five.', from: '9' }
    const { keep } = threesKeep(g.dice),
      wrong = [...keep.filter((i) => !g.sel.includes(i)), ...g.sel.filter((i) => !keep.includes(i))]
    if (!wrong.length || (g.sel.length === keep.length && this.same(g.sel, keep)))
      return {
        text: keep.length < g.dice.length ? 'Good. Roll the others.' : 'Good. That is your total.',
        from: '9',
      }
    return {
      text: `Keep ${keep.map((i) => words6[g.dice[i]]).join(', ')}. ${
        keep.every((i) => g.dice[i] === 3)
          ? 'Threes cost you nothing.'
          : 'You have to keep one, and this is the cheapest.'
      }`,
      from: wrong.map(String),
    }
  },
  same: (a, b) => sort(a.map((i) => g.dice[i])).join() === sort(b.map((i) => g.dice[i])).join(),
}

// --- Cee-lo. Ranks: 4-5-6 is 20, triples 11 to 16, points 1 to 6 and 1-2-3 is 0.
function ceeloRank(d) {
  const t = [...d].sort().join('')
  if (t === '456') return 20
  if (t === '123') return 0
  if (t[0] === t[2]) return 10 + +t[0]
  return t[0] === t[1] ? +t[2] : t[1] === t[2] ? +t[0] : null
}
const ceeloName = (n) =>
  n == null
    ? 'Nothing yet'
    : n === 20
      ? '4-5-6'
      : n > 10
        ? 'Three ' + words6[n - 10] + (n === 16 ? 'es' : 's')
        : n
          ? 'Point ' + n
          : '1-2-3'
const ceelo = {
  goal: 5,
  init() {
    g.score = [0, 0]
    this.start()
  },
  start() {
    g.pair = [[], []]
    g.turn = 0
    g.phase = 'roll'
  },
  toss(w) {
    g.pair[w] = rollMany(3)
    g.by = w
    g.rolled = true
    const ranks = g.pair.map((d) => (d.length ? ceeloRank(d) : null))
    g.auto = w ? 1000 : 0
    if (ranks[w] == null) return
    if (!w) {
      g.turn = 1
      g.auto = 1000
      return
    }
    const [a, b] = ranks
    g.won = a === b ? null : +(b > a)
    if (g.won != null) g.score[g.won]++
    g.phase = 'next'
    g.turn = 0
    g.auto = 0
  },
  play(x) {
    if (x === 1) this.toss(0)
    else if (Math.max(...g.score) === this.goal)
      finish(g.score[0] === this.goal, `Rounds won: you ${g.score[0]}, rival ${g.score[1]}.`)
    else this.start()
  },
  step() {
    this.toss(1)
  },
  view() {
    const done = g.phase === 'next'
    return [
      wins(this.goal) +
        facingRows(
          g.pair.map((d, w) => ({
            dice: d.length ? d : [0, 0, 0],
            fresh: g.by === w && d.length ? [0, 1, 2] : [],
            note: d.length ? ceeloName(ceeloRank(d)) : '',
          })),
        ),
      done ? 'Who is higher?' : g.turn ? 'Your rival is rolling' : 'Your roll',
      done
        ? g.won == null
          ? 'A tie. Nobody scores.'
          : g.won
            ? 'Your rival wins this round.'
            : 'You win this round.'
        : g.turn
          ? ''
          : g.pair[0].length
            ? 'No pair and no special roll. Roll again until you have something.'
            : 'Roll three dice. You want 4-5-6, three alike, or a pair with a high third die.',
      done
        ? action(Math.max(...g.score) === this.goal ? 'See the result' : 'Next round', 2)
        : g.turn
          ? ''
          : action(g.pair[0].length ? 'Roll again' : 'Roll', 1),
    ]
  },
  hint() {
    return g.phase === 'next'
      ? { text: 'Play the next round.', from: '2' }
      : {
          text: 'Just roll. Half of all rolls give you a result, the rest you throw again.',
          from: '1',
        }
  },
}

// --- Going to Boston. Three rolls each, and the highest die stays behind every time.
const boston = {
  goal: 3,
  init() {
    g.score = [0, 0]
    this.start()
  },
  start() {
    g.kept = [[], []]
    g.dice = [[], []]
    g.turn = 0
    g.phase = 'roll'
  },
  total: (w) => sum(g.kept[w]) + (g.dice[w].length ? Math.max(...g.dice[w]) : 0),
  toss(w) {
    if (g.dice[w].length) g.kept[w].push(Math.max(...g.dice[w]))
    g.dice[w] = rollMany(3 - g.kept[w].length)
    g.by = w
    g.rolled = true
    g.auto = w ? 1100 : 0
    if (g.kept[w].length < 2) return
    if (!w) {
      g.turn = 1
      g.auto = 1100
      return
    }
    const [a, b] = [this.total(0), this.total(1)]
    g.won = a === b ? null : +(b > a)
    if (g.won != null) g.score[g.won]++
    g.phase = 'next'
    g.turn = 0
    g.auto = 0
  },
  play: (x) => ceelo.play.call(boston, x),
  step() {
    this.toss(1)
  },
  view() {
    const done = g.phase === 'next'
    return [
      wins(this.goal) +
        facingRows(
          [0, 1].map((w) => {
            const k = g.kept[w].length,
              d = g.dice[w],
              top = d.indexOf(Math.max(...d))
            return {
              dice: d.length ? [...g.kept[w], ...d] : [0, 0, 0],
              held: d.length ? [...arr(k), k + top] : [],
              fresh: g.by === w && d.length ? arr(d.length).map((i) => i + k) : [],
              note: d.length ? `Total <b>${this.total(w)}</b>` : '',
            }
          }),
        ),
      done
        ? 'Compare the totals'
        : g.turn
          ? 'Your rival is rolling'
          : `Roll ${g.kept[0].length + (g.dice[0].length ? 2 : 1)} of 3`,
      done
        ? g.won == null
          ? 'The same total. Nobody scores.'
          : g.won
            ? 'Your rival wins this round.'
            : 'You win this round.'
        : g.turn
          ? ''
          : g.dice[0].length
            ? 'The highest die stays. Roll the others again.'
            : 'Roll three dice. The highest one stays on the table.',
      done
        ? action(Math.max(...g.score) === this.goal ? 'See the result' : 'Next round', 2)
        : g.turn
          ? ''
          : action(
              `Roll ${['three dice', 'two dice', 'one die'][g.kept[0].length + (g.dice[0].length ? 1 : 0)]}`,
              1,
            ),
    ]
  },
  hint() {
    return g.phase === 'next'
      ? { text: 'Play the next round.', from: '2' }
      : {
          text: 'Just roll. The best die stays by itself, so there is nothing to choose.',
          from: '1',
        }
  },
}

// --- Mexico for three. 21 beats everything, then doubles, then the two digits as a number.
const mexicoRank = ([a, b]) => {
  const [high, low] = a > b ? [a, b] : [b, a]
  return high === 2 && low === 1 ? 1000 : high === low ? high * 100 : high * 10 + low
}
const mexicoName = (d) => {
  const v = mexicoRank(d)
  return v === 1000 ? 'Mexico!' : v > 99 ? 'Double ' + words6[v / 100] : String(v)
}
// The share of rolls that are worse than this one.
const mexicoShare = (v) =>
  sum(arr(36).map((n) => +(mexicoRank([(n % 6) + 1, Math.floor(n / 6) + 1]) < v))) / 36
const mexico = {
  init() {
    g.lives = [4, 4, 4]
    this.start(0)
  },
  start(w) {
    g.lead = w
    g.pair = [[], [], []]
    g.limit = 3
    g.phase = 'roll'
    this.pass(w)
  },
  pass(w) {
    g.turn = w
    g.used = 0
    g.auto = w ? 1100 : 0
  },
  toss() {
    const w = g.turn
    g.pair[w] = rollMany(2)
    g.by = w
    g.rolled = true
    g.used++
    g.log = ''
    if (g.used === g.limit) this.stay()
    else g.auto = w ? 1100 : 0
  },
  stay() {
    if (g.turn === g.lead) g.limit = g.used
    let w = g.turn
    do w = (w + 1) % 3
    while (!g.lives[w])
    if (w !== g.lead) return this.pass(w)
    const inPlay = arr(3).filter((p) => g.lives[p]),
      ranks = inPlay.map((p) => mexicoRank(g.pair[p])),
      low = inPlay.filter((_, k) => ranks[k] === Math.min(...ranks)),
      cost = ranks.includes(1000) ? 2 : 1
    g.auto = 0
    g.phase = 'show'
    g.low = low.length === inPlay.length ? [] : low
    g.log = g.low.length
      ? `${g.low.map((p) => cupNames[p]).join(' and ')} had the lowest roll and ${g.low.length > 1 || !g.low[0] ? 'lose' : 'loses'} ${cost === 2 ? 'two lives, because somebody rolled Mexico' : 'a life'}.`
      : 'Everybody rolled the same. Nobody loses a life.'
    for (const p of g.low) g.lives[p] = Math.max(0, g.lives[p] - cost)
  },
  // Is another roll a good idea?
  again(w) {
    const mine = mexicoRank(g.pair[w])
    // Somebody is already lower, so you are safe.
    if (g.pair.some((d, p) => p !== w && d.length && mexicoRank(d) < mine)) return false
    if (w !== g.lead) return true
    return mexicoShare(mine) < (g.used === 1 ? 0.5 : 0.65)
  },
  play(x) {
    if (x === 1) return this.toss()
    if (x === 2) return this.stay()
    if (!g.lives[0]) return finish(false, 'You are out of lives.')
    if (!g.lives[1] && !g.lives[2]) return finish(true, 'You are the last one with lives.')
    let w = g.low[0] ?? g.lead
    while (!g.lives[w]) w = (w + 1) % 3
    this.start(w)
  },
  step() {
    if (!g.used || this.again(g.turn)) this.toss()
    else this.stay()
  },
  view() {
    const show = g.phase === 'show',
      mine = !g.turn && !show && !g.end,
      seat = (w) =>
        `<div class="cupseat ${g.turn === w && !show ? 'busy' : ''}"><div class="cap">${cupNames[w]} · ${g.lives[w] ? g.lives[w] + (g.lives[w] > 1 ? ' lives' : ' life') : 'out'}</div><div class="dicerow ${w ? 'small' : ''}">${(g.pair[w].length ? [...g.pair[w]].sort((a, b) => b - a) : [0, 0]).map((n) => die(n, (w ? 'theirs ' : '') + (g.by === w && g.pair[w].length ? 'fresh ' : '') + (show && g.low.includes(w) ? 'used' : ''))).join('')}</div>${tally(g.pair[w].length ? mexicoName(g.pair[w]) : '&nbsp;')}</div>`
    return [
      `<div class="cups">${seat(1)}${seat(2)}</div>` + seat(0),
      show
        ? 'Who was lowest?'
        : mine
          ? g.used
            ? `Roll ${g.used} of ${g.limit}`
            : 'Your turn'
          : cupNames[g.turn] + ' is rolling',
      show
        ? g.log
        : !mine
          ? ''
          : g.used
            ? 'Roll again, or stay with this. A new roll replaces the old one.'
            : g.lead === 0
              ? 'You start this round. Nobody may use more rolls than you do.'
              : `You may roll up to ${g.limit === 1 ? 'once' : g.limit === 2 ? 'twice' : 'three times'}. Do not be the lowest.`,
      show
        ? action(g.lives[0] && (g.lives[1] || g.lives[2]) ? 'Next round' : 'See the result', 3)
        : mine
          ? action(g.used ? 'Roll again' : 'Roll', 1) +
            (g.used ? action('Stay with ' + mexicoName(g.pair[0]), 2, 'outline') : '')
          : '',
    ]
  },
  hint() {
    if (g.phase === 'show') return { text: 'Go on.', from: '3' }
    if (!g.used) return { text: 'Roll the two dice.', from: '1' }
    return this.again(0)
      ? {
          text:
            g.lead === 0
              ? 'Roll again. Too many rolls would beat this one.'
              : 'Roll again. You are the lowest so far, so you have nothing to lose.',
          from: '1',
        }
      : {
          text:
            g.lead === 0
              ? 'Stay. It is better than most rolls, and the others get no more tries than you took.'
              : 'Stay. Somebody is lower than you already, so you are safe.',
          from: '2',
        }
  },
}
