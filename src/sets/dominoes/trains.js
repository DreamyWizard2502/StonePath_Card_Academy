// Mexican Train and Chicken Foot: three players, several rounds and the fewest pips win.
// g.h holds the hands. g.rails are the trains of you, West, East and the Mexican train, and g.open
// says whose train carries a marker. g.nodes is the chicken foot. g.need is a double that has to be
// covered before anything else happens: a train number or a node.
const foot = () => id === 108,
  riders = ['You', 'West', 'East'],
  // A double-nine box has 55 tiles.
  nineTiles = arr(10).flatMap((a) => arr(a + 1).map((b) => a * 10 + b)),
  journey = () => (foot() ? { top: 6, rounds: 7, hand: 5 } : { top: 9, rounds: 5, hand: 9 })
function dealRound() {
  const { top, hand } = journey(),
    hub = top - g.round,
    d = shuffle((foot() ? allTiles : nineTiles).filter((t) => t !== hub * 11))
  g.hub = hub
  g.h = riders.map(() => sort(d.splice(0, hand)))
  g.bone = d
  g.rails = [[], [], [], []]
  g.open = [false, false, false]
  g.nodes = [{ t: [hub, hub], up: -1 }]
  g.need = foot() ? 0 : null
  g.passes = 0
  g.drew = false
  g.log = `Round ${g.round + 1}. The double ${hub} is on the table.`
  g.turn = g.round % 3
  g.auto = g.turn ? 900 : 0
}
// Where player p may add a tile: { k: place, n: the number it has to match }.
function places28(p) {
  if (foot())
    return g.nodes.flatMap(({ t }, k) =>
      (g.need == null || g.need === k) && footRoom(g.nodes, k) > 0 ? [{ k, n: t[1] }] : [],
    )
  const ends = g.rails.map((tiles, k) => ({ k, n: railEnd(g.hub, tiles) }))
  return g.need == null ? ends.filter(({ k }) => k === p || k === 3 || g.open[k]) : [ends[g.need]]
}
const holds28 = (t, n) => halves(t).includes(n),
  goes = (p, t) => places28(p).filter(({ n }) => holds28(t, n)),
  options = (p) => g.h[p].flatMap((t) => goes(p, t).map((s) => ({ ...s, t }))),
  // The number on the double that is waiting.
  needed = () => (foot() ? g.nodes[g.need].t[1] : railEnd(g.hub, g.rails[g.need])),
  other = (t, n) => sum(halves(t)) - n

// --- Choosing a tile. The longest train your hand can build is worth keeping together.
function longest(hand, end) {
  let most = { worth: 0, tiles: [] },
    tries = 1500
  ;(function add(left, n, worth, tiles) {
    if (worth > most.worth) most = { worth, tiles }
    for (const t of left)
      if (holds28(t, n) && tries-- > 0)
        add(
          left.filter((x) => x !== t),
          other(t, n),
          worth + sum(halves(t)) + 2,
          [...tiles, t],
        )
  })(hand, end, 0, [])
  return most
}
function weigh(p, { t, k, n }) {
  const rest = g.h[p].filter((x) => x !== t),
    far = other(t, n),
    cover = rest.some((x) => holds28(x, far))
  if (!rest.length) return 1000
  if (foot()) {
    const ends = [far, ...places28(p).map((s) => s.n)]
    return (
      pipsIn([t]) * 0.6 +
      (isDouble(t) ? (cover ? 5 : 2) : 0) +
      rest.filter((x) => ends.some((e) => holds28(x, e))).length
    )
  }
  const end = k === p ? far : railEnd(g.hub, g.rails[p])
  return (
    longest(rest, end).worth * 0.7 -
    pipsIn(rest) +
    (isDouble(t) ? (cover ? 3 : -7) : 0) +
    (k === p && g.open[p] ? 4 : 0)
  )
}
function bestStop(p) {
  const list = options(p)
  return list.length ? best(shuffle(list), (m) => weigh(p, m)) : null
}

