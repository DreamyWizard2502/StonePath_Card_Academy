const $ = (i) => document.getElementById(i),
  app = $('app'),
  pop = $('modal')
const ico = (n) =>
  '<svg viewBox="0 0 24 24" class=ico><path d="' +
  {
    lib: 'M3 4H10V11H3ZM14 4H21V11H14ZM3 15H10V22H3ZM14 15H21V22H14Z',
    lab: 'M9 3H15M10 3V10L3 20Q3 21 5 21H19Q21 21 21 20L14 10V3M7 15H17',
    stats: 'M4 20V13M11 20V4M18 20V9',
    search: 'M18 10A8 8 0 1 1 2 10A8 8 0 1 1 18 10M16 16L22 22',
    save: 'M6 3H18V21L12 16L6 21Z',
    book: 'M12 6Q7 3 2 5V19Q7 17 12 20Q17 17 22 19V5Q17 3 12 6V20',
    arrow: 'M3 12H21M14 5L21 12L14 19',
  }[n] +
  '"/></svg>'
function btn(t, fn, c = 'outline', d = false) {
  return (
    '<button class="' +
    c +
    '" onclick="' +
    fn +
    '" ' +
    (d ? 'disabled' : '') +
    '>' +
    t +
    '</button>'
  )
}
let navigation = 0
function tabs(i) {
  navigation++
  $('tabs').innerHTML = ['Library', 'Skill lab', 'Progress']
    .map((n, j) =>
      btn(
        ico(['lib', 'lab', 'stats'][j]) + n,
        ['library()', 'labs()', 'records()'][j],
        i === j ? 'on' : '',
      ),
    )
    .join('')
}
let data = { favs: [], lessons: {}, sessions: {}, stats: {}, labs: {} },
  filter = 0,
  query = '',
  id,
  g,
  info = '',
  undo = [],
  aid = false
