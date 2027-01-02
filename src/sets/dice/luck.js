// Games of nerve: Pig, Farkle, Chicago and Liar's Dice.
// g.rolled asks the core for a dice animation and stops Undo from taking the roll back.
const pig = {
  init() {
    g.score = [0, 0]
    g.pot = 0
    g.turn = 0
    g.die = 0
  },
  throwOne() {
    g.die = roll()
    g.by = g.turn
    g.rolled = true
    const name = g.turn ? 'Your rival' : 'You'
    if (g.die > 1) {
      g.pot += g.die
      g.log = `${name} rolled a ${words6[g.die]}.`
    } else {
      g.log = `${name} rolled a one and ${g.turn ? 'loses' : 'lose'} ${g.pot ? 'the ' + g.pot + ' points' : 'the turn'}.`
      // Leave the one on the table until you have seen it.
      if (g.turn) this.pass()
      else {
        g.pot = 0
        g.bust = true
      }
    }
  },
  hold() {
    g.score[g.turn] += g.pot
    g.log = `${g.turn ? 'Your rival' : 'You'} banked ${g.pot}.`
    if (g.score[g.turn] >= 100)
      return finish(!g.turn, `Final score: you ${g.score[0]}, rival ${g.score[1]}.`)
    this.pass()
  },
  pass() {
    g.pot = 0
    delete g.bust
    g.turn = 1 - g.turn
    g.auto = g.turn ? 1100 : 0
  },
  // Twenty is where one more roll stops paying. Near the end, race.
  enough(w) {
    const mine = g.score[w],
      theirs = g.score[1 - w]
    return mine + g.pot >= 100 || g.pot >= (theirs > 78 || mine > 78 ? 100 - mine : 20)
  },
  play(x) {
    if (x === 3) {
      g.log = 'Your rival’s turn.'
      this.pass()
    } else if (x === 1) this.throwOne()
    else if (g.pot) this.hold()
  },
  step() {
    g.auto = 850
    if (g.pot && this.enough(1)) this.hold()
    else this.throwOne()
  },
  view() {
    return [
      scoreline([
        ['You', g.score[0]],
        ['Rival', g.score[1]],
      ]) +
        diceRow(g.die ? die(g.die, 'fresh huge' + (g.by ? ' theirs' : '')) : die(6, 'huge')) +
        tally(`This turn <b>${g.pot}</b>`),
      g.bust ? 'You rolled a one' : g.turn ? 'Your rival is rolling' : 'Roll or hold?',
      (g.log || 'Every roll adds to your turn, but a one wipes it out.') + ' First to 100.',
      g.turn
        ? ''
        : g.bust
          ? action('Pass the die', 3)
          : action('Roll', 1) + action('Hold ' + g.pot, 2, 'outline', !g.pot),
    ]
  },
  hint() {
    if (g.bust) return { text: 'A one ends your turn. Pass the die.', from: '3' }
    if (g.pot && this.enough(0))
      return {
        text:
          g.score[0] + g.pot >= 100
            ? 'Hold. That is enough to win.'
            : `Hold. With ${g.pot} at stake, a one now costs more than another roll is worth.`,
        from: '2',
      }
    return {
      text:
        g.pot >= 20
          ? 'Keep rolling. Someone is close to 100, so playing safe is too slow.'
          : 'Roll. Five times out of six you gain, and there is little to lose yet.',
      from: '1',
    }
  },
}

// What a set of dice scores in Farkle, or 0 unless every die in it helps.
function farkleScore(list) {
  const n = arr(7).map((v) => list.filter((d) => d === v).length)
  if (list.length === 6) {
    if (n.slice(1).every((c) => c === 1)) return 1500
    if (n.every((c) => c % 2 === 0) && !n.includes(6)) return 1500
  }
  let total = 0
  for (let v = 1; v < 7; v++) {
    if (n[v] >= 3) total += (v === 1 ? 1000 : v * 100) * 2 ** (n[v] - 3)
    else if (n[v]) {
      if (v !== 1 && v !== 5) return 0
      total += n[v] * (v === 1 ? 100 : 50)
    }
  }
  return total
}
const choices = (n) => arr(2 ** n - 1).map((m) => arr(n).filter((i) => ((m + 1) >> i) & 1))
// How much is worth risking with this many dice left, and what having them is worth.
const dare = [0, 300, 250, 400, 1000, 2500, 9e9],
  promise = [550, -60, -60, 0, 90, 260]