// --- Playing.
function attach(p, t, k) {
  const n = foot() ? g.nodes[k].t[1] : railEnd(g.hub, g.rails[k]),
    pair = [n, other(t, n)],
    who = riders[p]
  remove(g.h[p], t)
  g.log = `${who} played ${tileName(t)}.`
  if (foot()) {
    g.nodes.push({ t: pair, up: k })
    if (k === g.need && !footRoom(g.nodes, k)) g.need = null
    if (isPair(pair)) {
      g.need = g.nodes.length - 1
      g.log += ' Chicken foot!'
    }
  } else {
    g.rails[k].push(pair)
    g.need = isPair(pair) ? k : null
    if (k === p && g.open[p]) {
      g.open[p] = false
      g.log += p ? ' Their train is closed again.' : ' Your train is yours alone again.'
    }
  }
  g.drew = false
  g.passes = 0
  if (!g.h[p].length) return endRound(p)
  // Every tile with that number is on the table already, so nobody could ever cover the double.
  if (g.need != null && ![...g.h.flat(), ...g.bone].some((x) => holds28(x, needed()))) {
    if (foot()) g.nodes[g.need].shut = true
    g.need = null
    g.log += ` There is no ${n} left to cover it.`
  }
  // On a train, whoever plays a double has to cover it.
  if (!foot() && g.need != null) g.auto = p ? 900 : 0
  else nextUp(p)
}
function nextUp(p) {
  g.turn = (p + 1) % 3
  g.drew = false
  g.auto = g.turn ? 850 : 0
}
function drawOne(p) {
  g.h[p].push(g.bone.pop())
  g.drew = true
  g.passes = 0
  g.log = `${riders[p]} drew a tile.`
}
function skip28(p) {
  g.log = `${riders[p]} passed.`
  if (!foot()) {
    g.open[p] = true
    g.log += p ? ' Anyone may use their train now.' : ' Your train is open to everyone now.'
  }
  if (++g.passes >= 3 && !g.bone.length) endRound(-1)
  else nextUp(p)
}
function endRound(out) {
  const left = g.h.map(pipsIn)
  g.auto = 0
  left.forEach((n, p) => (g.total[p] += n))
  g.log =
    (out < 0 ? 'Nobody can play.' : `${riders[out]} went out.`) +
    ` Pips left: you ${left[0]}, West ${left[1]}, East ${left[2]}.`
  if (g.round + 1 < journey().rounds) {
    g.phase = 'next'
    return
  }
  const low = Math.min(...g.total),
    winners = g.total.filter((n) => n === low).length
  finish(
    g.total[0] > low ? false : winners > 1 ? null : true,
    `${g.log} Final score: you ${g.total[0]}, West ${g.total[1]}, East ${g.total[2]}. The lowest wins.`,
  )
}
const mayDraw = () => !g.drew && g.bone.length > 0
function trains(mode, x, y) {
  if (mode === 'init') {
    g.round = 0
    g.total = [0, 0, 0]
    dealRound()
  } else if (mode === 'step') {
    const p = g.turn,
      m = bestStop(p)
    if (m) attach(p, m.t, m.k)
    else if (mayDraw()) {
      drawOne(p)
      g.auto = 550
    } else skip28(p)
  } else if (mode === 'play') {
    g.msg = ''
    if (x === -3) {
      g.round++
      delete g.phase
      dealRound()
    } else if (x === -1) {
      drawOne(0)
      g.rolled = true
    } else if (x === -2) skip28(0)
    else {
      // A tile from the hand, then a place: 100 and up.
      const t = x >= 100 ? g.sel[0] : x,
        list = goes(0, t).map((s) => s.k),
        k = x >= 100 ? x - 100 : (y ?? (list.length === 1 ? list[0] : null))
      if (list.includes(k)) {
        attach(0, t, k)
        g.sel = []
        return
      }
      g.sel = list.length && g.sel[0] !== t ? [t] : []
      if (!list.length) {
        g.msg =
          g.need == null
            ? `The ${tileName(t)} does not match anything you may play on.`
            : `The double ${needed()} has to be covered first.`
        motion.toast(g.msg)
      }
    }
  } else return trainView()
}

