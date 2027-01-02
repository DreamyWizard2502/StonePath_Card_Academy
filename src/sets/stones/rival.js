// Two rivals for mancala. Normal looks a few stones ahead like the other games. Impossible lives in
// perfect.js and thinks in the background, starting while your stones are still falling.
{
  const game = duels[500]
  let mind = null,
    asked = {},
    count = 0
  const wake = () => {
    mind = new Worker('sets/stones/perfect.js' + version)
    mind.onmessage = ({ data: { key, pit } }) => {
      if (key === asked.key) asked.m = { t: 7 + pit }
    }
    mind.onerror = () => (asked.lost = true)
  }
  const ponder = () => {
    if (!g.hard || !g.s.t || g.s.rest) return
    asked = { s: g.s, key: ++count, since: performance.now() }
    try {
      if (!mind) wake()
      const stones = g.s.p.map((pit) => pit.length)
      mind.postMessage({
        key: count,
        pits: [...stones.slice(7, 13), ...stones.slice(0, 6)],
        ms: 12000,
      })
    } catch {
      asked.lost = true
    }
  }
  game.rival = {
    // A new game keeps the choices of the last one. Starting is worth eight stones, and the
    // impossible rival takes them unless you ask to start.
    begin() {
      const { hard, mine } = data.sessions[id] || {}
      Object.assign(g, { hard: !!hard, mine: !!mine })
      if (!hard || mine) return
      g.s.t = 1
      g.auto = 900
      ponder()
    },
    ponder,
    // Returns nothing while the answer is on its way.
    move() {
      if (!g.hard || g.s.rest) return think(g.s, game.level)
      if (asked.s !== g.s) ponder()
      if (asked.m) return asked.m
      // No worker, or a very slow one: look ahead here instead.
      if (asked.lost || performance.now() - asked.since > 20000)
        return think(g.s, { ms: 700, depth: 30 })
    },
    buttons: () =>
      '<div class="rivals" role="group" aria-label="Your rival">' +
      ['Normal', 'Impossible']
        .map(
          (name, k) =>
            `<button aria-pressed="${!!g.hard === !!k}" onclick="chooseRival(${k})">${name}</button>`,
        )
        .join('') +
      '</div>' +
      (g.hard && !undo.length && !g.s.p[6].length
        ? btn(g.mine ? 'Let your rival start' : 'Start yourself', 'swapStart()')
        : ''),
  }
}
function chooseRival(hard, sure) {
  if (!!g.hard === !!hard) return
  if (!sure && undo.length)
    return modal(
      hard ? 'Play the impossible rival?' : 'Play the normal rival?',
      'This starts a new game.',
      btn('New game', `pop.close();chooseRival(${hard},true)`, 'primary'),
    )
  g.hard = !!hard
  fresh()
}
function swapStart() {
  g.mine = !g.mine
  fresh()
}