try {
  const saved = JSON.parse(localStorage.getItem('academy4') || '{}')
  for (const field of ['lessons', 'sessions', 'stats', 'labs']) {
    if (saved?.[field] && typeof saved[field] === 'object' && !Array.isArray(saved[field]))
      data[field] = saved[field]
  }
  if (Array.isArray(saved?.favs))
    data.favs = saved.favs.filter((i) => Number.isInteger(i) && catalog[i])
  data.basics = saved?.basics === true
} catch {
  /* Storage may be unavailable in private browsing. */
}
// Writing storage blocks the page, so wait for a pause. Leaving the page writes at once.
let unsaved = 0
function flush() {
  if (!unsaved) return
  clearTimeout(unsaved)
  unsaved = 0
  try {
    localStorage.setItem('academy4', JSON.stringify(data))
  } catch {
    $('storage-notice').hidden = false
  }
}
function save() {
  unsaved ||= setTimeout(flush, 400)
}
addEventListener('pagehide', flush)
document.addEventListener('visibilitychange', () => document.hidden && flush())
function library() {
  tabs(0)
  query = ''
  app.innerHTML =
    '<div class=hero>' +
    art(0, true) +
    '<div class=eyebrow>✦ &nbsp; Featured lesson</div><h1>Blackjack</h1><p>Hit or stand? Learn to weigh the odds of drawing one more card.</p><div class=row>' +
    btn(ico('book') + 'Start lesson', 'learn(0)', 'gold') +
    btn('Play now ' + ico('arrow'), 'enter(0)', 'ghost') +
    '</div></div><div class=libhead><h2>Game library <span class=count aria-live=polite id=count></span></h2><label class=search>' +
    ico('search') +
    '<input type=search placeholder="Search games" aria-label="Search games" oninput="query=this.value;filterLibrary()"></label></div><div id=filters class=filters></div><div class=grid id=grid></div>'
  mountLibrary()
  scrollTo(0, 0)
}
const palettes = [
  '#347761,#153e34',
  '#934b57,#542232',
  '#436c57,#1a433b',
  '#58688c,#273854',
  '#985a32,#572e25',
  '#437082,#184758',
]
function tile(i) {
  const [name, category, description] = catalog[i]
  const playerCount =
    category === 3 || [18, 20, 21, 22].includes(i)
      ? 'Solo'
      : [1, 4, 6, 7, 8, 10].includes(i)
        ? '4 players'
        : '2 players'
  const resume = data.sessions[i] && !data.sessions[i].end
  return `<article class="tile">
 <div class="cover" style="background:radial-gradient(ellipse at center,${palettes[i % palettes.length]})">
 <button class="save" onclick="favorite(${i})">${ico('save')}</button>
 <button class="artwork" aria-label="Study ${name}" onclick="learn(${i})">${cover(i)}</button>
 </div>
 <div class="tilebody"><h3>${name}</h3>
 <small>${categories[category]} · ${playerCount}${data.lessons[i] ? ' · ✓ Learned' : ''}</small>
 <p>${description}</p>
 <div class="row">${btn('Learn', 'learn(' + i + ')')}${btn(resume ? 'Resume' : 'Play', 'enter(' + i + ')', 'primary')}</div>
 </div></article>`
}
function mountLibrary() {
  $('filters').innerHTML = ['All games', ...categories, 'Saved']
    .map((c, i) => btn(i === 6 ? ico('save') + c : c, 'filter=' + i + ';filterLibrary()', ''))
    .join('')
  $('grid').innerHTML = catalog.map((_, i) => tile(i)).join('')
  $('grid').insertAdjacentHTML(
    'afterend',
    '<p hidden id="empty">No games here yet. Try another filter or bookmark a game.</p>',
  )
  catalog.forEach((_, i) => syncBookmark(i))
  filterLibrary()
}
function syncBookmark(i) {
  const saved = data.favs.includes(i),
    button = $('grid').children[i].querySelector('.save')
  button.classList.toggle('fav', saved)
  button.setAttribute('aria-label', (saved ? 'Unsave ' : 'Save ') + catalog[i][0])
  button.setAttribute('aria-pressed', String(saved))
}
function filterLibrary() {
  const term = query.trim().toLowerCase()
  let count = 0
  const tiles = $('grid').children
  catalog.forEach(([name, category], i) => {
    const matches =
      (!filter || filter === category + 1 || (filter === 6 && data.favs.includes(i))) &&
      name.toLowerCase().includes(term)
    if (tiles[i].hidden === matches) tiles[i].hidden = !matches
    if (matches) count++
  })
  Array.from($('filters').children).forEach((b, i) => {
    b.classList.toggle('on', i === filter)
    b.setAttribute('aria-pressed', String(i === filter))
  })
  $('count').textContent = '(' + count + ')'
  $('empty').hidden = count !== 0
}
function favorite(i) {
  if (data.favs.includes(i)) remove(data.favs, i)
  else data.favs.push(i)
  save()
  syncBookmark(i)
  filterLibrary()
}
function classic(i, t) {
  flush()
  location.href = 'classics/index.html?game=' + { 4: 0, 1: 1, 5: 2 }[i] + '&mode=' + t
}
const classicIds = [1, 4, 5]
function learn(i) {
  if (typeof showLesson !== 'function') return loadScripts(['motion', 'learn'], () => learn(i))
  tabs(0)
  id = i
  showLesson(i)
  scrollTo(0, 0)
}
function head(t, extra) {
  return (
    '<div class="row between gamehead">' +
    btn('← Library', 'library()') +
    '<h3>' +
    t +
    '</h3>' +
    extra +
    '</div>'
  )
}
function note(t, d) {
  return '<div class=note><div class=eyebrow>' + t + '</div>' + d + '</div>'
}
function modal(t, b, a = '') {
  pop.innerHTML =
    '<h2>' +
    t +
    '</h2><p>' +
    b +
    '</p><div class=actions>' +
    btn('Close', 'pop.close()') +
    a +
    '</div>'
  pop.showModal()
}
function records() {
  tabs(2)
  let a = Object.keys(data.stats)
  app.innerHTML =
    '<h1>Your progress</h1><p>Practice and lessons on this browser.</p><div class=results>' +
    [
      [Object.keys(data.lessons).length + ' / ' + catalog.length, 'Lessons passed'],
      [sum(a.map((i) => data.stats[i].n)), 'Games finished'],
      [sum(Object.values(data.labs)), 'Lab answers correct'],
    ]
      .map(([v, n]) => '<div class=panel><b>' + v + '</b>' + n + '</div>')
      .join('') +
    '</div><div class=panel><h3>Game history</h3>' +
    arr(catalog.length)
      .filter((i) => data.stats[i] || data.lessons[i] || data.sessions[i])
      .map(
        (i) =>
          '<div class="row between statusline"><div>' +
          catalog[i][0] +
          '<div class=tiny>' +
          (data.lessons[i] ? 'Lesson passed · ' : '') +
          (data.stats[i]?.n || 0) +
          ' finished · ' +
          (data.stats[i]?.w || 0) +
          ' won</div></div>' +
          btn(data.sessions[i] && !data.sessions[i].end ? 'Resume' : 'Play', 'enter(' + i + ')') +
          '</div>',
      )
      .join('') +
    (!a.length ? '<p>Finish a game to add a result.</p>' : '') +
    '</div>'
  scrollTo(0, 0)
}
function card(x, fn = '', cl = '', disabled = false) {
  let b = fn ? 'button' : 'div',
    back = x === -1,
    empty = x == null
  return (
    '<' +
    b +
    ' class="' +
    (empty ? 'blank' : 'card ') +
    (back ? ' back' : red(x) ? ' red' : '') +
    ' ' +
    cl +
    '" ' +
    (fn && !disabled ? 'onclick="' + fn + '"' : '') +
    (disabled ? ' aria-disabled="true" tabindex="-1"' : '') +
    ' aria-label="' +
    (empty ? 'Empty' : back ? 'Face down' : face(x)) +
    '">' +
    (empty
      ? '·'
      : back
        ? ''
        : '<span>' + ranks[x % 13] + '<br>' + suits[S(x)] + '</span><i>' + suits[S(x)] + '</i>') +
    '</' +
    b +
    '>'
  )
}
const cap = (t) => '<div class=cap>' + t + '</div>',
  row = (t) => '<div class=solrow>' + t + '</div>',
  action = (n, x, c = 'primary', d = false) => btn(n, 'act(' + x + ')', c, d),
  hand = (a, fn = false, sel = [], valid = null) =>
    a.length > 13
      ? hand(a.slice(0, 13), fn, sel, valid) + hand(a.slice(13), fn, sel, valid)
      : '<div class="hand ' +
        (a.length > 6 ? 'fan' : '') +
        '">' +
        a
          .map((x) =>
            card(
              x,
              fn ? 'act(' + x + ')' : '',
              sel.includes(x) ? 'pick' : '',
              valid && !valid.includes(x),
            ),
          )
          .join('') +
        '</div>'