const farkle = {
  goal: 5000,
  init() {
    g.score = [0, 0]
    g.turn = 0
    this.pass(0)
  },
  pass(w) {
    g.turn = w
    g.pot = 0
    g.left = 6
    g.dice = []
    g.auto = w ? 1100 : 0
  },
  throwAll() {
    g.dice = rollMany(g.left)
    g.sel = []
    g.rolled = true
    if (!choices(g.left).some((c) => farkleScore(c.map((i) => g.dice[i])))) g.bust = true
  },
  keep(list) {
    g.pot += farkleScore(list.map((i) => g.dice[i]))
    g.left = g.left - list.length || 6
    g.dice = []
    g.sel = []
  },
  bank() {
    g.score[g.turn] += g.pot
    g.log = `${g.turn ? 'Your rival' : 'You'} banked ${g.pot.toLocaleString('en-US')}.`
    if (g.score[g.turn] >= this.goal)
      return finish(!g.turn, `Final score: you ${g.score[0]}, rival ${g.score[1]}.`)
    this.pass(1 - g.turn)
  },
  play(x) {
    if (x < 10) {
      g.sel = g.sel.includes(x) ? g.sel.filter((i) => i !== x) : [...g.sel, x]
      return
    }
    if (x === 12) {
      g.log = `No scoring dice. ${g.pot ? 'You lose ' + g.pot + '.' : ''}`
      delete g.bust
      return this.pass(1)
    }
    g.log = ''
    if (g.dice.length) this.keep(g.sel)
    if (x === 11) this.bank()
    else this.throwAll()
  },
  // The set of dice to keep that leaves the best position.
  best() {
    return best(
      choices(g.dice.length).filter((c) => farkleScore(c.map((i) => g.dice[i]))),
      (c) => {
        const n = farkleScore(c.map((i) => g.dice[i])),
          left = g.left - c.length
        return g.pot + n >= dare[left || 6] ? n : n + promise[left]
      },
    )
  },
  stop(w, pot, left) {
    return g.score[w] + pot >= this.goal || (pot >= dare[left] && g.score[1 - w] < this.goal - 600)
  },
  step() {
    g.auto = 900
    if (g.bust) {
      delete g.bust
      g.log = 'Your rival rolled nothing that scores.'
      return this.pass(0)
    }
    if (!g.dice.length) {
      if (g.pot && this.stop(1, g.pot, g.left)) return this.bank()
      return this.throwAll()
    }
    if (!g.sel.length) g.sel = this.best()
    else this.keep(g.sel)
  },
  view() {
    const gain = farkleScore(g.sel.map((i) => g.dice[i])),
      pot = g.pot + gain,
      left = g.left - g.sel.length || 6,
      mine = !g.turn
    const row = g.dice.length
      ? g.dice
          .map((n, i) =>
            die(
              n,
              (g.sel.includes(i) ? 'held ' : '') +
                (g.sel.length ? '' : 'fresh') +
                (mine ? '' : ' theirs'),
              mine && !g.bust ? `act(${i})` : '',
              'Die ' + (i + 1),
            ),
          )
          .join('')
      : arr(g.left)
          .map(() => die(0))
          .join('')
    return [
      scoreline([
        ['You', g.score[0]],
        ['Rival', g.score[1]],
      ]) +
        diceRow(row) +
        tally(`This turn <b>${pot.toLocaleString('en-US')}</b>`),
      g.bust
        ? 'Farkle!'
        : mine
          ? g.dice.length
            ? 'Set dice aside'
            : 'Your roll'
          : 'Your rival is rolling',
      g.bust
        ? `Nothing here scores, so ${mine ? 'you lose' : 'they lose'} this turn’s points.`
        : mine && g.dice.length
          ? g.sel.length && !gain
            ? 'One of those does not score. Ones, fives and three of a kind do.'
            : 'Tap the dice that score, then roll the rest or bank.'
          : (g.log || 'Ones, fives and three of a kind score.') + ' First to 5,000.',
      !mine
        ? ''
        : g.bust
          ? action('End turn', 12)
          : !g.dice.length
            ? action(rollLabel(g.left), 10) + (g.pot ? action('Bank ' + pot, 11, 'outline') : '')
            : action(`Roll ${left} more`, 10, 'primary', !gain) +
              action('Bank ' + pot, 11, 'outline', !gain),
    ]
  },
  hint() {
    if (g.bust) return { text: 'Nothing scores. It happens. End the turn.', from: '12' }
    if (!g.dice.length)
      return { text: `Roll. With ${g.left} dice something usually scores.`, from: '10' }
    const want = this.best(),
      set = want.map((i) => g.dice[i]),
      same = want.length === g.sel.length && want.every((i) => g.sel.includes(i)),
      pot = g.pot + farkleScore(set),
      left = g.left - want.length || 6
    if (!same)
      return {
        text: `Keep ${set.map((n) => words6[n]).join(', ')}. That is worth ${farkleScore(set)}.`,
        from: want
          .filter((i) => !g.sel.includes(i))
          .map(String)
          .concat(g.sel.filter((i) => !want.includes(i)).map(String)),
      }
    return this.stop(0, pot, left)
      ? {
          text: `Bank ${pot}. Rolling ${left} dice risks more than it is likely to add.`,
          from: '11',
        }
      : { text: `Roll again. ${left} dice give you a good chance to add more.`, from: '10' }
  },
}

