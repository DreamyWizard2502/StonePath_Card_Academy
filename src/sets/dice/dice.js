// Sends each call to the right dice game.
const diceGames = {
  200: pig,
  201: farkle,
  202: yacht,
  203: shut,
  204: ship,
  205: chicago,
  206: liar,
  207: pokerDice,
  208: yacht,
  209: bunco,
  210: threesGame,
  211: ceelo,
  212: boston,
  213: mexico,
}
function dice(mode, x, y) {
  const game = diceGames[id]
  if (mode === 'view') {
    const view = game.view()
    view[3] += realDice.choice()
    return view
  }
  if (mode !== 'play') return game[mode](x, y)
  g.msg = ''
  realDice.play(x, () => game.play(x, y), {
    // Under the other cups the site rolls.
    most: () => (id === 206 ? g.cups[0] : 6),
    names: id === 207 && ['9', '10', 'J', 'Q', 'K', 'A'],
  })
}
const diceHint = () => (g.auto || g.end ? null : diceGames[id].hint())
sets.dice.help = {
  hint: diceHint,
  coach: () => diceHint()?.text,
  // Liar's Dice rolls before you can say whose dice you want.
  redeal: () => id === 206 && !g.bid,
}
