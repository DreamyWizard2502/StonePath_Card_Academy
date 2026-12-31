function bj(a) {
  let n = sum(a.map(V))
  return n <= 11 && a.some((x) => R(x) === 1) ? n + 10 : n
}
function thirty(a) {
  return Math.max(
    a.length === 3 && a.every((c) => R(c) === R(a[0])) ? 30.5 : 0,
    ...arr(4).map((s) => sum(a.filter((c) => S(c) === s).map((x) => (R(x) === 1 ? 11 : V(x))))),
  )
}
function gin(h) {
  let melds = []
  for (let i = 0; i < h.length; i++) {
    let same = h.filter((x) => R(x) === R(h[i])),
      run = [h[i]]
    if (same.length >= 3) {
      melds.push(same)
      if (same.length === 4) melds.push(same.filter((x) => x !== h[i]))
    }
    for (let x = h[i] + 1; h.includes(x) && S(x) === S(h[i]); x++) {
      run.push(x)
      if (run.length >= 3) melds.push(run.slice())
    }
  }
  function cost(a, start) {
    let low = sum(a.map(V))
    for (let j = start; j < melds.length; j++) {
      let m = melds[j]
      if (m.every((c) => a.includes(c)))
        low = Math.min(
          low,
          cost(
            a.filter((c) => !m.includes(c)),
            j + 1,
          ),
        )
    }
    return low
  }
  return cost(h, 0)
}
function meldDrop(a, ban, game) {
  return best(
    a.filter((x) => x !== ban),
    (x) => game(a.filter((y) => x !== y)),
  )
}
function clearPairs(a) {
  for (let x of a.slice())
    if (a.includes(x)) {
      let y = a.find((c) => c !== x && R(c) === R(x))
      if (y != null) {
        remove(a, x)
        remove(a, y)
      }
    }
}
function books(a) {
  let n = 0
  for (let i = 1; i <= 13; i++) {
    let z = a.filter((c) => R(c) === i)
    if (z.length === 4) {
      n++
      z.forEach((c) => remove(a, c))
    }
  }
  return n
}
function n99(n, x) {
  let r = R(x)
  return r === 13 ? 99 : r === 4 || r === 9 ? n : r === 10 ? n - 10 : n + V(x)
}
function sc(x) {
  return R(x) > 10 ? R(x) - 3 : R(x)
}
function catches(t, x) {
  let eq = t.filter((y) => sc(y) === sc(x))
  if (eq.length) return eq.map((y) => [y])
  let ret = []
  function dfs(a, n, i) {
    if (!n) {
      ret.push(a)
      return
    }
    for (let j = i; j < t.length; j++) if (sc(t[j]) <= n) dfs([...a, t[j]], n - sc(t[j]), j + 1)
  }
  dfs([], sc(x), 0)
  return ret
}
function scPlay(i, x, c) {
  let h = i ? g.b : g.a
  remove(h, x)
  if (c.length) {
    g.take[i].push(x, ...c)
    c.forEach((y) => remove(g.t, y))
    g.final = i
    if (!g.t.length && g.d.length + g.a.length + g.b.length) g.sweep[i]++
  } else g.t.push(x)
}
function scScore() {
  g.take[g.final].push(...g.t)
  g.t = []
  let score = g.sweep.slice(),
    values = g.take.map((a) => {
      let p = arr(4).map((s) =>
        Math.max(
          0,
          ...a
            .filter((x) => S(x) === s)
            .map((x) => [0, 16, 12, 13, 14, 15, 18, 21, 10, 10, 10][sc(x)]),
        ),
      )
      return [
        a.length,
        a.filter((x) => S(x) === 1).length,
        +a.includes(19),
        p.includes(0) ? 0 : sum(p),
      ]
    })
  for (let i = 0; i < 4; i++)
    if (values[0][i] !== values[1][i]) score[+(values[1][i] > values[0][i])]++
  finish(
    score[0] === score[1] ? null : score[0] > score[1],
    score.join(' to ') +
      '. Cards, diamonds, 7♦, primiera and sweeps • You ' +
      [...values[0], g.sweep[0]].join(' / ') +
      ' · Rival ' +
      [...values[1], g.sweep[1]].join(' / '),
  )
}
// Legal cards in the shedding games.
function playable(h) {
  let t = g.t
  return h.filter((c) =>
    id === 25
      ? R(c) === 8 || R(c) === R(last(t)) || S(c) === g.suit
      : id === 27
        ? n99(g.n, c) <= 99
        : !t.length
          ? c === 19
          : R(c) === 7 || t.some((y) => S(y) === S(c) && Math.abs(R(y) - R(c)) === 1),
  )
}
function social(mode, x) {
  let { a, b, d, t, sel } = g,
    isGin = id === 2,
    game = isGin ? (h) => -gin(h) : thirty
  function show() {
    g.show = true
    let u = game(a),
      v = game(b)
    finish(
      u === v ? (isGin ? g.knocker === 1 : null) : u > v,
      'You ' +
        Math.abs(u) +
        ' · Rival ' +
        Math.abs(v) +
        (isGin ? ' deadwood. Lower wins.' : ' points.'),
    )
  }
  function blackjack() {
    while (bj(a) <= 21 && bj(b) < 17) b.push(d.pop())
    let u = bj(a),
      v = bj(b),
      z =
        u > 21
          ? -1
          : v > 21
            ? 1
            : u === 21 && v === 21
              ? +(a.length === 2) - +(b.length === 2)
              : u - v
    finish(
      !z ? null : z > 0,
      'You ' +
        u +
        ' · Dealer ' +
        v +
        '. ' +
        (u > 21
          ? 'You went over 21.'
          : v > 21
            ? 'Dealer went over 21.'
            : z === 0
              ? 'Push.'
              : u === v
                ? 'The two-card blackjack wins.'
                : 'Closest to 21 wins.'),
    )
  }
  function refill() {
    if (!d.length && t.length > 1) d.push(...shuffle(t.splice(0, t.length - 1)))
  }
  function settle() {
    if (!a.length || !b.length) {
      finish(!a.length, 'You have ' + a.length + ' left. Your opponent has ' + b.length + '.')
      return true
    }
  }
  function advance(h, c) {
    remove(h, c)
    t.push(c)
    g.suit = S(c)
    if (id === 27) {
      g.n = n99(g.n, c)
      refill()
      if (d.length) h.push(d.pop())
    }
  }
  function cpu() {
    if (settle()) return
    let z = playable(b)
    if (!z.length) {
      if (id === 27) {
        finish(true, 'Your rival cannot stay below 100.')
        return
      }
      refillIfEight()
      if (id === 25 && d.length) {
        b.push(d.pop())
        g.msg = 'Rival drew one and passed.'
      } else if (!playable(a).length) {
        finish(
          a.length === b.length ? null : a.length < b.length,
          'Both sides blocked. Fewer cards wins.',
        )
        return
      } else g.msg = 'Rival passed.'
    } else {
      let c = pick(z)
      advance(b, c)
      g.msg = 'Rival played ' + face(c) + '.'
      if (id === 25 && R(c) === 8) {
        g.suit = best(arr(4), (s) => b.filter((y) => S(y) === s).length)
        g.msg += ' New suit ' + suits[g.suit] + '.'
      }
      if (settle()) return
    }
    if (id === 27 && !playable(a).length) finish(false, 'You cannot stay below 100.')
  }
  function refillIfEight() {
    if (id === 25) refill()
  }
  function fish(i, r) {
    let h = i ? b : a,
      other = i ? a : b,
      z = other.filter((c) => R(c) === r),
      go = z.length > 0
    g.msg = (i ? 'Rival asked' : 'You asked') + ' for ' + ranks[r - 1] + 's. '
    z.forEach((c) => h.push(remove(other, c)))
    if (!go && d.length) {
      let c = d.pop()
      h.push(c)
      go = R(c) === r
      g.msg += i ? 'They drew a card.' : 'You drew ' + face(c) + '.'
    } else g.msg += 'Received ' + z.length + '.'
    g.books[i] += books(h)
    for (let p of [a, b]) if (!p.length && d.length) p.push(d.pop())
    if (!a.length || !b.length || sum(g.books) === 13) {
      finish(g.books[0] > g.books[1], 'Books • ' + g.books.join(' to ') + '.')
      return
    }
    g.cpu = go ? i : 1 - i
    sort(a)
  }
  if (mode === 'init') {
    if (id === 0) {
      a.push(...d.splice(0, 2))
      b.push(...d.splice(0, 2))
      if (bj(a) === 21 || bj(b) === 21) blackjack()
    }
    if ([2, 28].includes(id)) {
      let n = isGin ? 10 : 3
      a.push(...sort(d.splice(0, n)))
      b.push(...d.splice(0, n))
      t.push(d.pop())
      if (!isGin && (thirty(a) === 31 || thirty(b) === 31)) show()
    }
    if (id === 18) t.push(d.pop())
    if (id === 20) t.push(...sort(d.splice(0, 2)).sort((x, y) => H(x) - H(y)))
    if (id === 19) {
      a.push(...sort(d.splice(0, 5)))
      b.push(...d.splice(0, 5))
    }
    if (id === 23) {
      a.push(...sort(d.splice(0, 7)))
      b.push(...d.splice(0, 7))
      g.books = [books(a), books(b)]
    }
    if (id === 24) {
      remove(d, 11)
      a.push(...d.splice(0, 26))
      b.push(...d.splice(0))
      clearPairs(a)
      clearPairs(b)
      sort(a)
      settle()
    }
    if ([25, 27, 29].includes(id)) {
      let n = id === 25 ? 7 : id === 27 ? 3 : 26
      a.push(...sort(d.splice(0, n)))
      b.push(...d.splice(0, n))
      if (id === 25) {
        while (R(last(d)) === 8) d.unshift(d.pop())
        t.push(d.pop())
        g.suit = S(t[0])
      }
      if (id === 29 && b.includes(19)) cpu()
    }
    if (id === 26) {
      g.d = d = d.filter((c) => ![8, 9, 10].includes(R(c)))
      t.push(...d.splice(0, 4))
      a.push(...d.splice(0, 3))
      b.push(...d.splice(0, 3))
      g.take = [[], []]
      g.sweep = [0, 0]
      g.final = 1
    }
    return
  }
  if (mode === 'play') {
    g.msg = ''
    if (id === 0) {
      if (x === 1) a.push(d.pop())
      if (x === 0 || bj(a) >= 21) blackjack()
      return
    }
    if ([18, 20].includes(id)) {
      if (x === -1) {
        g.reveal = null
        if (id === 18) g.t = [t.pop()]
        else {
          g.d = shuffle(arr(52))
          g.t = g.d.splice(0, 2).sort((x, y) => H(x) - H(y))
        }
        return
      }
      let c = d.pop(),
        push = id === 18 && H(c) === H(t[0]),
        ok = id === 18 ? H(c) > H(t[0]) === !!x : (H(c) > H(t[0]) && H(c) < H(t[1])) === !!x
      if (!push) {
        g.score += +ok
        g.n++
      }
      g.msg = (push ? 'Tie.' : ok ? 'Correct!' : 'Miss.') + ' The card was ' + face(c) + '.'
      g.reveal = c
      t.push(c)
      if (g.n === 10) finish(g.score >= 7, g.msg + ' ' + g.score + ' of 10 correct.')
      return
    }
    if (id === 19) {
      if (x === -1) {
        let keep = b.filter((c) => b.some((y) => y !== c && R(y) === R(c)) || H(c) >= 12)
        if (poker(b).points < 15) {
          b.splice(0, 5, ...keep)
          b.push(...d.splice(0, 5 - b.length))
        }
        sel.forEach((c) => {
          remove(a, c)
          a.push(d.pop())
        })
        g.sel = []
        let u = poker(a),
          v = poker(b)
        finish(
          u.value === v.value ? null : u.value > v.value,
          'You · ' + u.name + '. Rival · ' + v.name + '. Equal combinations use rank and kickers.',
        )
      } else if (sel.includes(x)) remove(sel, x)
      else sel.push(x)
      return
    }
    if ([2, 28].includes(id)) {
      if (x === -3) {
        g.knocker = 0
        if (isGin) {
          show()
          return
        }
      } else if (x === -4) {
        g.pending = false
      } else if (x < 0) {
        g.draw = true
        g.ban = x === -2 ? t.pop() : null
        a.push(g.ban ?? d.pop())
        sort(a)
        return
      } else {
        if (x === g.ban) {
          g.msg = 'Keep the card you just took from the discard pile.'
          return
        }
        remove(a, x)
        t.push(x)
        g.draw = false
        if ((isGin && gin(a) === 0) || (!isGin && thirty(a) === 31)) {
          show()
          return
        }
        if (isGin && gin(a) <= 10) {
          g.pending = true
          g.msg = 'You may knock now or continue.'
          return
        }
      }
      g.pending = false
      if (d.length <= (isGin ? 2 : 0)) {
        if (isGin) finish(null, 'Only two stock cards remain. Dead deal.')
        else show()
        return
      }
      let temp = [...b, last(t)],
        drop = meldDrop(temp, last(t), game),
        use = game(temp.filter((c) => c !== drop)) > game(b)
      let c = use ? t.pop() : d.pop()
      b.push(c)
      let discard = meldDrop(b, use ? c : null, game)
      t.push(remove(b, discard))
      g.msg =
        'Rival drew from ' + (use ? 'discard' : 'stock') + ' and discarded ' + face(discard) + '.'
      if (isGin && gin(b) <= 6) {
        g.knocker = 1
        show()
      } else if (!isGin && (g.knocker === 0 || thirty(b) === 31 || !d.length)) show()
      else if (isGin && d.length <= 2) finish(null, 'Two stock cards left. Dead deal.')
      return
    }
    if (id === 23) {
      if (g.cpu) fish(1, R(pick(b)))
      else fish(0, R(x))
      return
    }
    if (id === 24) {
      let v = b.splice(x, 1)[0]
      a.push(v)
      clearPairs(a)
      g.msg = 'You drew ' + face(v) + '.'
      if (!settle()) {
        let w = pick(a)
        b.push(remove(a, w))
        clearPairs(b)
        shuffle(b)
        sort(a)
        g.msg += ' Rival took ' + face(w) + '.'
        settle()
      }
      return
    }
    if (id === 26) {
      if (!g.choices) {
        g.c = x
        g.choices = catches(t, x)
        if (g.choices.length > 1) return
        x = 0
      }
      if (x === -1) {
        g.choices = null
        return
      }
      scPlay(0, g.c, g.choices[x] || [])
      g.choices = null
      let opts = b.flatMap((c) => {
        let z = catches(t, c)
        return (z.length ? z : [[]]).map((h) => [c, h])
      })
      let [c, h] = best(
        opts,
        ([c, h]) =>
          h.length + (h.includes(19) ? 8 : 0) + (h.length && h.length === t.length ? 5 : 0),
      )
      scPlay(1, c, h)
      g.msg =
        'Rival played ' + face(c) + (h.length ? ' and took ' + h.map(face).join(' ') : '') + '.'
      if (!a.length) {
        if (d.length) {
          a.push(...d.splice(0, 3))
          b.push(...d.splice(0, 3))
        } else scScore()
      }
      return
    }
    if ([25, 27, 29].includes(id)) {
      if (g.choose) {
        g.suit = x
        g.choose = false
      } else if (x === -1) {
        refillIfEight()
        if (id === 25 && d.length) a.push(d.pop())
      } else {
        advance(a, x)
        if (id === 25 && R(x) === 8 && a.length) {
          g.choose = true
          return
        }
      }
      cpu()
      sort(a)
      return
    }
  }
  let rival = cap('Rival · ' + b.length + ' cards'),
    mine = cap('Your hand'),
    stock = cap(d.length + ' in stock'),
    showB = g.end ? hand(b) : rival
  if (id === 0) {
    let n = bj(a),
      out = d.concat(b.slice(1)),
      bust = out.filter((c) => bj([...a, c]) > 21).length
    let holes = out.filter((c) => bj([b[0], c]) !== 21),
      prob =
        sum(holes.map((c) => bust - Number(bj([...a, c]) > 21))) / (holes.length * (out.length - 1))
    return [
      cap('Dealer' + (g.end ? ' · ' + bj(b) : '')) +
        hand(g.end ? b : [b[0], -1]) +
        '<div class="score center">' +
        n +
        '</div>' +
        hand(a) +
        mine,
      'Hit or stand?',
      'Aim for 21. Dealer shows ' + face(b[0]) + '.',
      action('Hit', 1) + action('Stand', 0, 'outline'),
      bust +
        ' of ' +
        out.length +
        ' unseen cards would bust this hand (' +
        Math.round(100 * prob) +
        '% next-card risk after ruling out dealer blackjack). The dealer’s hidden card is also unknown.',
    ]
  }
  if (id === 18 || id === 20) {
    let inside = d.filter((c) => H(c) > H(t[0]) && (id === 18 || H(c) < H(t[1]))).length
    return [
      cap('Call ' + Math.min(10, g.n + (g.reveal == null ? 1 : 0)) + ' of 10') +
        hand(t) +
        '<div class="center score">' +
        g.score +
        ' correct</div>',
      id === 18 ? 'Higher or lower?' : 'Inside or outside?',
      id === 18
        ? 'Predict the next rank. Ties do not count.'
        : 'Predict whether the next card is strictly between these ranks.',
      g.reveal != null
        ? action('Continue', -1)
        : action(id === 18 ? 'Higher' : 'Inside', 1) +
          action(id === 18 ? 'Lower' : 'Outside', 0, 'outline'),
      g.reveal != null
        ? 'Review the revealed card before continuing.'
        : inside +
          ' of ' +
          d.length +
          ' unseen cards are ' +
          (id === 18 ? 'higher.' : 'inside the gap.'),
    ]
  }
  if (id === 19)
    return [
      cap('Rival') + hand(g.end ? b : b.map(() => -1)) + hand(a, true, sel) + cap(poker(a).name),
      'Select discards',
      'Choose cards to replace, or keep all five.',
      action(sel.length ? 'Replace ' + sel.length : 'Keep all', -1),
      'Keep pairs together. A four-card flush has nine possible suited draws.',
    ]
  if ([2, 28].includes(id))
    return [
      showB +
        '<div class="hand piles">' +
        card(d.length ? -1 : null, g.draw || g.pending ? '' : 'act(-1)', 'stock') +
        card(last(t), g.draw || g.pending ? '' : 'act(-2)').replace(' class', ' data-drop class') +
        '</div>' +
        cap(d.length + ' in stock · Discard pile') +
        hand(a, g.draw).replace(' class', (g.draw ? '' : ' data-drop') + ' class') +
        mine,
      (isGin ? 'Deadwood · ' : 'Best suit · ') + Math.abs(game(a)),
      g.pending
        ? 'Knock to compare hands, or let your rival play.'
        : g.draw
          ? 'Tap or drag a card to the discard pile.'
          : 'Take the top discard or draw a hidden card.',
      g.pending
        ? action('Knock', -3) + action('Continue', -4, 'outline')
        : g.draw
          ? ''
          : action('Stock', -1) +
            action('Discard pile', -2, 'outline') +
            (!isGin ? action('Knock', -3, 'outline') : ''),
      g.draw
        ? 'Consider discarding ' + face(meldDrop(a, g.ban, game)) + '.'
        : isGin
          ? 'Keep sequences and groups. Knock after discarding with 10 or fewer deadwood points.'
          : 'Try to gather three cards in one suit.',
    ]
  if (id === 23)
    return [
      '<div data-drop>' + rival + '</div>' + stock + hand(a, !g.cpu) + mine,
      'Books · ' + g.books.join(' / '),
      g.cpu ? 'Your rival asks next.' : 'Choose a rank in your hand to request all matching cards.',
      g.cpu ? action('Rival’s turn', -1) : '',
      'Remember ranks your rival requested. Your book total appears first.',
    ]
  if (id === 24)
    return [
      cap('Pick from your rival') +
        '<div class="hand">' +
        b.map((c, i) => card(-1, 'act(' + i + ')')).join('') +
        '</div><div data-drop>' +
        hand(a) +
        '</div>' +
        mine,
      'Avoid the queen',
      'Draw a face-down card. Pairs disappear automatically.',
      '',
      'With hidden shuffled cards, every position has the same chance of holding a queen.',
    ]
  if (id === 26)
    return [
      rival +
        '<div data-drop>' +
        hand(t) +
        '</div>' +
        cap('Table · J = 8, Q = 9, K = 10') +
        hand(a, !g.choices) +
        cap(
          'Cards taken ' +
            g.take.map((q) => q.length).join(' / ') +
            ' · Sweeps ' +
            g.sweep.join(' / '),
        ),
      g.choices ? 'Choose a capture' : 'Sweep the table',
      g.choices
        ? 'You played ' + face(g.c) + '. Choose the cards to take.'
        : 'Tap a card to capture its value, or leave it on the table.',
      g.choices
        ? g.choices.map((h, i) => action(h.map(face).join(' + '), i)).join('') +
          action('Cancel', -1, 'outline')
        : '',
      'The 7♦ scores its own point. For primiera, collect one strong card per suit. Sevens beat sixes, then aces, 5, 4, 3, 2 and courts.',
    ]
  let z = playable(a),
    rows =
      id === 29
        ? arr(4)
            .map((i) => {
              let h = sort(t.filter((c) => S(c) === i))
              return cap(suits[i] + '   ' + (h.length ? face(h[0]) + '  –  ' + face(last(h)) : '—'))
            })
            .join('')
        : ''
  return [
    rival +
      '<div data-drop>' +
      (rows || hand(t.slice(-1))) +
      '</div>' +
      (id === 25
        ? cap('Active suit ' + suits[g.suit])
        : id === 27
          ? '<div class="center score">' + g.n + '</div>'
          : '') +
      (a.length > 13
        ? hand(a.slice(0, 13), true, [], z) + hand(a.slice(13), true, [], z)
        : hand(a, !g.choose, [], z)) +
      mine,
    g.choose
      ? 'Name a suit'
      : id === 29
        ? 'Build the rows'
        : id === 27
          ? 'Stay under 100'
          : 'Match the pile',
    g.choose
      ? 'Choose the new active suit.'
      : z.length
        ? 'Play any bright card.'
        : 'No legal play. Pass the turn.',
    g.choose
      ? arr(4)
          .map((i) => action(suits[i], i))
          .join('')
      : !z.length
        ? action(id === 25 ? 'Draw and pass' : 'Pass', -1)
        : '',
    catalog[id][3],
  ]
}