const chicago = {
  init() {
    g.score = [0, 0]
    g.aim = 2
    g.pair = [[], []]
  },
  toss(w) {
    g.pair[w] = rollMany(2)
    g.rolled = true
    if (sum(g.pair[w]) === g.aim) g.score[w] += g.aim
  },
  play() {
    if (g.pair[1].length) {
      if (g.aim === 12) {
        const [a, b] = g.score
        return finish(a === b ? null : a > b, `Final score: you ${a}, rival ${b}.`)
      }
      g.aim++
      g.pair = [[], []]
    }
    this.toss(0)
    g.auto = 900
  },
  step() {
    g.auto = 0
    this.toss(1)
  },
  view() {
    const row = (w) =>
        diceRow(
          (g.pair[w].length ? g.pair[w] : [0, 0])
            .map((n) =>
              die(
                n,
                (w ? 'theirs ' : '') +
                  (g.auto || !g.pair[w].length ? (w ? '' : 'fresh') : w ? 'fresh' : ''),
              ),
            )
            .join(''),
        ),
      say = (w) => (g.pair[w].length ? sum(g.pair[w]) : '–'),
      done = g.pair[1].length
    return [
      scoreline([
        ['You', g.score[0]],
        ['Target', g.aim],
        ['Rival', g.score[1]],
      ]) +
        `<div class="versus"><div><div class="cap">You · ${say(0)}</div>${row(0)}</div><div><div class="cap">Rival · ${say(1)}</div>${row(1)}</div></div>`,
      'Round ' + (g.aim - 1) + ' of 11',
      done
        ? [0, 1].some((w) => sum(g.pair[w]) === g.aim)
          ? `${sum(g.pair[0]) === g.aim ? 'You' : 'Your rival'} hit ${g.aim}${g.pair.every((p) => sum(p) === g.aim) ? ', and so did your rival' : ''}.`
          : `Nobody rolled ${g.aim}.`
        : `Roll exactly ${g.aim} with two dice to score ${g.aim} points.`,
      g.auto
        ? ''
        : action(
            done ? (g.aim === 12 ? 'See the result' : 'Next round: ' + (g.aim + 1)) : 'Roll',
            1,
          ),
    ]
  },
  hint() {
    const ways = 6 - Math.abs(7 - g.aim)
    return {
      text: `Just roll. ${g.aim} comes up ${ways} time${ways > 1 ? 's' : ''} in 36, and nothing you do changes that.`,
      from: '1',
    }
  },
}

