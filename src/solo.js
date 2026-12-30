function pyramidRows() {
  return id === 12 ? [1, 2, 3, 4, 5, 6, 7] : [3, 6, 9, 10]
}
function openP(i) {
  let a = pyramidRows(),
    j = 0
  while (i >= a[j]) i -= a[j++]
  if (j === a.length - 1) return true
  let u = sum(a.slice(0, j + 1)) + (id === 16 && j < 2 ? i + Math.floor(i / (j + 1)) : i)
  return g.t[u] == null && g.t[u + 1] == null
}
function solo(mode, x, y) {
  let d = g.d,
    a = g.a,
    b = g.b,
    t = g.t,
    sel = g.sel,
    f = g.f,
    kl = id === 3
  if (mode === 'init') {
    if (kl || id === 11) {
      g.f = [0, 0, 0, 0]
      g.cells = arr(4).map(() => null)
      g.down = arr(kl ? 7 : 8).map((i) => (kl ? i : 0))
      g.a = g.down.map((n, i) => d.splice(0, kl ? n + 1 : i < 4 ? 7 : 6))
    }
    if ([12, 16].includes(id)) {
      g.t = d.splice(0, 28)
      if (id === 16) b.push(d.pop())
    }
    if (id === 13) {
      g.a = arr(7).map(() => d.splice(0, 5))
      b.push(d.pop())
    }
    if (id === 14) g.a = arr(4).map(() => [d.pop()])
    if (id === 15) g.a = d.splice(0)
    if (id === 17) {
      g.a = arr(13).map(() => d.splice(0, 4))
      g.p = 12
    }
    if (id === 21) g.t = Array(25).fill(null)
    if (id === 22) g.t = shuffle([...arr(12), ...arr(12).map((i) => i + 26)])
    return
  }
  const fn = (i, j = 0) => 'act(' + i + ',' + j + ')',
    draw = () =>
      row(
        card(d.length ? -1 : null, d.length ? fn(-1) : '') +
          cap(d.length + ' left') +
          card(
            last(b),
            b.length && [3, 12].includes(id) ? fn(9) : '',
            (id === 12 ? sel[0] === 9 && sel[1] === 0 : sel[0] === 9) ? 'pick' : '',
          ),
      ),
    empty = (i) => card(null, fn(i)),
    total = () => sum(a.map((h) => h.length))
  if (mode === 'play') {
    g.msg = ''
    if (kl || id === 11) {
      if (x === -3) {
        g.sel = []
        return
      }
      if (x === -1) {
        if (d.length) b.push(d.pop())
        else g.d = b.splice(0).reverse()
        g.sel = []
        return
      }
      let pile = (i) => (i === 9 ? b : i >= 10 ? [g.cells[i - 10]] : a[i]),
        src = sel.length ? pile(sel[0]) : [],
        z = src[sel[1]],
        target = x >= 20 ? null : pile(x)
      if (z != null) {
        let part = src.slice(sel[1]),
          dest = last(target || []),
          ok =
            x >= 20
              ? part.length === 1 && S(z) === x - 20 && R(z) === f[x - 20] + 1
              : x >= 10
                ? part.length === 1 && dest == null
                : x === 9
                  ? false
                  : dest == null
                    ? !kl || R(z) === 13
                    : R(dest) === R(z) + 1 && red(z) !== red(dest)
        if (sel[0] !== x && ok) {
          if (x >= 20) f[x - 20]++
          else if (x >= 10) g.cells[x - 10] = z
          else a[x].push(...part)
          if (sel[0] >= 10) g.cells[sel[0] - 10] = null
          else {
            src.splice(sel[1])
            if (sel[0] !== 9 && src.length && src.length === g.down[sel[0]]) g.down[sel[0]]--
          }
          g.sel = []
          if (sum(f) === 52) finish(true, 'All four suits are complete.')
          return
        }
        if (x === sel[0]) {
          g.sel = []
          return
        }
        g.msg =
          'That destination does not fit. Build down in opposite colors or up by suit on a foundation.'
      }
      if (x === 9) y = b.length - 1
      if (target && target[y] != null && (kl || y === target.length - 1)) g.sel = [x, y]
      else g.sel = []
      return
    }
    if (id === 22) {
      if (x === -2) {
        g.sel = []
        return
      }
      if (sel.includes(x) || sel.length === 2 || t[x] == null) return
      sel.push(x)
      if (sel.length === 2) {
        g.n++
        if (R(t[x]) === R(t[sel[0]])) {
          t[x] = t[sel[0]] = null
          g.sel = []
          g.score++
          if (g.score === 12) finish(true, 'All 12 pairs found in ' + g.n + ' attempts.')
        } else g.msg = 'Remember these positions, then hide the cards.'
      }
      return
    }
    if (id === 21) {
      if (t[x] != null) return
      t[x] = d.pop()
      g.n++
      let lines = [
        ...arr(5).map((i) => t.slice(i * 5, i * 5 + 5)),
        ...arr(5).map((i) => arr(5).map((j) => t[i + j * 5])),
      ].filter((l) => !l.includes(null))
      g.score = sum(lines.map((l) => poker(l).points))
      g.msg = lines.map((l) => poker(l).name + ' +' + poker(l).points).join(' · ')
      if (g.n === 25) finish(g.score >= 50, g.score + ' points. ' + g.msg)
      return
    }
    if (id === 17) {
      let c = a[g.p].pop()
      g.p = R(c) - 1
      g.n++
      g.msg = face(c) + ' sends you to ' + (g.p === 12 ? 'the center' : g.p + 1) + '.'
      if (!a[g.p].length)
        finish(g.n === 52, g.n + ' of 52 revealed before the fourth king stopped play.')
      return
    }
    if (id === 15) {
      if (!sel.length) g.sel = [x]
      else {
        let i = sel[0]
        if ([1, 3].includes(i - x) && (R(a[i]) === R(a[x]) || S(a[i]) === S(a[x]))) {
          a[x] = a.splice(i, 1)[0]
        } else g.msg = 'Move one or three left onto a matching rank or suit.'
        g.sel = []
      }
      if (
        !a.some((c, i) =>
          [1, 3].some((n) => i >= n && (R(c) === R(a[i - n]) || S(c) === S(a[i - n]))),
        )
      )
        finish(a.length === 1, a.length + ' piles remain. No more matching jumps.')
      return
    }
    if (id === 14) {
      if (x === -1) {
        a.forEach((h) => h.push(d.pop()))
        g.sel = []
      } else if (x >= 0 && !a[x].length && sel.length) {
        a[x].push(a[sel[0]].pop())
        g.sel = []
      } else if (x === -2 && sel.length) {
        let c = last(a[sel[0]])
        if (a.some((h) => h.length && S(last(h)) === S(c) && H(last(h)) > H(c))) a[sel[0]].pop()
        else g.msg = 'A higher exposed card of the same suit is required.'
        g.sel = []
      } else if (a[x]?.length) g.sel = [x]
      if (
        !d.length &&
        (total() === 4 ||
          (a.every((h) => h.length) && new Set(a.map((h) => S(last(h)))).size === 4))
      )
        finish(total() === 4, total() + ' cards remain.')
      return
    }
    if (x === -1) {
      if (d.length) b.push(d.pop())
      g.sel = []
    } else if (id === 12) {
      let src = x === 9 && y === 0 ? -2 : x,
        c = src === -2 ? last(b) : t[src],
        drop = (i) => {
          if (i === -2) b.pop()
          else t[i] = null
        }
      if (R(c) === 13) {
        drop(src)
        g.sel = []
      } else if (sel.length) {
        let v = sel[0] === 9 && sel[1] === 0 ? -2 : sel[0]
        if (v !== src && R(c) + R(v === -2 ? last(b) : t[v]) === 13) {
          drop(src)
          drop(v)
        } else g.msg = 'Select a pair adding to 13 or a single king.'
        g.sel = []
      } else g.sel = [x, y]
    } else {
      let c = id === 13 ? last(a[x]) : t[x],
        gap = Math.abs(R(c) - R(last(b)))
      if (gap === 1 || (id === 16 && gap === 12)) {
        b.push(c)
        if (id === 13) a[x].pop()
        else t[x] = null
      } else g.msg = 'Choose a neighboring rank or draw from the stock.'
    }
    let remain = id === 13 ? total() : t.filter((c) => c != null).length
    if (!remain) finish(true, 'You cleared the board with ' + d.length + ' cards still in stock.')
    else if (!d.length) {
      let z =
        id === 13 ? a.filter((h) => h.length).map(last) : t.filter((c, i) => c != null && openP(i))
      if (id === 12 && b.length) z.push(last(b))
      if (
        !z.some((c, i) =>
          id === 12
            ? R(c) === 13 || z.some((v, j) => i !== j && R(v) + R(c) === 13)
            : [1, id === 16 ? 12 : 1].includes(Math.abs(R(last(b)) - R(c))),
        )
      )
        finish(false, remain + ' cards remain and no moves are available.')
    }
    return
  }
  let stock = action('Draw', -1, 'primary', !d.length)
  if (kl || id === 11) {
    let top = row(
      (kl
        ? draw()
        : g.cells.map((c, i) => card(c, fn(10 + i), sel[0] === 10 + i ? 'pick' : '')).join('')) +
        f
          .map((v, i) =>
            v ? card(13 * i + v - 1, fn(20 + i)) : btn(suits[i], fn(20 + i), 'blank'),
          )
          .join(''),
    )
    let stacks =
      '<div class=stack>' +
      a
        .map(
          (h, i) =>
            '<div class=pile>' +
            (h
              .map((c, j) =>
                card(
                  j < g.down[i] ? -1 : j >= g.down[i] ? c : null,
                  j < g.down[i] ? '' : fn(i, j),
                  sel[0] === i && j >= sel[1] ? 'pick' : '',
                ),
              )
              .join('') || empty(i)) +
            '</div>',
        )
        .join('') +
      '</div>'
    return [
      top + stacks + cap('Foundations · ' + sum(f) + ' / 52'),
      sel.length ? 'Choose a destination' : 'Build the suits',
      kl
        ? 'Tap a card, then the pile to move it to. Turn over stock when needed.'
        : 'Move one exposed card at a time. The four left slots temporarily hold cards.',
      (kl ? action(d.length ? 'Draw' : 'Recycle', -1, 'primary', !d.length && !b.length) : '') +
        action('Clear selection', -3, 'outline', !sel.length),
      'Start foundations with aces. ' +
        (kl
          ? 'Expose hidden cards before drawing.'
          : 'Keep a free cell empty to give yourself room.'),
    ]
  }
  if (id === 21 || id === 22) {
    let mem = id === 22
    return [
      cap(mem ? 'Find pairs · ' + g.score + ' / 12' : 'Place this card') +
        (mem || g.n === 25 ? '' : hand([last(d)])) +
        '<div class=boardgrid style="--cols:' +
        (mem ? 6 : 5) +
        '">' +
        t
          .map((v, i) =>
            card(
              mem && v != null && !sel.includes(i) ? -1 : v,
              (mem ? v != null : v == null) ? fn(i) : '',
            ),
          )
          .join('') +
        '</div>',
      mem ? g.n + ' attempts' : g.score + ' points',
      mem
        ? 'Turn over two cards of the same rank.'
        : 'Choose a free square. Aim for 50 points across all rows and columns.',
      mem && sel.length === 2 ? action('Hide cards', -2) : '',
      mem
        ? 'Use the grid like a map. Keep track of both the rank and location.'
        : 'Try one suit per column and duplicate ranks across rows.',
    ]
  }
  if (id === 17)
    return [
      '<div class=boardgrid style="--cols:4">' +
        a
          .map((h, i) =>
            btn(
              (i === 12 ? 'K' : i + 1) + ' · ' + h.length,
              fn(i),
              g.p === i ? 'gold' : 'ghost',
              i !== g.p,
            ),
          )
          .join('') +
        '</div>' +
        cap('Position · Cards remaining'),
      g.n + ' revealed',
      'Turn the highlighted pile. Each reveal selects the next position.',
      action('Turn card', g.p),
      'The four kings control the clock. This is a chance exercise, with no strategic choice.',
    ]
  if (id === 15)
    return [
      '<div class=boardgrid style="--cols:8">' +
        a.map((c, i) => card(c, fn(i), sel[0] === i ? 'pick' : '')).join('') +
        '</div>',
      a.length + ' piles',
      'Select a pile, then move it one or three places left in reading order, including across rows.',
      '',
      'Look for matching ranks or suits. Longer jumps may unlock new matches.',
    ]
  if ([13, 14].includes(id))
    return [
      '<div class=stack>' +
        a
          .map(
            (h, i) =>
              '<div class=pile>' +
              (h
                .map((c, j) =>
                  card(
                    c,
                    j === h.length - 1 ? fn(i) : '',
                    sel[0] === i && j === h.length - 1 ? 'pick' : '',
                  ),
                )
                .join('') || empty(i)) +
              '</div>',
          )
          .join('') +
        '</div>' +
        (id === 13 ? draw() : cap(d.length + ' cards left')),
      total() + ' cards left',
      id === 13
        ? 'Play one above or below the waste. Kings and aces do not connect.'
        : 'Select a top card, then discard it or move to an empty column.',
      id === 13
        ? stock
        : action('Discard', -2, 'primary', !sel.length) +
          action('Deal four', -1, 'outline', !d.length),
    ]
  let off = 0
  return [
    '<div style="display:grid;gap:3px">' +
      pyramidRows()
        .map((n, j) =>
          row(
            arr(n)
              .map((l) => {
                let i = off++
                return (
                  (id === 16 && j < 3 && l && l % (j + 1) === 0
                    ? '<div style="width:calc(var(--cw) * ' + (2 - j) + ')"></div>'
                    : '') +
                  card(
                    t[i],
                    t[i] == null ? '' : fn(i, 1),
                    sel[0] === i && sel[1] === 1 ? 'pick' : '',
                    t[i] != null && !openP(i),
                  )
                )
              })
              .join(''),
          ),
        )
        .join('') +
      '</div>' +
      draw(),
    id === 12 ? 'Make thirteen' : 'Clear the peaks',
    id === 12
      ? 'Tap exposed pairs worth 13 or a king alone. You may use the waste.'
      : 'Play a neighboring rank onto the waste. Kings and aces connect.',
    stock,
  ]
}
function soloTip() {
  let { a, b, t, f, d } = g
  if (id === 11 || id === 3) {
    let cards = a
      .map(last)
      .concat(g.cells, last(b))
      .filter((c) => c != null)
    let c = cards.find((c) => f[S(c)] + 1 === R(c))
    if (c != null)
      return (
        'Try moving ' +
        face(c) +
        ' onto the ' +
        suits[S(c)] +
        ' foundation. It is next in sequence.'
      )
    for (let v of cards) {
      let onto = a.map(last).find((y) => y != null && R(y) === R(v) + 1 && red(v) !== red(y))
      if (onto != null)
        return (
          'You can place ' +
          face(v) +
          ' on ' +
          face(onto) +
          '. Descend one rank and alternate colors.'
        )
    }
  }
  if (id === 12) {
    let z = t.filter((v, i) => v != null && openP(i))
    if (b.length) z.push(last(b))
    for (let v of z) {
      if (R(v) === 13) return 'The ' + face(v) + ' can be removed alone.'
      let y = z.find((c) => R(c) + R(v) === 13)
      if (y != null) return 'Try ' + face(v) + ' with ' + face(y) + '. Their values add to 13.'
    }
    return 'No exposed pair adds to 13. Try the stock.'
  }
  if (id === 13 || id === 16) {
    let v = (id === 13 ? a.map(last) : t.filter((c, i) => c != null && openP(i))).find(
      (c) => c != null && [1, id === 16 ? 12 : 1].includes(Math.abs(R(c) - R(last(b)))),
    )
    return v != null
      ? 'Try ' + face(v) + ' on ' + face(last(b)) + '. They are adjacent ranks.'
      : 'No exposed card fits. Draw another.'
  }
  if (id === 14) {
    for (let v of a.map(last).filter((x) => x != null)) {
      let y = a.map(last).find((c) => c != null && S(c) === S(v) && H(c) > H(v))
      if (y != null)
        return 'Discard ' + face(v) + '. The ' + face(y) + ' is higher in the same suit.'
    }
    return 'No top card is dominated. Move to an empty column or deal again.'
  }
  if (id === 15) {
    for (let n of [3, 1])
      for (let i = n; i < a.length; i++)
        if (R(a[i]) === R(a[i - n]) || S(a[i]) === S(a[i - n]))
          return 'Try moving ' + face(a[i]) + ' onto ' + face(a[i - n]) + ', ' + n + ' to the left.'
  }
}
