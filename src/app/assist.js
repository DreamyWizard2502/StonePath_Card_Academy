// Connects a table to motion.js: hints, legal drops, double taps and why a piece is dimmed.
// Each set fills in sets.<name>.help. Moves are found by reading the act(x,y) on a control.
const moveOf = (el) => {
  const m = /act\((-?\d+)(?:,(-?\d+))?\)/.exec(el?.getAttribute('onclick') || '')
  return m && [Number(m[1]), Number(m[2] || 0)]
}
const spot = (key) => {
  if (key == null) return null
  const el = document.querySelector(
    '[data-live] ' + ('.['.includes(key[0]) ? key : '[onclick="act(' + key + ')"]'),
  )
  // Point at the top card of a pile, or at the pile itself while it is empty.
  return (key === pile && [...el.querySelectorAll('.card')].pop()) || el
}
const pile = '[data-drop]'
const help = () => setOf(id).help || {}
const coachText = () => help().coach?.() || ''
function giveHint(auto) {
  // A set may need to think. Work in slices so the table stays responsive.
  const busy = help().thinking?.()
  if (busy) {
    const deal = g
    if (busy.slow) motion.toast('Thinking it through…', true)
    setTimeout(() => {
      if (g === deal && document.querySelector('[data-live]:not([data-live~="lesson"])'))
        giveHint(auto)
    })
    return
  }
  const h = !g.auto && help().hint()
  if (!h) return
  motion.hint({
    text: (auto ? 'Need a nudge? ' : '') + h.text,
    from: [h.from].flat().map(spot),
    to: spot(h.to),
  })
}
// motion.js looks these up on window. Returning null means "drop it anywhere off your hand".
function dropTargets(card) {
  return help().targets?.(card) ?? null
}
function autoMove(card) {
  return !!help().double?.(card)
}
function whyNot(card) {
  return help().why?.(card) || ''
}
// Play out a won solitaire. Any other move, undo, new deal or page stops it where it is.
function autoFinish() {
  clearTimeout(finishing)
  if (!canFinish()) return
  g.sel = []
  g.msg = ''
  undo.push(position())
  const game = g,
    page = navigation
  function step() {
    if (g !== game || navigation !== page || !canFinish()) return
    sendHome()
    paint()
    finishing = setTimeout(step, 105)
  }
  step()
}