// --- Liar's Dice. A bid is { q: how many, f: which number, w: who said it }.
const cupNames = ['You', 'Ana', 'Ben']
const chance = (need, n) => {
  // The chance of at least need out of n dice, each matching one time in three.
  if (need <= 0) return 1
  let p = 0
  for (let k = need; k <= n; k++) {
    let ways = 1
    for (let j = 0; j < k; j++) ways = (ways * (n - j)) / (j + 1)
    p += ways * (1 / 3) ** k * (2 / 3) ** (n - k)
  }
  return p
}
const liar = {
  init() {
    g.cups = [5, 5, 5]
    if (!realDice.on()) return this.shake(0)
    // Wait until you have real dice in hand.
    g.dice = [[], [], []]
    g.turn = 0
    g.phase = 'wait'
  },
  shake(starter) {
    g.dice = g.cups.map((n) => sort(rollMany(n)))
    g.bid = null
    g.turn = starter
    g.phase = 'bid'
    g.rolled = true
    g.sel = []
    g.auto = starter ? 1300 : 0
  },
  holds: (w, f) => g.dice[w].filter((d) => d === f || d === 1).length,
  // How likely a bid is to be true, judged from one player's own cup.
  belief(w, q, f) {
    return chance(q - this.holds(w, f), sum(g.cups) - g.cups[w])
  },
  higher: (q, f) => !g.bid || q > g.bid.q || (q === g.bid.q && f > g.bid.f),
  options() {
    const list = [],
      from = g.bid?.q || 1
    for (let q = from; q <= Math.min(from + 2, sum(g.cups)); q++)
      for (let f = 2; f < 7; f++) if (this.higher(q, f)) list.push({ q, f })
    return list
  },
  choose(w, nerve = 0) {
    const list = this.options(),
      trust = g.bid ? this.belief(w, g.bid.q, g.bid.f) : 1,
      // Prefer the highest bid that is still likely, which leaves the least room to others.
      bid =
        list.length &&
        best(list, (o) => {
          const p = this.belief(w, o.q, o.f)
          return p > 0.55 - nerve ? 1 + o.q * 0.2 + p * 0.4 : p
        })
    if (g.bid && (!bid || (trust < 0.36 && 1 - trust > this.belief(w, bid.q, bid.f)))) return null
    return bid
  },
  say: (q, f) => `${q} ${words6[f]}${q > 1 ? (f === 6 ? 'es' : 's') : ''}`,
  bids(w, { q, f }) {
    g.bid = { q, f, w }
    g.log = `${cupNames[w]} bid ${this.say(q, f)}.`
    g.sel = []
    this.next(w)
  },
  next(w) {
    do w = (w + 1) % 3
    while (!g.cups[w])
    g.turn = w
    g.auto = w ? 1300 : 0
  },
  challenge(w) {
    const { q, f } = g.bid,
      found = g.dice.flat().filter((d) => d === f || d === 1).length,
      loser = found >= q ? w : g.bid.w
    g.log = `${cupNames[w]} challenged ${this.say(q, f)}. There ${found === 1 ? 'is' : 'are'} ${found}. ${loser ? cupNames[loser] + ' loses' : 'You lose'} a die.`
    g.loser = loser
    g.phase = 'show'
    g.auto = 0
    g.rolled = true
  },
  play(x) {
    if (g.phase === 'wait') return this.shake(0)
    if (x === 3) {
      g.cups[g.loser]--
      if (!g.cups[0]) return finish(false, 'You ran out of dice.')
      if (g.cups.filter((n) => n).length === 1)
        return finish(true, 'You are the last one with dice.')
      let w = g.loser
      while (!g.cups[w]) w = (w + 1) % 3
      return this.shake(w)
    }
    if (x === 2) return this.challenge(0)
    const [q, f] = this.draft()
    if (x === 1) this.bids(0, { q, f })
    // Changing the draft lives in g.sel, so it does not count as a move.
    else if (x > 20) g.sel = [q, x - 20]
    else if (x === 10 || x === 11)
      g.sel = [Math.min(sum(g.cups), Math.max(1, q + (x === 11 ? 1 : -1))), f]
  },
  draft() {
    if (g.sel.length) return g.sel
    const o = this.options()[0]
    return o ? [o.q, o.f] : [g.bid.q, g.bid.f]
  },
  step() {
    const w = g.turn,
      bid = this.choose(w, below(10) < 2 ? 0.25 : 0)
    g.auto = 0
    if (bid) this.bids(w, bid)
    else this.challenge(w)
  },
  view() {
    if (g.phase === 'wait')
      return [
        scoreline(cupNames.map((name) => [name, 5])) +
          diceRow(
            arr(5)
              .map(() => die(0))
              .join(''),
          ) +
          tally('Ready?'),
        'Five dice each',
        'Roll your five under a cup or behind your hand. Ana and Ben roll theirs.',
        action('Shake the cups', 3),
      ]
    const show = g.phase === 'show' || g.end,
      hit = (d) => show && g.bid && (d === g.bid.f || d === 1),
      cup = (w) =>
        `<div class="cupseat ${g.turn === w && !show ? 'busy' : ''}"><div class="cap">${cupNames[w]} · ${g.cups[w]}</div><div class="dicerow ${w ? 'small' : ''}">${g.dice[w].map((d) => die(w && !show ? 0 : d, `${w ? 'theirs ' : ''}${hit(d) ? 'held ' : ''}${w ? '' : g.bid ? '' : 'fresh'}`)).join('')}</div></div>`,
      [q, f] = this.draft(),
      mine = !g.turn && !show && !g.auto,
      ok = this.higher(q, f)
    return [
      `<div class="cups">${cup(1)}${cup(2)}</div>` +
        `<div class="bidnow">${g.bid ? `<span>${cupNames[g.bid.w]} bid</span> <b>${g.bid.q} ×</b> ${die(g.bid.f, 'mini')}` : '<span>No bid yet</span>'}</div>` +
        cup(0) +
        (mine
          ? `<div class="bidder"><div>${btn('−', 'act(10)', 'step', q < 2)}<b aria-live="polite">${q} ×</b>${btn('+', 'act(11)', 'step', q >= sum(g.cups))}</div><div>${[2, 3, 4, 5, 6].map((n) => die(n, 'mini' + (n === f ? ' held' : ''), `act(${20 + n})`, 'Bid on')).join('')}</div></div>`
          : ''),
      show ? 'Cups up' : mine ? 'Your bid' : cupNames[g.turn] + ' is thinking',
      (g.log ? g.log + ' ' : '') +
        (mine
          ? g.bid
            ? 'Bid higher, or challenge. Ones are wild.'
            : `There are ${sum(g.cups)} dice in play. Ones are wild.`
          : ''),
      show
        ? action('Next round', 3)
        : mine
          ? action('Bid ' + this.say(q, f), 1, 'primary', !ok) +
            (g.bid ? action('Challenge', 2, 'outline') : '')
          : '',
    ]
  },
  hint() {
    if (g.phase === 'wait') return { text: 'Shake the cups to begin.', from: '3' }
    if (g.phase === 'show') return { text: 'Shake the cups for the next round.', from: '3' }
    const bid = this.choose(0)
    if (!bid)
      return {
        text: `Challenge. From your dice, ${this.say(g.bid.q, g.bid.f)} is true only about ${Math.round(this.belief(0, g.bid.q, g.bid.f) * 100)} times in 100.`,
        from: '2',
      }
    const mine = this.holds(0, bid.f)
    return {
      text: `Bid ${this.say(bid.q, bid.f)}. You hold ${mine} counting ones, and about a third of the other ${sum(g.cups) - g.cups[0]} dice will help.`,
      from:
        this.draft()[1] !== bid.f
          ? String(20 + bid.f)
          : this.draft()[0] < bid.q
            ? '11'
            : this.draft()[0] > bid.q
              ? '10'
              : '1',
    }
  },
}