// --- The table.
function trainView() {
  const mine = g.turn === 0 && !g.end && g.phase !== 'next' && !g.auto,
    can = new Set(mine ? options(0).map((m) => m.t) : []),
    chosen = new Set(g.sel.length ? goes(0, g.sel[0]).map((s) => s.k) : []),
    over = g.end || g.phase === 'next'
  const table = foot()
    ? drawFoot(g.nodes, over ? null : g.need, (i) => chosen.has(i))
    : drawRails(
        g.hub,
        ['Your train', 'West', 'East', 'Mexican'].map((name, k) => ({
          name,
          note: k === 3 ? 'For everyone' : '',
          tiles: g.rails[k],
          open: g.open[k],
          need: !over && g.need === k,
          chosen: chosen.has(k),
          busy: !over && g.turn === k && k > 0 && k < 3,
        })),
      )
  const hand = g.h[0]
    .map((t) =>
      bone(
        ...halves(t),
        'up',
        `act(${t})`,
        `${g.sel[0] === t ? 'pick ' : ''}${can.has(t) || !mine ? '' : 'dim'}`,
      ),
    )
    .join('')
  const buttons =
    g.phase === 'next'
      ? action('Next round', -3)
      : mine && !can.size
        ? mayDraw()
          ? action('Draw a tile', -1)
          : action('Pass', -2)
        : ''
  return [
    `<div class="scores crew">${riders.map((name, p) => `<div class="${g.turn === p && !over ? 'busy' : ''}">${name}<b>${g.total[p]}</b><small>${g.h[p].length} tile${g.h[p].length === 1 ? '' : 's'}</small></div>`).join('')}</div>` +
      table +
      `<div class="cap">Your tiles · ${g.bone.length} in the boneyard</div><div class="rack mine28">${hand}</div>`,
    g.phase === 'next'
      ? `Round ${g.round + 1} of ${journey().rounds} is over`
      : g.turn
        ? riders[g.turn] + ' is playing'
        : can.size
          ? 'Your turn'
          : 'No match',
    g.log +
      ' ' +
      (!mine
        ? ''
        : can.size
          ? g.need != null
            ? `The double ${needed()} ${foot() ? 'needs its toes' : 'has to be covered'} first.`
            : chosen.size > 1
              ? 'Now tap the place you want.'
              : foot()
                ? 'Tap a tile that matches an open end, or drag it there.'
                : 'Tap a tile for your own train, the Mexican train or any open one.'
          : mayDraw()
            ? 'Nothing fits, so draw one tile.'
            : 'Nothing fits, so you have to pass.'),
    buttons,
  ]
}
function trainHint() {
  if (g.auto || g.end) return null
  if (g.phase === 'next') return { text: 'Start the next round when you are ready.', from: '-3' }
  const m = bestStop(0)
  if (!m)
    return mayDraw()
      ? { text: 'Nothing you hold fits. Draw one tile.', from: '-1' }
      : {
          text: foot()
            ? 'Nothing fits and you have drawn already, so pass.'
            : 'Nothing fits, so pass. Your train stays open until you play on it again.',
          from: '-2',
        }
  const pair = isDouble(m.t),
    where = foot()
      ? `on the ${m.n}`
      : m.k === 3
        ? 'on the Mexican train'
        : m.k
          ? `on the train of ${riders[m.k]}`
          : 'on your own train'
  let why
  if (g.h[0].length === 1) why = 'It is your last tile.'
  else if (g.need != null) why = `It covers the double ${needed()}.`
  else if (foot())
    why = pair
      ? 'A double makes everybody stop and fill its toes.'
      : 'Get rid of heavy tiles while you can.'
  else if (pair) why = 'You can cover the double yourself right away.'
  else if (m.k) why = 'It does not belong to the longest train in your hand, so spend it here.'
  else if (g.open[0]) why = 'It closes your train to the others.'
  else why = 'It is the next stop on the longest train in your hand.'
  if (pair && g.need == null && !foot() && !g.h[0].some((t) => t !== m.t && holds28(t, m.n)))
    why = 'You cannot cover it yet, but nothing else is better.'
  return {
    text: `Play the ${tileName(m.t)} ${where}. ${why}`,
    from: String(m.t),
    to: `[data-end="${m.k}"]`,
  }
}
// These two share the box with the line games. Each asks its own half for help.
const lineHelp = sets.dominoes.help
sets.dominoes.help = {
  hint: () => (id > 106 ? trainHint() : lineHelp.hint()),
  coach: () => sets.dominoes.help.hint()?.text,
  targets(card) {
    if (id < 107) return lineHelp.targets(card)
    const t = moveOf(card)?.[0]
    if (g.auto || t == null) return []
    return goes(0, t).flatMap(({ k }) =>
      [...document.querySelectorAll(`[data-live] [data-end="${k}"]`)].map((el) => ({
        el,
        run: () => act(t, k),
      })),
    )
  },
}
