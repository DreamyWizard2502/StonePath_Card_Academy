function ts(c) {
  return id === 10 && g.tr != null && R(c) === 11 && red(c) === red(g.tr * 13) ? g.tr : S(c)
}
function strength(c) {
  return id === 10 && ts(c) === g.tr && R(c) === 11 ? (S(c) === g.tr ? 16 : 15) : H(c)
}
function points(c) {
  return c === 50 ? 13 : S(c) === 2 ? 1 : 0
}
function trickWin(t) {
  let value = (v) => strength(v.c) + (ts(v.c) === g.tr ? 40 : ts(v.c) === ts(t[0].c) ? 20 : 0)
  return best(t, value).i
}
function allowed(i) {
  let h = g.h[i],
    t = g.t,
    z = h
  if (t.length) {
    let f = h.filter((c) => ts(c) === ts(t[0].c))
    if (f.length) return f
  } else if (id === 6 && !g.n) return [1]
  else if (!g.broken && [6, 7].includes(id)) z = z.filter((c) => S(c) !== (id === 6 ? 2 : 3))
  if (id === 6 && !g.n) z = z.filter((c) => !points(c))
  return z.length ? z : h
}
function chooseTrick(i) {
  let a = allowed(i),
    t = g.t
  if (id === 6 && t.length && ts(a[0]) !== ts(t[0].c)) return best(a, (x) => points(x) * 100 + H(x))
  let low = best(a, (x) => -strength(x) - (ts(x) === g.tr ? 20 : 0))
  if (!t.length) return id === 6 ? low : (a.find((c) => H(c) === 14) ?? low)
  let want =
    id !== 6 &&
    !(id === 8 && g.wins[i] >= g.bids[i]) &&
    !(id === 9 && g.d.length && H(last(g.d)) < 10 && ts(last(g.d)) !== g.tr)
  let winners = a.filter((c) => trickWin([...t, { i, c }]) === i),
    losers = a.filter((c) => !winners.includes(c))
  if (!want) return losers.length ? best(losers, strength) : low
  if ([7, 10].includes(id) && trickWin(t) % 2 === i % 2) return low
  return winners.length ? best(winners, (x) => -strength(x) - (ts(x) === g.tr ? 20 : 0)) : low
}
const seats = ['You', 'West', 'North', 'East']
function tricks(mode, x) {
  let { d, t } = g,
    pair = id === 9,
    e = id === 10
  function cpuPlay() {
    while (t.length < g.h.length) {
      let i = (g.lead + t.length) % g.h.length
      if (!i) return
      add(i, chooseTrick(i))
    }
    let w = trickWin(t)
    g.win = w
    g.phase = 'collect'
    g.msg =
      (pair ? ['You', 'Rival'] : seats)[w] +
      (w ? ' wins' : ' win') +
      ' with ' +
      face(t.find((c) => c.i === w).c) +
      '.'
  }
  function add(i, c) {
    remove(g.h[i], c)
    t.push({ i, c })
    if (S(c) === (id === 6 ? 2 : 3)) g.broken = true
  }
  function end() {
    let w = g.wins
    if (id === 6) {
      if (w.includes(26)) w = w.map((n) => (n === 26 ? 0 : 26))
      finish(w[0] === Math.min(...w), 'Penalty totals • ' + w.join(' / ') + '. Lowest wins.')
    }
    if (id === 7) {
      let z = [0, 1].map((i) => {
        let j = i + 2,
          n = w[i] + w[j],
          b = g.bids[i] + g.bids[j]
        return (
          (n >= b ? 10 * b + n - b : -10 * b) +
          [i, j].reduce((s, v) => s + (g.bids[v] === 0 ? (w[v] ? -100 : 100) : 0), 0)
        )
      })
      finish(
        z[0] === z[1] ? null : z[0] > z[1],
        'You and North ' + z[0] + ' · West and East ' + z[1] + '. Bids ' + g.bids.join(' / ') + '.',
      )
    }
    if (id === 8) {
      let z = w.map((n, i) => n + (n === g.bids[i] ? 10 : 0))
      finish(
        z[0] === Math.max(...z),
        'Scores • ' + z.join(' / ') + '. Your bid was ' + g.bids[0] + '.',
      )
    }
    if (pair) finish(w[0] > 6, 'Final 13 tricks • ' + w.join(' / ') + '.')
    if (e) {
      let n = w[0] + w[2],
        makers = g.maker % 2 === 0,
        m = makers ? n : 5 - n
      finish(
        n >= 3,
        'Your team took ' +
          n +
          ' tricks. ' +
          (m >= 3 ? 'Makers score ' + (m === 5 ? 2 : 1) : 'Defenders score 2') +
          '.',
      )
    }
  }
  function nameTrump(i, s) {
    g.tr = s
    g.maker = i
    g.phase = 'play'
    g.msg = seats[i] + ' ' + (i ? 'chose' : 'chose') + ' ' + suits[s] + '.'
    if (s === S(g.up)) {
      let h = g.h[3]
      h.push(g.up)
      remove(
        h,
        best(h, (c) => -strength(c) - (ts(c) === s ? 25 : 0)),
      )
    }
    cpuPlay()
  }
  function euchrePass() {
    for (let i = 1; i < 4; i++) {
      let opts = g.round ? arr(4).filter((q) => q !== S(g.up)) : [S(g.up)]
      let val = (q) =>
        sum(
          g.h[i].map((c) =>
            R(c) === 11 && red(c) === red(q * 13) ? 2 : S(c) === q ? 1 : H(c) === 14 ? 0.45 : 0,
          ),
        )
      let s = best(opts, val)
      if (val(s) >= 3 || (g.round && i === 3)) {
        nameTrump(i, s)
        return
      }
    }
    g.round = 1
    g.msg = 'Everyone passed. Name any other suit or pass.'
  }
  if (mode === 'init') {
    if (e) g.d = d = d.filter((c) => H(c) >= 9)
    g.h = arr(pair ? 2 : 4).map(() => sort(d.splice(0, e || id === 8 ? 5 : 13)))
    g.wins = g.h.map(() => 0)
    g.tr = id === 7 ? 3 : id === 6 ? null : e ? null : S(last(d))
    g.up = last(d)
    g.lead = id === 6 ? g.h.findIndex((h) => h.includes(1)) : 0
    g.phase = e ? 'trump' : [7, 8].includes(id) ? 'bid' : 'play'
    if (g.phase === 'play') cpuPlay()
    return
  }
  if (mode === 'play') {
    g.msg = ''
    if (g.phase === 'trump') {
      if (x === -1) euchrePass()
      else nameTrump(0, x)
      return
    }
    if (g.phase === 'bid') {
      g.bids = g.h.map((h, i) =>
        i
          ? Math.min(
              h.length,
              Math.round(
                sum(
                  h.map((c) =>
                    H(c) === 14
                      ? 0.95
                      : ts(c) === g.tr
                        ? 0.62
                        : H(c) === 13
                          ? 0.54
                          : H(c) === 12
                            ? 0.23
                            : 0,
                  ),
                ),
              ),
            )
          : x,
      )
      g.phase = 'play'
      return
    }
    if (g.phase === 'collect') {
      let w = g.win
      g.n++
      if (pair && d.length) {
        let c = d.pop(),
          z = d.pop()
        g.h[w].push(c)
        g.h[1 - w].push(z)
        g.h.forEach(sort)
        g.msg = 'You drew ' + face(w ? z : c) + '.'
      } else g.wins[w] += id === 6 ? sum(t.map((v) => points(v.c))) : 1
      if (!g.h[0].length) {
        end()
        return
      }
      g.t = t = []
      g.lead = w
      g.phase = 'play'
      cpuPlay()
      return
    }
    add(0, x)
    cpuPlay()
    return
  }
  let h = g.h[0],
    tr = g.tr == null ? '' : suits[g.tr],
    z = g.phase === 'play' ? allowed(0) : [],
    names = pair ? ['You', 'Rival'] : seats
  let table =
    '<div class="' +
    (pair ? 'hand' : 'trick') +
    '" data-drop>' +
    names
      .map((n, i) => {
        let v = t.find((o) => o.i === i)
        return (
          '<div class=center>' + cap(n + (g.lead === i ? ' • Lead' : '')) + card(v?.c) + '</div>'
        )
      })
      .join('') +
    '</div>'
  let stats = cap(
    (tr ? 'Trump ' + tr + ' · ' : '') +
      (id === 6 ? 'Penalties' : pair && d.length ? 'Draw phase' : 'Tricks') +
      ' · ' +
      g.wins.join(' / ') +
      (g.bids ? ' • Bids ' + g.bids.join(' / ') : ''),
  )
  if (pair && d.length) stats += cap('Next draw ' + face(last(d)) + ' • ' + d.length + ' in stock')
  if (g.phase === 'bid')
    return [
      stats + cap('Your hand') + hand(h),
      'Bid your tricks',
      id === 7
        ? 'You and North combine bids. Spades are trump.'
        : 'Upcard ' + face(g.up) + '. Predict exactly how many tricks you will win.',
      arr(h.length + 1)
        .map((n) => action(n, n, 'outline'))
        .join(''),
      'Count aces and strong trumps. Off-suit kings are less certain.',
    ]
  if (g.phase === 'trump')
    return [
      cap('East deals · Upcard') + hand([g.up]) + hand(h),
      'Choose trump',
      g.round
        ? 'Choose a different suit or pass.'
        : 'Order East to pick up the upcard and make its suit trump, or pass.',
      (g.round ? arr(4).filter((i) => i !== S(g.up)) : [S(g.up)])
        .map((i) => action(suits[i], i))
        .join('') + action('Pass', -1, 'outline'),
      'A jack of the trump color is powerful. Check for both bowers.',
    ]
  return [
    stats + table + hand(h, g.phase === 'play', [], z) + cap('Your hand'),
    g.phase === 'collect' ? 'Trick complete' : t.length ? 'Follow the lead' : 'Your lead',
    g.phase === 'collect'
      ? t.map((v) => face(v.c)).join(' → ')
      : 'Tap a bright card. ' +
        ([7, 10].includes(id) ? 'North is your partner. ' : '') +
        (t.length ? 'Led suit ' + suits[ts(t[0].c)] + '.' : '') +
        (e ? ' Makers • ' + seats[g.maker] + ' and partner.' : ''),
    g.phase === 'collect'
      ? action(h.length || (pair && d.length) ? 'Next trick' : 'See score', -1)
      : '',
    z.length
      ? 'Consider ' +
        face(chooseTrick(0)) +
        '. ' +
        (id === 6
          ? 'Keep penalties out of your tricks.'
          : pair && d.length
            ? 'Only the second half scores.'
            : 'Follow suit first. Spend high cards carefully.')
      : 'The winner leads next.',
  ]
}
