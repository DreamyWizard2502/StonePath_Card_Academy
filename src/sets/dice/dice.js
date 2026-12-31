// Sends each call to the right dice game.
const diceGames = {
  200: pig,
  201: farkle,
  202: yacht,
  203: shut,
  204: ship,
  205: chicago,
  206: liar,
}
function dice(mode, x, y) {
  if (mode === 'play') g.msg = ''
  return diceGames[id][mode](x, y)
}
const diceHint = () => (g.auto || g.end ? null : diceGames[id].hint())
sets.dice.help = { hint: diceHint, coach: () => diceHint()?.text }
