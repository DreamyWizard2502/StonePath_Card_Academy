// One game on the table: dealing, moves, undo, drawing and the opponent's clock. core.js loads this
// with the first game.
let deals = 0
function fresh() {
  deals++
  g = { sel: [], msg: '' }
  if (catalog[id].set === 'cards')
    g = { ...g, d: shuffle(arr(52)), a: [], b: [], t: [], n: 0, score: 0 }
  undo = []
  info = ''
  engine()('init')
  paint()
}
function finish(win, msg) {
  if (g.end) return
  g.end = win === null ? 'Draw' : win ? 'You win' : 'Round over'
  g.result = msg
  let t = (data.stats[id] ??= { n: 0, w: 0 })
  t.n++
  if (win) t.w++
  if (win) tableCue('win')
}
// Undo steps through moves. Picking up or putting down a card is not a move.
const position = () => JSON.stringify({ ...g, sel: [], msg: '' })
// The timer of autoFinish in assist.js.
let finishing
function act(x, y) {
  if (g.end || g.auto) return
  clearTimeout(finishing)
  info = ''
  const solitaire = catalog[id].set === 'cards' && engineName(id) === 'solo',
    before = position(),
    won = solitaire && canFinish()
  engine()('play', x, y)
  // Nobody takes back a roll. Only your own, if you tapped the wrong number.
  if (g.rolled && g.rolled !== 'typed') undo = []
  else if (position() !== before) {
    undo.push(before)
    if (undo.length > 200) undo.shift()
  }
  paint()
  if (solitaire && !won && canFinish())
    motion.toast('Everything is in order. Press Finish the game and the cards go home.')
}
function back() {
  if (!undo.length) return
  clearTimeout(finishing)
  clearTimeout(turn)
  g = JSON.parse(undo.pop())
  info = ''
  paint()
}
// Put down whatever is picked up. Undo makes way for this button while something is.
function letGo() {
  if (!g.sel?.length || g.end || g.auto) return
  g.sel = []
  g.msg = ''
  tableCue('pick')
  paint()
}
// Games where a card can be picked up. The rest are played with buttons or single taps.
const draggable = [2, 3, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 21, 23, 24, 25, 26, 27, 28, 29]
// Opponents move on a timer so each step can be followed.
let turn
function schedule(rest = 0) {
  clearTimeout(turn)
  if (!g.auto || g.end) return
  const game = g,
    page = navigation
  turn = setTimeout(
    () => {
      if (g !== game || navigation !== page) return
      engine()('step')
      paint()
    },
    Math.max(g.auto, rest),
  )
}
function paint() {
  const rolled = g.rolled,
    solitaire = catalog[id].set === 'cards' && engineName(id) === 'solo'
  delete g.rolled
  data.sessions[id] = g
  save()
  let a = catalog[id],
    [stage, title, desc, buttons = '', tip = ''] = engine()('view')
  const holding = g.sel?.length && !g.end && !g.auto && /class="[^"]*\bpick\b/.test(stage)
  const live =
    (holding ? 'holding ' : '') +
    (draggable.includes(id) || setOf(id).drag ? 'drag ' : '') +
    (g.phase === 'collect' && !g.end ? 'next ' : '') +
    (g.end ? 'over' : '')
  const time = motion.paint(
    app,
    head(a.name, btn('Rules', 'showRules()')) +
      '<div class=stage data-live="' +
      live +
      '"><div class="felt ' +
      (solitaire ? 'sol' + (id === 16 ? ' wide' : '') : setOf(id).felt || '') +
      '" ' +
      mat(id) +
      '>' +
      stage +
      '</div><div class=aside><div class=eyebrow>' +
      setOf(id).categories[a.category] +
      ' · ' +
      (aid ? 'Guided practice' : 'Practice') +
      '</div><h2>' +
      (g.end || title) +
      '</h2><p>' +
      (g.end ? g.result : desc) +
      '</p>' +
      '<div class=actions>' +
      (g.end ? btn('Play again', 'fresh()', 'primary') : buttons) +
      '</div>' +
      (g.msg && !g.end ? note('At the table', g.msg) : '') +
      (!g.end && (aid || info) ? note('Coach', info || coachText() || tip || rules[id]) : '') +
      '<div class="stats actions">' +
      (!g.end
        ? btn('Hint', 'giveHint()') +
          btn(aid ? 'Hide coach' : 'Coach', 'aid=!aid;info=&quot;&quot;;paint()') +
          (holding ? btn('Unselect', 'letGo()') : btn('Undo', 'back()', 'outline', !undo.length)) +
          btn('Restart', 'restart()')
        : btn('Review lesson', 'learn(' + id + ')')) +
      '</div></div></div>',
    'game' + id + deals,
  )
  // Let coins and stones come to rest before the rival goes on.
  schedule(rolled ? motion.tumble() + 350 : time && time + g.auto * 0.7)
}
function showRules() {
  modal(catalog[id].name, rules[id])
}
function restart() {
  modal(
    'Restart this game?',
    'The current game will be replaced.',
    btn('New game', 'pop.close();fresh()', 'primary'),
  )
}
