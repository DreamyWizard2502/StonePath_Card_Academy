// Roll real dice at home and tap what they show. Every die of a dice or backgammon game comes from
// realDice.next(). With "My own dice" on, a move that rolls is first tried out on a copy of the
// table, only to count its dice. Then a pad asks for them, and the move is made with your numbers.
const realDice = {
  given: [],
  // While a move is tried out: how many dice it has asked for.
  trial: null,
  on: () => !!data.dice.own,
  next() {
    if (this.trial != null) return ++this.trial && 1
    return this.given.shift() ?? below(6) + 1
  },
  // How many dice would this move roll? most() can say that only some of them are yours.
  count(move, most = () => 99) {
    const table = g
    // Nothing is scored on the copy, because finish() leaves a game alone that has ended.
    g = { ...JSON.parse(JSON.stringify(g)), end: 'trial' }
    this.trial = 0
    try {
      move()
      return Math.min(this.trial, most())
    } finally {
      this.trial = null
      g = table
    }
  },
  // Make a move, asking for the dice first if there are any. names: what the six sides are called.
  play(x, move, { most, names } = {}) {
    const n = this.on() && !this.ready ? this.count(move, most) : 0
    if (n) return this.ask(x, n, names)
    const typed = (this.typing = this.given.length > 0)
    move()
    this.typing = false
    // A slip of the finger can be undone. A roll by the site cannot.
    if (typed && g.rolled) g.rolled = 'typed'
  },
  ask(x, n, names) {
    this.pad = { x, n, names, list: [], table: g }
    modal(
      n === 1 ? 'Roll your die' : `Roll your ${n} dice`,
      `Throw ${n === 1 ? 'it' : 'them'} for real, then tap what ${n === 1 ? 'it shows' : 'they show'}.${names ? ' The letters are for ordinary dice.' : ''}<span id="pad"></span>`,
      btn('Roll for me', 'realDice.done(true)'),
    )
    this.show()
  },
  show() {
    const { n, list, names = [] } = this.pad,
      face = (v, click, label) =>
        `<button class="face" aria-label="${label}" onclick="${click}" ${v ? '' : 'disabled'}>${v ? pips6[v] + (names[v - 1] ? `<small>${names[v - 1]}</small>` : '') : ''}</button>`
    $('pad').innerHTML =
      (n > 1
        ? `<span class="slots">${arr(n)
            .map((k) =>
              face(list[k], `realDice.clear(${k})`, list[k] ? 'Remove ' + list[k] : 'Empty'),
            )
            .join('')}</span>`
        : '') +
      `<span class="faces">${arr(6)
        .map((k) =>
          face(k + 1, `realDice.tap(${k + 1})`, names[k] ? k + 1 + ', ' + names[k] : String(k + 1)),
        )
        .join('')}</span>` +
      (n > 1 ? btn('Use this roll', 'realDice.done()', 'primary', list.length < n) : '')
  },
  tap(v) {
    const { n, list } = this.pad
    if (list.length < n) list.push(v)
    if (n === 1) this.done()
    else this.show()
  },
  clear(k) {
    this.pad.list.splice(k, 1)
    this.show()
  },
  done(forMe) {
    const { x, n, list, table } = this.pad
    pop.close()
    if (g !== table || (!forMe && list.length < n)) return
    this.given = forMe ? [] : [...list]
    this.ready = true
    act(x)
    this.ready = false
    this.given = []
  },
  choice: () =>
    '<div class="either" role="group" aria-label="Whose dice">' +
    ['Site dice', 'My own dice']
      .map(
        (name, k) =>
          `<button aria-pressed="${realDice.on() === !!k}" onclick="realDice.choose(${k})">${name}</button>`,
      )
      .join('') +
    '</div>',
  choose(own) {
    if (this.on() === !!own) return
    data.dice.own = !!own
    // Nothing has happened yet, so dice that were rolled for you can go back.
    if (own && !undo.length && setOf(id).help?.redeal?.()) return fresh()
    paint()
    if (own) motion.toast('Press Roll, throw your dice and tap what they show.')
  },
}
// The six sides, with pips where they are on a real die.
const pips6 = [[], [4], [2, 6], [2, 4, 6], [0, 2, 6, 8], [0, 2, 4, 6, 8], [0, 2, 3, 5, 6, 8]].map(
  (pips) =>
    `<svg viewBox="0 0 30 30" aria-hidden="true">${pips.map((p) => `<circle cx="${7 + (p % 3) * 8}" cy="${7 + Math.floor(p / 3) * 8}" r="2.9"/>`).join('')}</svg>`,
)