// Stable catalog IDs are also the keys in saved games.
function engineName(i) {
  if ([6, 7, 8, 9, 10].includes(i)) return 'tricks'
  if ([3, 11, 12, 13, 14, 15, 16, 17, 21, 22].includes(i)) return 'solo'
  return 'social'
}
function engine() {
  return window[engineName(id)]
}
// Share in-flight downloads and ignore completions after a later navigation.
const pending = new Map()
function fetchScript(name) {
  if (!pending.has(name))
    pending.set(
      name,
      new Promise((resolve, reject) => {
        const script = document.createElement('script')
        script.src = name + '.js'
        script.onload = resolve
        script.onerror = () => {
          pending.delete(name)
          reject()
        }
        document.head.append(script)
      }),
    )
  return pending.get(name)
}
function loadScripts(names, done) {
  const request = ++navigation
  Promise.all(names.map(fetchScript)).then(
    () => navigation === request && done(),
    () =>
      navigation === request &&
      modal('Could not load activity', 'Check the connection and try again.'),
  )
}
function enter(i, guide = false) {
  if (classicIds.includes(i)) return classic(i, 'play')
  if (!window[engineName(i)] || typeof hintFor !== 'function')
    return loadScripts([engineName(i), 'motion', 'hints'], () => enter(i, guide))
  tabs(0)
  id = i
  aid = guide
  info = ''
  undo = []
  g = data.sessions[id]
  if (!g || g.end) fresh()
  else paint()
  scrollTo(0, 0)
}
let deals = 0
function fresh() {
  deals++
  g = { d: shuffle(arr(52)), sel: [], a: [], b: [], t: [], msg: '', n: 0, score: 0 }
  undo = []
  info = ''
  engine()('init')
  paint()
}
function finish(win, msg) {
  if (g.end) return
  g.end = win === null ? 'Draw' : win ? 'You win' : 'Round over'
  g.result = msg
  let t = (data.stats[id] ??= { n: 0, w: 0 })
  t.n++
  if (win) t.w++
  if (win) tableCue('success')
}
// Undo steps through moves. Picking up or putting down a card is not a move.
const position = () => JSON.stringify({ ...g, sel: [], msg: '' })
// Play out a won solitaire. Any other move, undo, new deal or page stops it where it is.
let finishing
function autoFinish() {
  clearTimeout(finishing)
  if (!canFinish()) return
  g.sel = []
  g.msg = ''
  undo.push(position())
  const game = g,
    page = navigation
  function step() {
    if (g !== game || navigation !== page || !canFinish()) return
    sendHome()
    paint()
    finishing = setTimeout(step, 105)
  }
  step()
}
function act(x, y) {
  if (g.end) return
  clearTimeout(finishing)
  info = ''
  const before = position(),
    ready = engineName(id) === 'solo' && canFinish()
  engine()('play', x, y)
  if (position() !== before) {
    undo.push(before)
    if (undo.length > 200) undo.shift()
  }
  paint()
  if (!ready && engineName(id) === 'solo' && canFinish())
    motion.toast('Everything is in order. Press Finish the game and the cards go home.')
}
function back() {
  if (!undo.length) return
  clearTimeout(finishing)
  g = JSON.parse(undo.pop())
  info = ''
  paint()
}
// Games where a card can be picked up. The rest are played with buttons or single taps.
const draggable = [2, 3, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 21, 23, 24, 25, 26, 27, 28, 29]
function paint() {
  data.sessions[id] = g
  save()
  let a = catalog[id],
    [stage, title, desc, buttons = '', tip = ''] = engine()('view')
  const live =
    (draggable.includes(id) ? 'drag ' : '') +
    (g.phase === 'collect' && !g.end ? 'next ' : '') +
    (g.end ? 'over' : '')
  motion.paint(
    app,
    head(a[0], btn('Rules', 'showRules()')) +
      '<div class=stage data-live="' +
      live +
      '"><div class="felt ' +
      (engineName(id) === 'solo' ? 'sol' + (id === 16 ? ' wide' : '') : '') +
      '">' +
      stage +
      '</div><div class=aside><div class=eyebrow>' +
      categories[a[1]] +
      ' · ' +
      (aid ? 'Guided practice' : 'Practice') +
      '</div><h2>' +
      (g.end || title) +
      '</h2><p>' +
      (g.end ? g.result : desc) +
      '</p>' +
      '<div class=actions>' +
      (g.end ? btn('Play again', 'fresh()', 'primary') : buttons) +
      '</div>' +
      (g.msg && !g.end ? note('At the table', g.msg) : '') +
      (!g.end && (aid || info) ? note('Coach', info || coachText() || tip || a[3]) : '') +
      '<div class="stats actions">' +
      (!g.end
        ? btn('Hint', 'giveHint()') +
          btn(aid ? 'Hide coach' : 'Coach', 'aid=!aid;info=&quot;&quot;;paint()') +
          btn('Undo', 'back()', 'outline', !undo.length) +
          btn('Restart', 'restart()')
        : btn('Review lesson', 'learn(' + id + ')')) +
      '</div></div></div>',
    'game' + id + deals,
  )
}
function showRules() {
  modal(catalog[id][0], catalog[id][3])
}
function restart() {
  modal(
    'Restart this game?',
    'The current deal will be replaced.',
    btn('New deal', 'pop.close();fresh()', 'primary'),
  )
}
function labs() {
  if (typeof showLabs === 'function') showLabs()
  else loadScripts(['labs'], () => showLabs())
}
// Links from the classic tables arrive as ?learn=4.
function start() {
  const i = Number(new URLSearchParams(location.search).get('learn') ?? -1)
  if (catalog[i]) learn(i)
  else library()
}
