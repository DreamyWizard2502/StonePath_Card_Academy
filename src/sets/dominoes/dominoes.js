// The domino games played on one line. g.h holds the hands and yours is first. g.root is the first tile and
// g.arms are the lines growing from it: right, left, and up and down from a spinner. A tile in an
// arm is [near half, far half].
// What sets each game apart: tiles in a hand, tiles that stay in the boneyard (none may be drawn
// with keep 28), points to play for, and how a tile scores.
const manners = {
    100: {},
    101: { keep: 28 },
    102: { target: 100 },
    103: { keep: 28 },
    104: { keep: 2 },
    105: { keep: 2, hand: 6, target: 15 },
    106: { keep: 28, target: 61 },
  },
  manner = () => ({ hand: 7, keep: 0, target: 0, ...manners[id] }),
  matador = () => id === 104,
  bergen = () => id === 105,
  threes = () => id === 106,
  fives = () => id === 102,
  partners = () => id === 103,
  seatNames = () => (partners() ? ['You', 'West', 'North', 'East'] : ['You', 'Rival']),
  sideAt = (p) => (partners() ? p % 2 : p),
  firstDouble = () => fives() && g.root && g.root[0] === g.root[1]
// The number showing at the end of each arm, or null where nothing may be added.
function openEnds() {
  if (!g.root) return []
  return g.arms.map((arm, k) => {
    if (arm.length) return last(arm)[1]
    if (k < 2) return g.root[k ? 0 : 1]
    return firstDouble() && g.arms[0].length && g.arms[1].length ? g.root[0] : null
  })
}
// Where a tile may go. The first tile of the deal has only one place.
function fits(t) {
  if (!g.root) return g.must == null || g.must === t ? [0] : []
  const ends = openEnds(),
    list = arr(4).filter((k) => ends[k] != null && nearHalves(t, ends[k]).length)
  // Both sides of a lone double are the same place.
  return g.root[0] === g.root[1] && !g.arms[0].length && !g.arms[1].length ? list.slice(0, 1) : list
}
// Matador: touching halves make seven, and a matador (any seven, or 0-0) goes anywhere.
const isMatador = (t) => t === 0 || sum(halves(t)) === 7
// Which halves of a tile may touch an end.
function nearHalves(t, end) {
  const [a, b] = halves(t)
  if (!matador()) return end === a ? [a] : end === b ? [b] : []
  return [...new Set([a, b])].filter((n) => isMatador(t) || n + end === 7)
}
const matchesIn = (hand) => hand.filter((t) => fits(t).length)
// Bergen: two points when both ends are the same, three when one of them is a double as well.
function headers() {
  const ends = openEnds(),
    double = [0, 1].some((k) => {
      const [a, b] = g.arms[k].length ? last(g.arms[k]) : g.root
      return a === b
    }),
    alone = !g.arms[0].length && !g.arms[1].length
  return ends[0] !== ends[1] ? 0 : double && !alone ? 3 : 2
}
// What the table is worth to whoever just played. p matters only near the end of a game.
function gainFor(p) {
  if (bergen()) return headers()
  const n = fives() || threes() ? endTotal() : 0
  if (fives()) return n % 5 ? 0 : n
  const points = (n % 5 ? 0 : n / 5) + (n % 3 ? 0 : n / 3)
  return g.score[p] + points > manner().target ? 0 : points
}
// All Fives: the total of the open ends. A double counts both halves.
function endTotal() {
  const [a, b] = g.root,
    twin = a === b
  let n = 0
  g.arms.forEach((arm, k) => {
    if (arm.length) n += last(arm)[0] === last(arm)[1] ? 2 * last(arm)[1] : last(arm)[1]
    else if (k < 2 && !twin) n += g.root[k ? 0 : 1]
  })
  return n + (twin && !(g.arms[0].length && g.arms[1].length) ? 2 * a : 0)
}
function lay(t, k, near) {
  const [a, b] = halves(t)
  if (!g.root) {
    g.root = [a, b]
    g.arms = [[], [], [], []]
    return
  }
  near ??= nearHalves(t, openEnds()[k])[0]
  g.arms[k].push(near === a ? [a, b] : [b, a])
  // The first double becomes the spinner, so measure every arm from it instead.
  if (fives() && a === b && !firstDouble()) {
    const line = [...g.arms[1].map(([x, y]) => [y, x]).reverse(), g.root, ...g.arms[0]],
      at = line.findIndex(([x, y]) => x === y)
    g.root = line[at]
    g.arms = [
      line.slice(at + 1),
      line
        .slice(0, at)
        .reverse()
        .map(([x, y]) => [y, x]),
      [],
      [],
    ]
  }
}
const five = (n) => Math.round(n / 5) * 5
function dealHand(starter) {
  const d = shuffle([...allTiles]),
    n = seatNames().length
  g.h = arr(n).map(() => sort(d.splice(0, manner().hand)))
  g.bone = d
  g.root = null
  g.arms = [[], [], [], []]
  g.passes = 0
  g.must = null
  g.log = ''
  if (starter == null) {
    // The highest double leads, or the heaviest tile. In Bergen it is the lowest.
    const way = bergen() ? -1 : 1,
      lead = best(g.h.flat(), (t) => way * pipsIn([t]) + (isDouble(t) ? 100 : 0))
    g.must = lead
    starter = g.h.findIndex((h) => h.includes(lead))
    g.log = `The ${tileName(lead)} starts.`
  }
  g.lead = g.turn = starter
  g.auto = starter ? 900 : 0
}
function endHand() {
  const left = g.h.map(pipsIn),
    out = g.h.findIndex((h) => !h.length),
    team = [0, 1].map((s) => sum(left.filter((_, p) => sideAt(p) === s))),
    won = out >= 0 ? sideAt(out) : team[0] === team[1] ? -1 : +(team[1] < team[0]),
    us = partners() ? 'Your side' : 'You',
    them = partners() ? 'the other side' : 'your rival'
  let why =
    out >= 0
      ? `${out ? seatNames()[out] : 'You'} played the last tile.`
      : `Nobody can play. ${us} held ${team[0]} pips and ${them} held ${team[1]}.`
  g.auto = 0
  if (!manner().target) return finish(won < 0 ? null : !won, why)
  const gain =
    won < 0 || threes()
      ? 0
      : bergen()
        ? 2
        : five(out >= 0 ? team[1 - won] : Math.abs(team[0] - team[1]))
  if (won >= 0) g.score[won] += gain
  if (Math.max(...g.score) >= manner().target && g.score[0] !== g.score[1])
    return finish(g.score[0] > g.score[1], `Final score: you ${g.score[0]}, rival ${g.score[1]}.`)
  g.phase = 'next'
  g.log =
    why +
    (threes()
      ? ''
      : won < 0
        ? ' No score.'
        : ` ${won ? 'Your rival scores' : 'You score'} ${gain}.`)
}
function put(p, t, k, near) {
  remove(g.h[p], t)
  lay(t, k, near)
  g.must = null
  g.passes = 0
  g.log = `${seatNames()[p]} played ${tileName(t)}.`
  const { target } = manner(),
    n = target && gainFor(p)
  if (n) {
    g.score[p] += n
    g.log += `${bergen() ? (n > 2 ? ' A triple header:' : ' Both ends match:') : ` The ends make ${endTotal()}:`} ${p ? 'your rival scores' : 'you score'} ${n}.`
  }
  pass(p, !g.h[p].length || (target && g.score[p] >= target))
}
function pass(p, over) {
  if (over && (g.h[p].length || (manner().target && g.score[p] >= manner().target)))
    return finish(!p, `Final score: you ${g.score[0]}, rival ${g.score[1]}.`)
  if (over || g.passes >= g.h.length) return endHand()
  g.turn = (p + 1) % g.h.length
  g.auto = g.turn ? 800 : 0
}
// Score a possible play: points now, heavy tiles and doubles early, and keep numbers in reserve.
function judge(p, t, k, near) {
  const keep = freezeLine(),
    [a, b] = halves(t),
    rest = g.h[p].filter((x) => x !== t)
  lay(t, k, near)
  const follow = rest.filter((x) => fits(x).length).length,
    n = manner().target && gainFor(p)
  Object.assign(g, keep)
  return (
    n * (fives() ? 2 : 7) +
    // Keep matadors for when nothing else fits.
    (matador() && isMatador(t) ? -5 : 0) +
    (a + b) * 0.45 +
    (a === b && !matador() ? 3 : 0) +
    follow * 1.6 +
    (rest.length ? 0 : 100)
  )
}
const freezeLine = () => ({ root: g.root, arms: g.arms.map((a) => [...a]) })
function bestTile(p) {
  const ends = openEnds(),
    list = matchesIn(g.h[p]).flatMap((t) =>
      fits(t).flatMap((k) =>
        (g.root ? nearHalves(t, ends[k]) : [null]).map((near) => ({ t, k, near })),
      ),
    )
  return list.length ? best(shuffle(list), (m) => judge(p, m.t, m.k, m.near)) : null
}
const canDraw = () => g.bone.length > manner().keep
function dominoes(mode, x, y) {
  if (mode === 'init') {
    g.score = [0, 0]
    dealHand(fives() || threes() ? 0 : null)
  } else if (mode === 'step') {
    const p = g.turn,
      m = bestTile(p)
    if (m) put(p, m.t, m.k, m.near)
    else if (canDraw()) {
      g.h[p].push(g.bone.pop())
      g.log = `${seatNames()[p]} drew a tile.`
      g.auto = 480
    } else {
      g.passes++
      g.log = `${seatNames()[p]} passed.`
      pass(p)
    }
  } else if (mode === 'play') {
    g.msg = ''
    const ask = g.ask
    delete g.ask
    if (x === -3) (dealHand(bergen() ? null : 1 - g.lead), delete g.phase)
    // A matador can lie either way round: 200 and up is the half that touches.
    else if (x >= 200) put(0, ask.t, ask.k, x - 200)
    else if (x === -1) {
      g.h[0].push(g.bone.pop())
      g.log = 'You drew a tile.'
      g.rolled = true
    } else if (x === -2) {
      g.passes++
      g.log = 'You passed.'
      pass(0)
    } else {
      // A tile from the hand, then an end of the line: 100 to 103.
      const t = x >= 100 ? g.sel[0] : x,
        spots = fits(t),
        k = x >= 100 ? x - 100 : (y ?? (spots.length === 1 ? spots[0] : null))
      if (k != null && spots.includes(k))
        if (g.root && nearHalves(t, openEnds()[k]).length > 1) {
          g.sel = [t]
          g.ask = { t, k }
          return
        } else put(0, t, k)
      else if (
        spots.length === 1 ||
        (spots.length &&
          openEnds()[spots[0]] === openEnds()[spots[1]] &&
          !manner().target &&
          !matador() &&
          g.sel[0] === t)
      )
        put(0, t, spots[0])
      else {
        g.sel = spots.length && g.sel[0] !== t ? [t] : []
        if (!spots.length) {
          g.msg = g.root
            ? matador()
              ? `The ${tileName(t)} does not make seven with an open end.`
              : `The ${tileName(t)} does not match an open end.`
            : `The ${tileName(g.must)} has to go first.`
          motion.toast(g.msg)
        }
        return
      }
      g.sel = []
    }
  } else return dominoView()
}
function dominoView() {
  const small = innerWidth < 600,
    room = small ? 15 : innerWidth < 1050 ? 22 : 25,
    ends = openEnds(),
    mine = g.turn === 0 && !g.end && g.phase !== 'next' && !g.auto,
    {
      spots,
      ends: free,
      width,
    } = g.root
      ? layLine(g.root, g.arms, room, firstDouble(), matador())
      : { spots: [], ends: [], width: room },
    chosen = g.sel.length ? fits(g.sel[0]) : [],
    zones = free.map((s, k) => ({ ...s, k })).filter((s) => ends[s.k] != null),
    all = [...spots, ...zones],
    top = Math.min(-2, ...all.map((s) => s.y - s.h / 2)),
    low = Math.max(2, ...all.map((s) => s.y + s.h / 2)),
    at = (s) =>
      `left:${((s.x - s.w / 2 + width / 2) / width) * 100}%;top:calc(var(--u) * ${s.y - s.h / 2 - top});width:calc(var(--u) * ${s.w})`
  const line =
    `<div class="line28" style="--u:calc(100cqw / ${width});height:calc(100cqw / ${width} * ${low - top})">` +
    spots.map((s) => drawTile(s, at(s))).join('') +
    (g.root
      ? zones
          .map(
            (s) =>
              `<button class="end ${chosen.includes(s.k) ? 'open' : ''}" data-end="${s.k}" ${chosen.includes(s.k) ? '' : 'tabindex="-1"'} aria-label="Play on the ${ends[s.k]}" onclick="act(${100 + s.k})" style="${at(s)};height:calc(var(--u) * ${s.h})"></button>`,
          )
          .join('')
      : `<button class="end start ${chosen.length ? 'open' : ''}" data-end="0" aria-label="Start the line" onclick="act(100)"></button>`) +
    '</div>'
  const others = arr(g.h.length - 1)
    .map((n) => {
      const p = n + 1,
        shown = g.end || g.phase === 'next'
      return `<div class="seat ${g.turn === p && !g.end ? 'busy' : ''}"><small>${seatNames()[p]} · ${g.h[p].length}</small><div class="rack tiny28">${g.h[p].map((t) => (shown ? bone(...halves(t)) : bone())).join('')}</div></div>`
    })
    .join('')
  const can = matchesIn(g.h[0]),
    hand = g.h[0]
      .map((t) => {
        const ok = can.includes(t) || !mine
        return bone(
          ...halves(t),
          'up',
          `act(${t})`,
          `${g.sel[0] === t ? 'pick ' : ''}${ok ? '' : 'dim'}`,
        )
      })
      .join('')
  const asking = mine && g.ask
  const buttons = asking
    ? halves(asking.t)
        .map((n, i) => action(`Leave the ${halves(asking.t)[1 - i]} open`, 200 + n))
        .join('')
    : g.phase === 'next'
      ? action('Next hand', -3)
      : mine && !can.length
        ? canDraw()
          ? action('Draw a tile', -1)
          : action('Pass', -2)
        : ''
  return [
    (manner().target
      ? `<div class="scores"><div>You<b>${g.score[0]}</b></div>${bergen() ? '' : `<div>Ends<b>${g.root ? endTotal() : 0}</b></div>`}<div>Rival<b>${g.score[1]}</b></div></div>`
      : '') +
      `<div class="seats">${others}</div>${line}` +
      `<div class="cap">Your tiles${manner().keep < 28 ? ' · ' + g.bone.length + ' in the boneyard' : ''}</div><div class="rack mine28">${hand}</div>`,
    asking
      ? 'Which way round?'
      : g.phase === 'next'
        ? 'Hand over'
        : g.turn
          ? seatNames()[g.turn] + ' is playing'
          : can.length
            ? 'Your turn'
            : 'No match',
    asking
      ? 'A matador may touch with either half. The other half becomes the new end.'
      : (g.log ? g.log + ' ' : '') +
        (mine
          ? can.length
            ? chosen.length > 1
              ? 'Now tap the end you want.'
              : matador()
                ? 'Tap a tile that makes seven with an end, or a matador.'
                : 'Tap a tile that matches an end, or drag it there.'
            : canDraw()
              ? 'Nothing fits, so draw from the boneyard.'
              : 'Nothing fits, so you have to pass.'
          : ''),
    buttons,
  ]
}
function dominoHint() {
  if (g.auto || g.end) return null
  if (g.phase === 'next') return { text: 'Deal the next hand when you are ready.', from: '-3' }
  if (g.ask) {
    const { t, k } = g.ask,
      near = best(halves(t), (n) => judge(0, t, k, n)),
      open = sum(halves(t)) - near
    return {
      text: `Leave the ${open} open. You have more tiles that can follow it.`,
      from: String(200 + near),
    }
  }
  const m = bestTile(0)
  if (!m)
    return canDraw()
      ? { text: 'Nothing in your hand fits. Draw a tile.', from: '-1' }
      : { text: 'Nothing fits and there is nothing to draw, so pass.', from: '-2' }
  const [a, b] = halves(m.t),
    keep = freezeLine(),
    end = openEnds()[m.k]
  let why = 'It keeps other matches in your hand for later.'
  lay(m.t, m.k, m.near)
  const gain = manner().target && gainFor(0),
    total = gain && !bergen() ? endTotal() : 0
  Object.assign(g, keep)
  if (g.h[0].length === 1) why = 'It is your last tile.'
  else if (gain && bergen())
    why = gain > 2 ? 'A triple header: three points.' : 'Both ends will match: two points.'
  else if (gain) why = `The ends will add up to ${total}, and you score ${gain}.`
  else if (matador() && isMatador(m.t))
    why = 'Nothing else helps more, and a matador goes anywhere.'
  else if (matador() && g.root) why = `The ${7 - end} on it makes seven with the ${end}.`
  else if (a === b) why = 'Doubles only match one number, so get rid of them early.'
  else if (a + b > 7) why = 'Heavy tiles cost you if you get caught with them.'
  return {
    text: `Play the ${tileName(m.t)}${end == null ? '' : ` on the ${end}`}. ${why}`,
    from: String(m.t),
    to: `[data-end="${m.k}"]`,
  }
}
sets.dominoes.help = {
  hint: dominoHint,
  coach: () => dominoHint()?.text,
  targets(card) {
    const t = moveOf(card)?.[0]
    if (g.auto || t == null) return []
    return fits(t).map((k) => ({
      el: document.querySelector(`[data-live] [data-end="${k}"]`),
      run: () => act(t, k),
    }))
  },
}
