// The four domino games. g.h holds the hands and yours is first. g.root is the first tile and
// g.arms are the lines growing from it: right, left, and up and down from a spinner. A tile in an
// arm is [near half, far half].
const fives = () => id === 102,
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
  const [a, b] = halves(t),
    ends = openEnds(),
    list = arr(4).filter((k) => ends[k] === a || ends[k] === b)
  // Both sides of a lone double are the same place.
  return g.root[0] === g.root[1] && !g.arms[0].length && !g.arms[1].length ? list.slice(0, 1) : list
}
const matchesIn = (hand) => hand.filter((t) => fits(t).length)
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
function lay(t, k) {
  const [a, b] = halves(t)
  if (!g.root) {
    g.root = [a, b]
    g.arms = [[], [], [], []]
    return
  }
  const end = openEnds()[k]
  g.arms[k].push(end === a ? [a, b] : [b, a])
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
  g.h = arr(n).map(() => sort(d.splice(0, 7)))
  g.bone = d
  g.root = null
  g.arms = [[], [], [], []]
  g.passes = 0
  g.must = null
  g.log = ''
  if (starter == null) {
    const lead = best(g.h.flat(), (t) => (isDouble(t) ? 100 + t : pipsIn([t])))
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
  if (!fives()) return finish(won < 0 ? null : !won, why)
  const gain = won < 0 ? 0 : five(out >= 0 ? team[1 - won] : Math.abs(team[0] - team[1]))
  if (won >= 0) g.score[won] += gain
  if (Math.max(...g.score) >= 100 && g.score[0] !== g.score[1])
    return finish(g.score[0] > g.score[1], `Final score: you ${g.score[0]}, rival ${g.score[1]}.`)
  g.phase = 'next'
  g.log = why + (won < 0 ? ' No score.' : ` ${won ? 'Your rival scores' : 'You score'} ${gain}.`)
}
function put(p, t, k) {
  remove(g.h[p], t)
  lay(t, k)
  g.must = null
  g.passes = 0
  g.log = `${seatNames()[p]} played ${tileName(t)}.`
  if (fives()) {
    const n = endTotal()
    if (n && n % 5 === 0) {
      g.score[p] += n
      g.log += ` The ends make ${n}, so ${p ? 'your rival scores' : 'you score'} ${n}.`
    }
  }
  pass(p, !g.h[p].length || (fives() && g.score[p] >= 100))
}
function pass(p, over) {
  if (over && g.h[p].length)
    return finish(!p, `Final score: you ${g.score[0]}, rival ${g.score[1]}.`)
  if (over || g.passes >= g.h.length) return endHand()
  g.turn = (p + 1) % g.h.length
  g.auto = g.turn ? 800 : 0
}
// Score a possible play: points now, heavy tiles and doubles early, and keep numbers in reserve.
function judge(p, t, k) {
  const keep = freezeLine(),
    [a, b] = halves(t),
    rest = g.h[p].filter((x) => x !== t)
  lay(t, k)
  const ends = openEnds().filter((n) => n != null),
    follow = rest.filter((x) => halves(x).some((n) => ends.includes(n))).length,
    n = fives() ? endTotal() : 0
  Object.assign(g, keep)
  return (
    (n % 5 === 0 ? n * 2 : 0) +
    (a + b) * 0.45 +
    (a === b ? 3 : 0) +
    follow * 1.6 +
    (rest.length ? 0 : 100)
  )
}
const freezeLine = () => ({ root: g.root, arms: g.arms.map((a) => [...a]) })
function bestTile(p) {
  const list = matchesIn(g.h[p]).flatMap((t) => fits(t).map((k) => ({ t, k })))
  return list.length ? best(shuffle(list), (m) => judge(p, m.t, m.k)) : null
}
const canDraw = () => !partners() && id !== 101 && g.bone.length > 0
function dominoes(mode, x, y) {
  if (mode === 'init') {
    g.score = [0, 0]
    dealHand(fives() ? 0 : null)
  } else if (mode === 'step') {
    const p = g.turn,
      m = bestTile(p)
    if (m) put(p, m.t, m.k)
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
    if (x === -3) (dealHand(1 - g.lead), delete g.phase)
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
        k = x >= 100 ? x - 100 : y
      if (k != null && spots.includes(k)) put(0, t, k)
      else if (
        spots.length === 1 ||
        (spots.length &&
          openEnds()[spots[0]] === openEnds()[spots[1]] &&
          !fives() &&
          g.sel[0] === t)
      )
        put(0, t, spots[0])
      else {
        g.sel = spots.length && g.sel[0] !== t ? [t] : []
        if (!spots.length) {
          g.msg = g.root
            ? `The ${tileName(t)} does not match an open end.`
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
      ? layLine(g.root, g.arms, room, firstDouble())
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
  const buttons =
    g.phase === 'next'
      ? action('Next hand', -3)
      : mine && !can.length
        ? canDraw()
          ? action('Draw a tile', -1)
          : action('Pass', -2)
        : ''
  return [
    (fives()
      ? `<div class="scores"><div>You<b>${g.score[0]}</b></div><div>Ends<b>${g.root ? endTotal() : 0}</b></div><div>Rival<b>${g.score[1]}</b></div></div>`
      : '') +
      `<div class="seats">${others}</div>${line}` +
      `<div class="cap">Your tiles${id === 100 || fives() ? ' · ' + g.bone.length + ' in the boneyard' : ''}</div><div class="rack mine28">${hand}</div>`,
    g.phase === 'next'
      ? 'Hand over'
      : g.turn
        ? seatNames()[g.turn] + ' is playing'
        : can.length
          ? 'Your turn'
          : 'No match',
    (g.log ? g.log + ' ' : '') +
      (mine
        ? can.length
          ? chosen.length > 1
            ? 'Now tap the end you want.'
            : 'Tap a tile that matches an end, or drag it there.'
          : canDraw()
            ? 'Nothing matches, so draw from the boneyard.'
            : 'Nothing matches, so you have to pass.'
        : ''),
    buttons,
  ]
}
function dominoHint() {
  if (g.auto || g.end) return null
  if (g.phase === 'next') return { text: 'Deal the next hand when you are ready.', from: '-3' }
  const m = bestTile(0)
  if (!m)
    return canDraw()
      ? { text: 'Nothing in your hand matches. Draw a tile.', from: '-1' }
      : { text: 'Nothing matches and there is nothing to draw, so pass.', from: '-2' }
  const [a, b] = halves(m.t),
    keep = freezeLine(),
    end = openEnds()[m.k]
  let why = 'It keeps other matches in your hand for later.'
  lay(m.t, m.k)
  const total = fives() ? endTotal() : 0
  Object.assign(g, keep)
  if (g.h[0].length === 1) why = 'It is your last tile.'
  else if (total && total % 5 === 0) why = `The ends will add up to ${total}, and you score it.`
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
