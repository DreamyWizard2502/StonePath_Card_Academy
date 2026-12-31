const labnames = ['Expected value', 'Conditional probability', 'Bayesian reasoning', 'Game theory'],
  labdesc = [
    'Compare a guaranteed result with drawing for points.',
    'Recount possible cards after learning one clue.',
    'Use an observed card to update a hidden-deck estimate.',
    'Choose a bluff frequency that makes calling and folding equally attractive.',
  ]
let lab,
  q,
  answered = false
function showLabs() {
  tabs(1)
  app.innerHTML =
    '<div class=eyebrow>Four interactive drills</div><h1 style="margin-top:12px">The skill lab</h1><p>Use a small deck to practice the math behind a decision. Every example uses points.</p><div class=labgrid>' +
    labnames
      .map(
        (n, i) =>
          '<div class=panel><div class=eyebrow>0' +
          (i + 1) +
          ' · ' +
          (data.labs[i] || 0) +
          ' correct</div><h2>' +
          n +
          '</h2><p>' +
          labdesc[i] +
          '</p>' +
          btn('Start drill →', 'exercise(' + i + ')', 'primary') +
          '</div>',
      )
      .join('') +
    '</div>'
  scrollTo(0, 0)
}
function exercise(i) {
  lab = i
  answered = false
  let z = shuffle(arr(52)),
    h = z.splice(0, 6),
    title,
    ask,
    explain,
    ans,
    opts,
    stage
  if (!i) {
    let count = h.filter(red).length
    while (!count || count === 6) {
      h = shuffle(arr(52)).slice(0, 6)
      count = h.filter(red).length
    }
    let bonus = pick([6, 12, 18]),
      ev = (count * bonus) / 6,
      secure = ev + pick([-1, 0, 1])
    title = 'One random card'
    ask =
      'A red card earns ' +
      bonus +
      ' points. Black earns zero. You can take ' +
      secure +
      ' points instead. Which option has higher average value?'
    opts = ['Draw', 'Take ' + secure, 'Same expected value']
    ans = ev === secure ? 2 : ev > secure ? 0 : 1
    explain =
      count +
      ' red cards out of 6. Draw value = ' +
      count +
      '/6 × ' +
      bonus +
      ' = ' +
      ev +
      ' points. Compare that with ' +
      secure +
      '.'
    stage = cap('Each card is equally likely') + hand(h)
  } else if (i === 1) {
    let color = pick([true, false])
    while (h.filter((c) => red(c) === color).length < 2 || h.every((c) => red(c) === color))
      h = shuffle(arr(52)).slice(0, 6)
    let pool = h.filter((c) => red(c) === color),
      target = pick(pool)
    title = 'A hidden choice'
    ask =
      'One of these cards was picked uniformly. You learn that it is ' +
      (color ? 'red' : 'black') +
      '. What is the chance it is the ' +
      face(target) +
      '?'
    opts = shuffle(['1 / ' + pool.length, '1 / 6', '0'])
    ans = opts.indexOf('1 / ' + pool.length)
    explain =
      'Only ' +
      pool.length +
      ' cards fit the clue. One of those is ' +
      face(target) +
      ', giving 1/' +
      pool.length +
      '.'
    stage = hand(h) + cap('Condition · ' + (color ? 'Red' : 'Black'))
  } else if (i === 2) {
    let a = pick([1, 2, 3, 4]),
      b = pick([1, 2, 3, 4].filter((n) => n !== a)),
      r = z.filter(red),
      black = z.filter((c) => !red(c)),
      make = (n) => [...r.splice(0, n), ...black.splice(0, 5 - n)]
    title = 'Which deck?'
    ask =
      'A fair coin picked deck A or B, then one random card came out red. What is the probability it came from A?'
    opts = shuffle([a + ' / ' + (a + b), b + ' / ' + (a + b), '1 / 2'])
    ans = opts.indexOf(a + ' / ' + (a + b))
    explain =
      'Equal starting odds and equal deck sizes give each card the same prior chance. Of the ' +
      (a + b) +
      ' red cards, ' +
      a +
      ' belong to A. The updated probability is ' +
      Math.round((100 * a) / (a + b)) +
      '%.'
    stage = cap('Deck A') + hand(make(a)) + cap('Deck B') + hand(make(b))
  } else {
    let loss = pick([1, 2, 3]),
      gain = pick([4, 5, 6]),
      n = gain + loss
    title = 'Bluff or value?'
    ask =
      'Your opponent can fold for zero or call. Calling wins ' +
      gain +
      ' points against your bluff and loses ' +
      loss +
      ' against your ace. What fraction of your plays should be bluffs to make them indifferent?'
    opts = shuffle([loss + ' / ' + n, gain + ' / ' + n, '1 / 2'])
    ans = opts.indexOf(loss + ' / ' + n)
    explain =
      'If p is the bluff fraction, calling earns ' +
      gain +
      'p − ' +
      loss +
      '(1 − p) on average. Set that equal to zero. Then ' +
      n +
      'p = ' +
      loss +
      ', so p = ' +
      loss +
      '/' +
      n +
      '. This applies to this payoff setup.'
    stage =
      cap('Bluff · Call wins ' + gain) + hand([40]) + cap('Value · Call loses ' + loss) + hand([39])
  }
  q = { ans, explain, opts }
  app.innerHTML =
    '<div class="row between">' +
    btn('← Skill lab', 'labs()') +
    '<h3>' +
    labnames[i] +
    '</h3></div><div class=stage><div class=felt style="justify-content:center">' +
    stage +
    '</div><div class=aside><div class=eyebrow>Practice problem</div><h2>' +
    title +
    '</h2><p>' +
    ask +
    '</p><div id=choices>' +
    opts.map((o, j) => btn(o, 'answerLab(' + j + ')', 'outline choice')).join('') +
    '</div></div></div>'
}
function answerLab(j) {
  if (answered) return
  answered = true
  if (j === q.ans) {
    tableCue('success')
    data.labs[lab] = (data.labs[lab] || 0) + 1
    save()
  }
  $('choices').innerHTML =
    note(j === q.ans ? 'Correct' : 'Answer · ' + q.opts[q.ans], q.explain) +
    btn('New problem →', 'exercise(lab)', 'primary')
}
