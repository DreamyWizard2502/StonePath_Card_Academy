const $ = (id) => document.getElementById(id),
  app = $('app'),
  pop = $('pop'),
  names = ['Bridge', 'Whist', 'Piquet'],
  games = [],
  progress = [0, 0, 0, 0]
let k = -1,
  learn = false,
  g,
  timer,
  msg = '',
  right = false
function btn(t, fn, cl = 'outline', dis = false) {
  return (
    '<button class="' +
    cl +
    '" onclick="' +
    fn +
    '" ' +
    (dis ? 'disabled' : '') +
    '>' +
    t +
    '</button>'
  )
}
function dialog(t, txt, act = btn('Got it', 'pop.close()', 'primary')) {
  pop.innerHTML = '<h2>' + t + '</h2>' + txt + '<div class=actions>' + act + '</div>'
  pop.showModal()
}
function save() {
  try {
    localStorage.setItem('stonepath-1', JSON.stringify({ games, progress }))
  } catch {}
}
try {
  let prev = JSON.parse(localStorage.getItem('stonepath-1'))
  if (prev && prev.games && prev.progress?.length === 4) {
    for (let j = 0; j < 4; j++) {
      if (prev.games[j]?.k === j) games[j] = prev.games[j]
      progress[j] = prev.progress[j] || 0
    }
  }
} catch {}
function home() {
  location.href = '../../../index.html'
}
function init(i, old) {
  return i === 2 ? piquet(old) : deal(i, old)
}
function openGame(i, l) {
  clearTimeout(timer)
  k = i
  learn = l
  msg = ''
  right = false
  document.body.className = 'inside'
  $('nav').innerHTML =
    '<nav>' +
    btn('Learn', 'openGame(k,true)', l ? 'active' : '') +
    btn('Play', 'openGame(k,false)', l ? '' : 'active') +
    '</nav>' +
    btn('Rules', 'rules()', 'soft')
  if (l) lesson(progress[k])
  else {
    g = games[k]
    if (!g || (g.phase === 'over' && (k === 0 || g.finished))) g = games[k] = init(k)
    render()
  }
}
function frame(stage, panel) {
  academySave()
  save()
  const phase = learn
    ? ''
    : g.phase === 'over'
      ? 'over'
      : g.phase === 'trick'
        ? 'next'
        : g.phase === 'play' && mine()
          ? 'drag'
          : 'wait'
  motion.paint(
    app,
    '<div class="row spread">' +
      btn('← Academy', 'home()', 'soft') +
      '<h3 style="margin:0">' +
      names[k] +
      '</h3>' +
      (learn ? btn('Start over', 'lesson(0)', 'soft') : btn('New game', 'resetAsk()', 'soft')) +
      '</div><div class="game"' +
      (learn ? '' : ' data-live="' + phase + '"') +
      '><div>' +
      stage +
      '</div><section aria-live=polite>' +
      panel +
      '</section></div>',
    learn ? 'lesson' : 'table' + k + '.' + g.number,
  )
}
function resetAsk() {
  clearTimeout(timer)
  dialog(
    'Start again?',
    '<p>This replaces the current ' + names[k] + ' game and its score.</p>',
    btn('Keep playing', 'pop.close()') + btn('New game', 'pop.close();fresh()', 'primary'),
  )
  pop.onclose = () => {
    pop.onclose = null
    render()
  }
}
function fresh(old) {
  g = games[k] = init(k, old)
  msg = ''
  render()
}
// The table has the color of the game's cover in the library (palettes in core.js).
const mat = () => `style="--mat:${['#985a32,#572e25', '#934b57,#542232', '#437082,#184758'][k]}"`
function note(t, body) {
  return '<div class=note><div class=tiny>' + t + '</div>' + body + '</div>'
}
function card(x, fn = '', cl = '', dis = false) {
  let tag = fn ? 'button' : 'div'
  return (
    '<' +
    tag +
    ' class="card ' +
    cl +
    ([1, 2].includes(suit(x)) ? ' red' : '') +
    '" aria-label="' +
    face(x) +
    '" ' +
    (fn && !dis ? 'onclick="' + fn + '"' : '') +
    (dis ? ' aria-disabled="true" tabindex="-1"' : '') +
    '><span>' +
    ranks[rank(x)] +
    '<br>' +
    suits[suit(x)] +
    '</span><i style="--r:' +
    rank(x) +
    ';--s:' +
    suit(x) +
    '"></i></' +
    tag +
    '>'
  )
}
function hand(h, active = false) {
  return (
    '<div class=hand>' +
    h
      .map((x) =>
        card(
          x,
          active ? 'playCard(' + x + ')' : '',
          active && g.sel?.includes(x) ? 'picked' : '',
          active && g.phase === 'play' && !options(h, g.t).includes(x),
        ),
      )
      .join('') +
    '</div>'
  )
}
function rules() {
  let core =
    '<p>A trick is one card from each player. Follow the first suit if you can. The highest trump wins, otherwise the highest card of the first suit wins. Aces are high. The winner leads next.</p>'
  dialog(
    names[k] + ' rules',
    [
      core +
        '<p>You sit South with North. Bid the tricks above six you expect to win. Strains rise from clubs to diamonds, hearts, spades, then no trump. Three passes after a bid end the auction. Double challenges the opposing contract. Redouble raises those stakes again.</p><p>The first partner who bid the winning strain declares. After the opening lead the other hand becomes dummy. You play both hands on a North–South contract. On defense you play South only.</p><p>Each deal uses non-vulnerable duplicate scoring. NT means no trump. Your partnership total is shown first. The computer uses simple natural bids, without conventions.</p>',
      core +
        '<p>South and North play against West and East. The dealer’s last card sets trump. The player to the dealer’s left leads. If you can’t follow suit, you may play any card.</p><p>Every trick above six earns a point. First to five wins. This version omits honors.</p>',
      core +
        '<p>Two players use 7 through ace. Elder exchanges 1–5 cards, younger exchanges at least one from the remainder of eight. Elder leads. No trumps.</p><p>Best long suit earns its length. Ties compare card values. Best run scores all your runs of 3 or more, with 10 extra per run of 5+. Best set scores your triples (3) and fours (14) of tens or higher. Exact ties cancel. Declarations are automatic.</p><p>Earn 1 for leading, 1 for winning as follower and 1 for taking the last trick. Majority adds 10, a sweep adds 40 instead. Highest score after six deals wins. A tie adds two deals.</p>',
    ][k],
  )
}
const courses = [
  [
    [
      'Count your tricks',
      'North is your partner. A bid promises six tricks plus the number you say. Hearts would be trump in a heart contract.',
      'Contract • 2♥',
      'How many tricks do you need?',
      [],
      ['Two', 'Eight', 'Ten'],
      1,
      'Six plus two makes eight. Together you must win eight of the thirteen tricks.',
    ],
    [
      'Raise the bid',
      'At the same level, the suits rise from clubs to diamonds, hearts, spades and no trump. A new bid must be higher.',
      'West bids 1♥',
      'Which is the cheapest higher bid?',
      [],
      ['1♦', '1♠', '2♣'],
      1,
      'Spades outrank hearts. You can bid 1♠ without promising another trick.',
    ],
    [
      'Play the dummy',
      'After the opening lead, declarer controls both hands. The exposed partner hand is the dummy. West has led the king of clubs.',
      'West led K♣ • No trump',
      'Tap the card in dummy that wins this trick.',
      [0, 12, 36],
      null,
      12,
      'Your ace beats the king. Dummy won, so the next lead comes from dummy.',
    ],
    [
      'Defend a contract',
      'The other side is playing 3NT. They need nine tricks. Your job is to keep them below nine.',
      'Contract • 3NT',
      'How many tricks guarantee your defense succeeds?',
      [],
      ['Four', 'Five', 'Six'],
      1,
      'Take five and only eight remain. NT means no trump, so the highest card of the led suit wins.',
    ],
  ],
  [
    [
      'Follow suit',
      'Four players each play one card. These four cards form a trick. You must match the first card’s suit whenever you can.',
      'West led 8♥ • Spades trump',
      'Tap the only legal card in your hand.',
      [12, 28, 51],
      null,
      28,
      'Play the 4♥. Even the ace of trumps must wait when you hold a heart.',
    ],
    [
      'Win a trick',
      'If nobody plays a trump, the highest card of the suit led wins. Aces are high. You play last.',
      'West 8♦ · North 10♦ · East Q♦',
      'Which of your cards wins?',
      [14, 21, 24],
      null,
      24,
      'The king beats the queen. You take the trick and lead next.',
    ],
    [
      'Use a trump',
      'You have no clubs, so you may play any card. Even the lowest trump beats an ace of another suit.',
      'West A♣ · North 5♣ · East 9♣  /  Spades trump',
      'Play your winning card.',
      [25, 38, 39],
      null,
      39,
      'The 2♠ is a trump. You win despite the ace of clubs.',
    ],
    [
      'Help your partner',
      'You and North share a score. If your partner is already winning and you play last, save your high cards.',
      'West 4♠ · North K♠ · East 9♠',
      'Win as a team and keep the ace for later.',
      [40, 51, 23],
      null,
      40,
      'The 3♠ lets North win. Take eight tricks together and you score two points, one for each above six.',
    ],
  ],
  [
    [
      'Trade your cards',
      'Each player gets twelve cards, 7 through ace. Elder exchanges first. Here is part of your hand. Keep cards that work together.',
      'Exchange • One discard',
      'Tap the isolated low card to keep your heart run.',
      [5, 34, 35, 36, 37],
      null,
      5,
      'The 7♣ adds little here. Keep 10 through king of hearts for a run of four.',
    ],
    [
      'Find the point',
      'Your longest suit is called your point. The player with the longer suit scores its length. Ties compare the card values.',
      'Longest suit • Rival has four',
      'What does this five-card suit earn?',
      [18, 19, 22, 23, 25],
      ['Five points', 'Ten points', 'Fifteen points'],
      0,
      'You earn five for the point. Runs and sets are scored separately.',
    ],
    [
      'Build a sequence',
      'A run needs at least three consecutive ranks in a suit. Runs of five or more earn their length plus ten.',
      'Best sequence • Hearts',
      'What is this winning run worth?',
      [34, 35, 36, 37, 38],
      ['Five', 'Fourteen', 'Fifteen'],
      2,
      'A five-card run earns fifteen. A player with the best run scores all their qualifying runs.',
    ],
    [
      'Score a set',
      'A set needs three or four cards of the same rank, tens or higher. Three score 3, four score 14.',
      'You hold Q♣ Q♦ Q♥',
      'Tap the card that completes four queens.',
      [46, 49, 51],
      null,
      49,
      'The fourth queen makes 14. After declarations, play twelve tricks without trumps. Follow suit whenever possible.',
    ],
    [
      'Take the lead',
      'Earn a point for leading. As the follower, earn one for beating the lead and take the next lead.',
      'Rival led J♠',
      'Win this trick with your lowest winning card.',
      [44, 49, 51],
      null,
      49,
      'The queen wins and saves your ace. Taking more than six tricks also earns a ten-point majority bonus.',
    ],
  ],
]
function lesson(n) {
  progress[k] = n
  msg = ''
  right = false
  showLesson()
}
function answer(v) {
  let l = courses[k][progress[k]]
  right = v === l[6]
  msg = right
    ? l[7]
    : [
        'Add six to a bid, or check the order of suits. For defense, count what remains out of 13.',
        'Check the led suit first. Save high cards when your partner is winning.',
        'Look at suit, rank and the scoring rule above.',
      ][k]
  showLesson()
}
function showLesson() {
  let list = courses[k],
    n = progress[k],
    l = list[n],
    last = n === list.length - 1
  let stage =
    '<div class="felt quiz" ' +
    mat() +
    '><div class=caption>' +
    l[2] +
    '</div>' +
    (l[4].length
      ? '<div class=hand>' +
        l[4]
          .map((x) =>
            card(x, l[5] || right ? '' : 'answer(' + x + ')', right && x === l[6] ? 'picked' : ''),
          )
          .join('') +
        '</div>'
      : '<h1>' + ['♣  ♦  ♥  ♠', '♣  ♦  ♥  ♠', '', '3 NT'][n] + '</h1>') +
    '<div class=caption>' +
    (l[5] ? 'Choose an answer' : right ? 'Correct' : 'Select a card') +
    '</div></div>'
  frame(
    stage,
    '<div class=eyebrow>Lesson 0' +
      (n + 1) +
      ' / 0' +
      list.length +
      '</div><div class=steps>' +
      list
        .map((a, i) =>
          btn('', 'lesson(' + i + ')', i <= n ? 'past' : '').replace(
            '<button',
            '<button aria-label="Lesson ' + (i + 1) + '"',
          ),
        )
        .join('') +
      '</div><h2>' +
      l[0] +
      '</h2><p>' +
      l[1] +
      '</p>' +
      btn('Learn from the very beginning', 'fullLesson()', 'outline') +
      note(right ? 'Well played' : msg ? 'Try again' : 'Your turn', msg || l[3]) +
      (!right && k !== 3 && l[5]
        ? l[5].map((x, i) => btn(x, 'answer(' + i + ')', 'choice outline')).join('')
        : '') +
      '<div class=actions>' +
      (right
        ? btn(
            last ? 'Play ' + names[k] + ' →' : 'Next lesson →',
            last ? 'openGame(k,false)' : 'lesson(' + (n + 1) + ')',
            'primary',
          ) + btn('Retry', 'lesson(' + n + ')')
        : btn('Show me', 'reveal()', 'soft') +
          (n ? btn('Previous', 'lesson(' + (n - 1) + ')', 'muted') : '')) +
      '</div>',
  )
}
function reveal() {
  let l = courses[k][progress[k]]
  {
    msg = 'Try ' + (l[5] ? l[5][l[6]] : face(l[6])) + '. ' + l[7]
    showLesson()
  }
}
function fullLesson() {
  location.href = '../../../index.html?learn=' + academyId
}
function mine() {
  return g.turn === 0 || (k === 0 && g.side === 0 && g.turn === 2 && g.phase === 'play')
}
function call(b) {
  auction(g, b)
  msg = ''
  render()
}
function playCard(x) {
  msg = ''
  if (g.phase === 'exchange') {
    if (g.sel.includes(x)) g.sel = g.sel.filter((y) => x !== y)
    else if (g.sel.length < g.max) g.sel.push(x)
    else msg = 'Deselect a card before adding another.'
  } else if (g.phase === 'play' && mine() && options(g.h[g.turn], g.t).includes(x)) lay(g, x)
  render()
}
function historyBox() {
  dialog(
    'Deal record',
    '<p>' +
      (k === 0
        ? g.calls.map((a) => seat[a.i] + ' ' + bidName(a.b)).join(' · ')
        : k === 2
          ? g.notes?.join('<br>') || 'No declarations yet.'
          : 'Trump ' + suits[g.tr]) +
      '</p><p>' +
      (g.log.map((s, i) => i + 1 + '. ' + s).join('<br>') || 'No tricks completed.') +
      '</p>',
  )
}
function coach() {
  g.sel = discards(g.h[0], g.max)
  msg = 'These are the cards that help least. Tap one to keep it.'
  render()
}
// One hint for the Hint button and for a quiet minute. It never plays or changes a pick.
function advice() {
  if (g.phase === 'bid') {
    if (!mine()) return
    let b = bidAI(g)
    return {
      text:
        'Your high cards count ' +
        hcp(g.h[0]) +
        ' points (A 4, K 3, Q 2, J 1). ' +
        (b === 'Pass'
          ? 'That is not enough to bid safely. Pass.'
          : 'Try ' + bidName(b) + ', a promise of ' + (7 + Math.floor(b / 5)) + ' tricks.'),
      find: b === 'Pass' ? ["call('Pass')"] : ['call(+$("bid").value)'],
    }
  }
  if (g.phase === 'exchange')
    return {
      text: 'Swap the glowing cards. They do not belong to a run, a set or your longest suit.',
      find: discards(g.h[0], g.max).map((x) => 'playCard(' + x + ')'),
    }
  if (g.phase === 'play') {
    if (!mine()) return
    let x = suggest(g),
      wins = g.t.length && winner([...g.t, { i: g.turn, x }], g.tr) === g.turn
    return {
      text:
        'Play ' +
        face(x) +
        '. ' +
        (!g.t.length
          ? rank(x) === 12
            ? 'An ace is the strongest lead you have.'
            : 'Lead low and keep your strong cards.'
          : k !== 2 && winner(g.t, g.tr) % 2 === g.turn % 2
            ? 'Your partner is already winning, so save your strong cards.'
            : wins
              ? 'It wins with the lowest card that can.'
              : 'You cannot win this one, so give up something small.'),
      find: ['playCard(' + x + ')'],
      to: (k === 2 ? '.duel > div:first-child' : '.seat' + g.turn) + ' .circle',
    }
  }
  return { text: 'Have a look at the result, then carry on.', next: true }
}
function giveHint(auto) {
  const h = !learn && advice()
  if (!h) return
  const buttons = [...document.querySelectorAll('[data-live] [onclick]')]
  motion.hint({
    text: (auto ? 'Need a nudge? ' : '') + h.text,
    from: h.next
      ? [document.querySelector('[data-live] .actions .primary')]
      : h.find.map((f) => buttons.find((b) => b.getAttribute('onclick') === f)),
    to: h.to && document.querySelector('[data-live] ' + h.to),
  })
}
function whyNot() {
  return g.t.length ? 'You have a ' + suits[suit(g.t[0].x)] + ', so you must play one.' : ''
}
function render() {
  clearTimeout(timer)
  if (learn) return showLesson()

  let duo = k === 2,
    bridge = k === 0,
    p = g.phase,
    tr = suits[g.tr] || 'NT',
    on = p === 'play' && mine(),
    over = p === 'over',
    hTitle = '',
    explain = '',
    task = '',
    buttons = '',
    table = '',
    bid = '',
    stats = '',
    title = duo ? 'Piquet' : bridge ? 'Contract bridge' : 'Whist'
  let showDummy = bridge && g.dummy !== undefined && (g.t.length || g.log.length)
  let control = bridge && g.side === 0 && showDummy
  let top = showDummy ? (control ? 2 : g.dummy) : null
  let contract =
    bridge && g.high >= 0
      ? bidName(g.high) +
        { 1: '', 2: ' ×2', 4: ' ×4' }[g.mult] +
        ' • ' +
        (g.decl !== undefined ? seat[g.decl] : '')
      : ''
  if (p === 'bid') {
    table =
      '<div class=auction>' +
      seat.map((x) => '<b>' + x + '</b>').join('') +
      '<span></span>'.repeat(g.dealer) +
      g.calls.map((a) => '<span>' + bidName(a.b) + '</span>').join('') +
      '</div>'
    hTitle = 'The auction'
    explain =
      'You are South. North is your partner. Promise six tricks plus your bid. Bid higher than the last call or pass.'
    if (mine()) {
      let opts = calls(g),
        bids = opts.filter((x) => typeof x === 'number')
      task =
        'Your hand has ' +
        hcp(g.h[0]) +
        ' high-card points. ' +
        (g.high < 0 ? 'No bid yet.' : 'Highest bid is ' + contract)
      if (bids.length)
        bid =
          '<div class=bidgrid><select id=bid aria-label="Choose bid">' +
          bids
            .map(
              (b) =>
                '<option value="' +
                b +
                '" ' +
                (bidAI(g) === b ? 'selected' : '') +
                '>' +
                bidName(b) +
                ' • ' +
                (7 + Math.floor(b / 5)) +
                ' tricks</option>',
            )
            .join('') +
          '</select>' +
          btn('Bid', 'call(+$(&quot;bid&quot;).value)', 'primary') +
          '</div><br>'
      buttons =
        opts
          .filter((x) => typeof x === 'string')
          .map((x) => btn(x, "call('" + x + "')"))
          .join('') + btn('Hint', 'giveHint()', 'soft')
    }
  } else if (p === 'exchange' || p === 'declare') {
    table =
      '<div class=duel>' + [0, 1, 2].map(() => '<div class="card back"></div>').join('') + '</div>'
    if (p === 'exchange') {
      hTitle = 'Exchange cards'
      explain =
        'You are ' +
        (g.elder
          ? 'younger. Your rival exchanged five.'
          : 'elder. You exchange first and lead the first trick.') +
        ' Select 1–' +
        g.max +
        ' discards. Keep runs, long suits and high cards.'
      task = g.sel.length + ' selected. Tap a raised card to keep it.'
      buttons =
        btn('Exchange', 'exchange(g);msg=&quot;&quot;;render()', 'primary', !g.sel.length) +
        btn('Suggest', 'coach()')
    } else {
      hTitle = 'Declarations'
      explain =
        'Your best combinations are listed first, then your rival’s. Point ties use total value. Runs show length and top rank.'
      task = g.notes.join('<br>')
      buttons = btn('Start tricks', 'g.phase=&quot;play&quot;;render()', 'primary')
    }
  } else {
    let slot = (i) => {
      let x = g.t.find((t) => t.i === i),
        label = duo
          ? ['You', 'Rival'][i]
          : seat[i] +
            (i === 0 ? ' · You' : i === 2 ? ' · Partner' : '') +
            (showDummy && i === g.dummy ? ' · Dummy' : '')
      return (
        '<div class="' +
        (duo ? '' : 'seat seat' + i) +
        '"><span class="' +
        ((g.turn === i && p === 'play') || (g.w === i && p === 'trick') ? 'turn' : '') +
        '">' +
        label +
        '</span>' +
        (x
          ? card(x.x)
          : '<div class=circle>' + (g.turn === i && p === 'play' ? '●' : '') + '</div>') +
        '</div>'
      )
    }
    table =
      '<div class="' +
      (duo ? 'duel' : 'table') +
      '" data-drop>' +
      g.h.map((a, i) => slot(i)).join('') +
      '</div>'
    if (p === 'play') {
      hTitle = mine()
        ? g.turn === 2
          ? 'Play North'
          : 'Your play'
        : (duo ? 'Rival' : seat[g.turn]) + ' plays'
      explain = bridge
        ? contract +
          ' · ' +
          g.need +
          ' tricks needed. ' +
          (g.side === 0 ? 'You play both partnership hands.' : 'Defend with North.')
        : duo
          ? 'No trumps. Score one for leading and one for taking the other player’s lead.'
          : 'North is your partner. The dealer showed ' +
            face(g.shown) +
            ', so ' +
            tr +
            ' is trump. First team to 5 wins.'
      task = !mine()
        ? 'Choosing a card…'
        : !g.t.length
          ? 'Lead any card from ' + (g.turn === 2 ? 'North’s' : 'your') + ' hand.'
          : options(g.h[g.turn], g.t).some((x) => suit(x) === suit(g.t[0].x))
            ? 'Follow ' + suits[suit(g.t[0].x)] + '. The led card was ' + face(g.t[0].x) + '.'
            : 'You’re out of the led suit. Play any card.'
      if (mine()) buttons = btn('Hint', 'giveHint()', 'primary')
    }
    if (p === 'trick') {
      let cardWin = g.t.find((a) => a.i === g.w).x
      hTitle = (duo ? ['You', 'Rival'][g.w] : seat[g.w]) + (duo && g.w === 0 ? ' win' : ' wins')
      explain =
        'Trick ' +
        g.log.length +
        ' of ' +
        (duo ? 12 : 13) +
        ' · ' +
        g.t.map((a) => face(a.x)).join('  →  ')
      task =
        face(cardWin) +
        ' wins ' +
        (suit(cardWin) === g.tr
          ? 'as the highest trump.'
          : 'as the highest card of the led suit.') +
        (g.h[0].length ? ' The winner leads next.' : '')
      buttons = btn(g.h[0].length ? 'Next trick →' : 'See score', 'collect(g);render()', 'primary')
    }
    if (over) {
      hTitle = g.finished ? 'Game over' : 'Deal complete'
      explain = g.result
      task =
        'Total • ' +
        (duo ? 'You' : 'North–South') +
        ' ' +
        g.score[0] +
        ' · ' +
        (duo ? 'Rival' : 'East–West') +
        ' ' +
        g.score[1]
      buttons = btn(
        g.finished ? 'Play again' : 'Next deal →',
        g.finished ? 'fresh()' : 'fresh(g)',
        'primary',
      )
    }
  }
  if (p === 'bid' && !mine()) task = seat[g.turn] + ' is bidding…'
  if ((p === 'bid' || p === 'play') && !mine())
    timer = setTimeout(() => {
      if (p === 'bid') call(bidAI(g))
      else {
        lay(g, suggest(g))
        render()
      }
    }, 680)
  let who = duo ? 'You / Rival' : 'N–S / E–W'
  stats =
    '<div class=stats><span>' +
    who +
    '   ·   <b>' +
    g.score.join(' / ') +
    '</b></span><span>Tricks <b>' +
    g.count.join(' / ') +
    '</b></span><span>' +
    (duo
      ? 'Deal points <b>' + g.pts.join(' / ')
      : p === 'bid'
        ? 'Dealer <b>' + seat[g.dealer]
        : 'Trump <b>' + tr) +
    '</b></span></div>'
  let stage =
    stats +
    '<div class=felt ' +
    mat() +
    '>' +
    (showDummy && !over
      ? '<div class=caption>' +
        seat[top] +
        (top === g.dummy ? ' · Dummy' : ' · Partner') +
        '</div>' +
        hand(g.h[top], on && g.turn === top)
      : '') +
    table +
    (!over
      ? '<div class=caption>' +
        (duo ? 'Your hand' : 'South · Your hand') +
        '</div>' +
        hand(g.h[0], p === 'exchange' || (on && g.turn === 0))
      : '') +
    '</div>'
  frame(
    stage,
    '<div class=eyebrow>' +
      title +
      ' · Deal ' +
      g.number +
      '</div><h2 style="margin-top:15px">' +
      hTitle +
      '</h2><p>' +
      explain +
      '</p>' +
      note(msg ? 'Coach' : over ? 'Score' : 'At the table', msg || task) +
      bid +
      '<div class=actions>' +
      buttons +
      btn('Record', 'historyBox()', 'soft') +
      '</div>',
  )
}
const params = new URLSearchParams(location.search),
  academyId = [4, 1, 5][Number(params.get('game'))]
function academySave() {
  try {
    let store = JSON.parse(localStorage.getItem('academy4') || '{}')
    store.lessons ??= {}
    store.sessions ??= {}
    store.stats ??= {}
    if (learn && right && progress[k] === courses[k].length - 1) store.lessons[academyId] = true
    if (!learn && g) {
      let matchDone = g.phase === 'over' && (k === 0 || g.finished)
      store.sessions[academyId] = { end: matchDone }
      if (matchDone && !g.counted) {
        g.counted = true
        let a = (store.stats[academyId] ??= { n: 0, w: 0 })
        a.n++
        if (
          k === 0 ? g.high >= 0 && bridgeScore(g) > 0 === (g.side === 0) : g.score[0] > g.score[1]
        )
          a.w++
      }
    }
    localStorage.setItem('academy4', JSON.stringify(store))
  } catch {}
}
if (academyId === undefined) home()
else openGame(Number(params.get('game')), params.get('mode') === 'learn')
