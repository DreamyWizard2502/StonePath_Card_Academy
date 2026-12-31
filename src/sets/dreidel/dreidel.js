// Dreidel for four. g.pot is the middle, g.purse what each player holds.
const letters = [
    ['נ', 'Nun', 'nothing happens'],
    ['ג', 'Gimel', 'takes the whole pot'],
    ['ה', 'Hei', 'takes half the pot'],
    ['ש', 'Shin', 'puts one in'],
  ],
  spinners = ['You', 'Dov', 'Mira', 'Leah']
const top4 = (n, look = '', tap = '') =>
  `<${tap ? 'button' : 'span'} class="die dreidel ${look}" ${tap ? `onclick="${tap}"` : 'role="img"'} aria-label="${n == null ? 'The dreidel' : letters[n][1]}"><b>${n == null ? '✡\uFE0E' : letters[n][0]}</b></${tap ? 'button' : 'span'}>`
const heap4 = (n) => '<span class="coins">' + '<i></i>'.repeat(Math.min(n, 24)) + '</span>'
function ante() {
  g.purse = g.purse.map((n) => (n > 0 ? n - 1 : n < 0 ? n : -1))
  g.pot += g.purse.filter((n) => n >= 0).length
}
function spin(w) {
  const n = below(4)
  g.face = n
  g.rolled = true
  const [, name, what] = letters[n]
  let say = w ? what : what.replace('takes', 'take').replace('puts', 'put')
  if (n === 1) {
    g.purse[w] += g.pot
    g.pot = 0
  } else if (n === 2) {
    const half = Math.ceil(g.pot / 2)
    g.purse[w] += half
    g.pot -= half
  } else if (n === 3) {
    if (g.purse[w]) {
      g.purse[w]--
      g.pot++
    } else {
      g.purse[w] = -1
      say = w ? 'has none to put in and is out' : 'have none to put in, so you are out'
    }
  }
  g.log = `${spinners[w]} spun ${name}: ${n ? (w ? 'they ' : 'you ').replace('they ', spinners[w] + ' ') : ''}${say}.`
  const left = () => arr(4).filter((p) => g.purse[p] >= 0)
  if (!g.pot && left().length > 1) ante()
  // A player with a negative purse is out of the game.
  let next = w
  do {
    next = (next + 1) % 4
    if (!next) g.round++
  } while (g.purse[next] < 0 && next !== w)
  const holders = left()
  if (g.round > 10 || holders.length < 2 || g.purse[0] < 0) {
    const top = Math.max(...g.purse),
      winners = arr(4).filter((p) => g.purse[p] === top)
    g.auto = 0
    return finish(
      winners.includes(0) ? (winners.length > 1 ? null : true) : false,
      `${g.purse[0] < 0 ? 'You ran out of coins.' : `You finished with ${g.purse[0]}.`} ${winners.includes(0) ? '' : `${winners.map((p) => spinners[p]).join(' and ')} had the most, ${top}.`}`,
    )
  }
  g.turn = next
  g.auto = next ? 1150 : 0
}
function dreidel(mode) {
  if (mode === 'init')
    Object.assign(g, { purse: [9, 9, 9, 9], pot: 4, turn: 0, round: 1, face: null })
  else if (mode === 'play') spin(0)
  else if (mode === 'step') spin(g.turn)
  else
    return [
      `<div class="purses">${spinners.map((name, p) => `<div class="${g.turn === p && !g.end ? 'busy' : ''}"><div class="cap">${name} · ${g.purse[p] < 0 ? 'out' : g.purse[p]}</div>${heap4(Math.max(0, g.purse[p]))}</div>`).join('')}</div>` +
        `<div class="spinrow">${top4(g.face, 'fresh')}</div>` +
        `<div class="potrow"><div class="cap">In the pot · ${g.pot}</div>${heap4(g.pot)}</div>`,
      g.turn ? spinners[g.turn] + ' is spinning' : 'Your spin',
      (g.log || 'Everyone has put one coin in the pot.') + ` Round ${Math.min(10, g.round)} of 10.`,
      g.turn ? '' : action('Spin', 1),
    ]
}
sets.dreidel.help = {
  hint: () => ({
    text: `Spin. One time in four you win all ${g.pot} in the pot, and one time in four you put one in.`,
    from: '1',
  }),
  coach: () => 'Dreidel is all luck. Each letter comes up one time in four.',
}
