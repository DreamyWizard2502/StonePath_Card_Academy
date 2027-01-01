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
let data = { favs: [], basics: {}, lessons: {}, sessions: {}, stats: {}, labs: {}, dice: {} },
  filter = '',
  query = '',
  id,
  g,
  info = '',
  undo = [],
  aid = false
try {
  const saved = JSON.parse(localStorage.getItem('academy4') || '{}')
  for (const field of ['lessons', 'sessions', 'stats', 'labs', 'dice']) {
    if (saved?.[field] && typeof saved[field] === 'object' && !Array.isArray(saved[field]))
      data[field] = saved[field]
  }
  if (Array.isArray(saved?.favs))
    data.favs = saved.favs.filter((i) => Number.isInteger(i) && catalog[i])
  // Older saves kept a single yes or no, from when there were only cards.
  data.basics = saved?.basics === true ? { cards: true } : { ...saved?.basics }
  data.shelf = saved?.shelf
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
let shelf = sets[data.shelf] ? data.shelf : gameIds.length && catalog[gameIds[0]].set
function library() {
  tabs(0)
  query = ''
  app.innerHTML =
    '<section class="shelf" aria-labelledby="shelfname"><h2 id="shelfname">What have you got at home?</h2><div class="sets" id="sets">' +
    Object.values(sets)
      .map(
        (s) =>
          `<button onclick="openSet('${s.key}')" data-set="${s.key}">${cover(s.first)}<span><b>${s.name}</b>${s.ids.length} game${s.ids.length > 1 ? 's' : ''}</span></button>`,
      )
      .join('') +
    '</div></section><div class="hero" id="hero"></div><div class=libhead><h2><span id="libname"></span> <span class=count aria-live=polite id=count></span></h2><label class=search>' +
    ico('search') +
    '<input type=search placeholder="Search all games" aria-label="Search games" oninput="query=this.value;filterLibrary()"></label></div><div id=filters class=filters></div><div class=grid id=grid>' +
    gameIds.map((i) => `<article class="tile" data-game="${i}" hidden></article>`).join('') +
    '</div><p hidden id="empty">No games here yet. Try another filter or bookmark a game.</p>'
  openSet(shelf, false)
  scrollTo(0, 0)
}
// Show one set: its featured lesson, its filters and its games.
function openSet(key, fromTop = true) {
  const s = sets[key],
    [i, line] = s.featured
  if (fromTop || key !== shelf) filter = ''
  shelf = key
  if (data.shelf !== key && fromTop) {
    data.shelf = key
    save()
  }
  for (const b of $('sets').children) b.setAttribute('aria-pressed', String(b.dataset.set === key))
  $('hero').innerHTML =
    s.art(i, true) +
    '<div class=eyebrow>✦ &nbsp; Featured lesson</div><h1>' +
    catalog[i].name +
    '</h1><p>' +
    line +
    '</p><div class=row>' +
    btn(ico('book') + 'Start lesson', 'learn(' + i + ')', 'gold') +
    btn('Play now ' + ico('arrow'), 'enter(' + i + ')', 'ghost') +
    '</div>'
  // A short list needs no category filters.
  const few = s.ids.length < 9
  $('filters').innerHTML = [['', 'All games']]
    .concat(few ? [] : s.categories.map((c, n) => [String(n), c]))
    .concat([['saved', 'Saved']])
    .map(
      ([value, name]) =>
        `<button data-filter="${value}" onclick="filter='${value}';filterLibrary()">${value === 'saved' ? ico('save') : ''}${name}</button>`,
    )
    .join('')
  if (query) {
    query = ''
    document.querySelector('.search input').value = ''
  }
  filterLibrary()
  freshen()
}
const palettes = [
  '#347761,#153e34',
  '#934b57,#542232',
  '#436c57,#1a433b',
  '#58688c,#273854',
  '#985a32,#572e25',
  '#437082,#184758',
]
// Keep repeated vectors out of the live page tree. One image per cover.
const coverUrls = new Map()
function cover(i) {
  if (!coverUrls.has(i)) {
    const svg = setOf(i).art(i).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ')
    coverUrls.set(i, 'data:image/svg+xml,' + encodeURIComponent(svg))
  }
  return '<img decoding="async" loading="lazy" src="' + coverUrls.get(i) + '" alt="">'
}
function tile(i) {
  const { name, category, about, players } = catalog[i],
    resume = data.sessions[i] && !data.sessions[i].end
  return `<div class="cover" style="background:radial-gradient(ellipse at center,${palettes[i % palettes.length]})">
 <button class="save" onclick="favorite(${i})">${ico('save')}</button>
 <button class="artwork" aria-label="Study ${name}" onclick="learn(${i})">${cover(i)}</button>
 </div>
 <div class="tilebody"><h3>${name}</h3>
 <small>${setOf(i).categories[category]} · ${players}${data.lessons[i] ? ' · ✓ Learned' : ''}</small>
 <p>${about}</p>
 <div class="row">${btn('Learn', 'learn(' + i + ')')}${btn(resume ? 'Resume' : 'Play', 'enter(' + i + ')', 'primary')}</div>
 </div>`
}
function syncBookmark(i) {
  const saved = data.favs.includes(i),
    button = document.querySelector(`[data-game="${i}"] .save`)
  button.classList.toggle('fav', saved)
  button.setAttribute('aria-label', (saved ? 'Unsave ' : 'Save ') + catalog[i].name)
  button.setAttribute('aria-pressed', String(saved))
}
// Searching and saved games look through every set. Everything else stays on the open shelf.
function filterLibrary() {
  const term = query.trim().toLowerCase(),
    tiles = $('grid').children
  let count = 0
  gameIds.forEach((i, n) => {
    const { name, category, set } = catalog[i],
      matches =
        name.toLowerCase().includes(term) &&
        (filter === 'saved'
          ? data.favs.includes(i)
          : term || (set === shelf && (filter === '' || filter === String(category))))
    if (tiles[n].hidden === !!matches) tiles[n].hidden = !matches
    // Draw a tile the first time it is needed, so a big house opens as fast as a small one.
    if (matches && !tiles[n].firstChild) {
      tiles[n].innerHTML = tile(i)
      syncBookmark(i)
    }
    if (matches) count++
  })
  for (const b of $('filters').children) {
    const on = b.dataset.filter === filter
    b.classList.toggle('on', on)
    b.setAttribute('aria-pressed', String(on))
  }
  $('libname').textContent = term
    ? 'Every set'
    : filter === 'saved'
      ? 'Saved games'
      : sets[shelf].name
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
  location.href =
    'sets/cards/classics/index.html?game=' +
    { 4: 0, 1: 1, 5: 2 }[i] +
    '&mode=' +
    t +
    version.replace('?', '&')
}
function learn(i) {
  if (!ready(['app/motion', 'app/learn', ...parts(i, ['lessons'])], () => learn(i))) return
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
      [Object.keys(data.lessons).length + ' / ' + gameIds.length, 'Lessons passed'],
      [sum(a.map((i) => data.stats[i].n)), 'Games finished'],
      [sum(Object.values(data.labs)), 'Lab answers correct'],
    ]
      .map(([v, n]) => '<div class=panel><b>' + v + '</b>' + n + '</div>')
      .join('') +
    '</div><div class=panel><h3>Game history</h3>' +
    gameIds
      .filter((i) => data.stats[i] || data.lessons[i] || data.sessions[i])
      .map(
        (i) =>
          '<div class="row between statusline"><div>' +
          catalog[i].name +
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
const cap = (t) => '<div class=cap>' + t + '</div>',
  row = (t) => '<div class=solrow>' + t + '</div>',
  action = (n, x, c = 'primary', d = false) => btn(n, 'act(' + x + ')', c, d)
// Share in-flight downloads and ignore completions after a later navigation.
const pending = new Map(),
  loaded = new Set()
// The build adds ?v=... to this script's address. Everything loaded later gets the same.
const version = new URL(document.currentScript.src).search
// An open tab can be days old. Move to a newer version, but only from the shelf, where nothing
// is lost. Ask for the page past the browser's own copy, and never try the same version twice.
let checked = 0
async function freshen() {
  const shelved = () => $('grid') && !query && !document.hidden
  if (!version || !shelved() || Date.now() - checked < 60000) return
  checked = Date.now()
  try {
    const now = (await (await fetch('version.txt', { cache: 'no-store' })).text()).trim()
    if (!/^\w{10}$/.test(now) || version === '?v=' + now) return
    if (sessionStorage.getItem('stonepath.update') === now) return
    sessionStorage.setItem('stonepath.update', now)
    await fetch(location.pathname, { cache: 'reload' })
    if (shelved()) location.reload()
  } catch {}
}
document.addEventListener('visibilitychange', freshen)
function fetchScript(name) {
  if (!pending.has(name))
    pending.set(
      name,
      new Promise((resolve, reject) => {
        const style = name.endsWith('.css'),
          script = document.createElement(style ? 'link' : 'script')
        if (style) {
          script.rel = 'stylesheet'
          script.href = name + version
        } else {
          // Download together but run in the order asked for.
          script.async = false
          script.src = name + '.js' + version
        }
        script.onload = () => {
          loaded.add(name)
          resolve()
        }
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
// Files that belong to a game's set. A set may list pieces both the lesson and the table need.
// shared may also be a function of the game number.
const parts = (i, names) => {
  const { shared = [] } = setOf(i)
  return [...(typeof shared === 'function' ? shared(i) : shared), ...names].map((name) =>
    name.startsWith('app/') ? name : 'sets/' + catalog[i].set + '/' + name,
  )
}
function ready(names, retry) {
  if (names.every((name) => loaded.has(name))) return true
  loadScripts(names, retry)
  return false
}
const engine = () => setOf(id).engine(id)
function enter(i, guide = false) {
  if (classicIds.includes(i)) return classic(i, 'play')
  if (
    !ready(['app/motion', 'app/assist', ...parts(i, ['rules', ...setOf(i).scripts(i)])], () =>
      enter(i, guide),
    )
  )
    return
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
  g = { sel: [], msg: '' }
  if (catalog[id].set === 'cards')
    g = { ...g, d: shuffle(arr(52)), a: [], b: [], t: [], n: 0, score: 0 }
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
  if (win) tableCue('win')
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
  if (g.end || g.auto) return
  clearTimeout(finishing)
  info = ''
  const solitaire = catalog[id].set === 'cards' && engineName(id) === 'solo',
    before = position(),
    won = solitaire && canFinish()
  engine()('play', x, y)
  if (g.rolled) undo = []
  else if (position() !== before) {
    undo.push(before)
    if (undo.length > 200) undo.shift()
  }
  paint()
  if (solitaire && !won && canFinish())
    motion.toast('Everything is in order. Press Finish the game and the cards go home.')
}
function back() {
  if (!undo.length) return
  clearTimeout(finishing)
  clearTimeout(turn)
  g = JSON.parse(undo.pop())
  info = ''
  paint()
}
// Put down whatever is picked up. Undo makes way for this button while something is.
function letGo() {
  if (!g.sel?.length || g.end || g.auto) return
  g.sel = []
  g.msg = ''
  tableCue('pick')
  paint()
}
// Games where a card can be picked up. The rest are played with buttons or single taps.
const draggable = [2, 3, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 21, 23, 24, 25, 26, 27, 28, 29]
// Opponents move on a timer so each step can be followed.
let turn
function schedule(rest = 0) {
  clearTimeout(turn)
  if (!g.auto || g.end) return
  const game = g,
    page = navigation
  turn = setTimeout(
    () => {
      if (g !== game || navigation !== page) return
      engine()('step')
      paint()
    },
    Math.max(g.auto, rest),
  )
}
function paint() {
  const rolled = g.rolled,
    solitaire = catalog[id].set === 'cards' && engineName(id) === 'solo'
  delete g.rolled
  data.sessions[id] = g
  save()
  let a = catalog[id],
    [stage, title, desc, buttons = '', tip = ''] = engine()('view')
  const holding = g.sel?.length && !g.end && !g.auto && /class="[^"]*\bpick\b/.test(stage)
  const live =
    (holding ? 'holding ' : '') +
    (draggable.includes(id) || setOf(id).drag ? 'drag ' : '') +
    (g.phase === 'collect' && !g.end ? 'next ' : '') +
    (g.end ? 'over' : '')
  const time = motion.paint(
    app,
    head(a.name, btn('Rules', 'showRules()')) +
      '<div class=stage data-live="' +
      live +
      '"><div class="felt ' +
      (solitaire ? 'sol' + (id === 16 ? ' wide' : '') : setOf(id).felt || '') +
      '">' +
      stage +
      '</div><div class=aside><div class=eyebrow>' +
      setOf(id).categories[a.category] +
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
      (!g.end && (aid || info) ? note('Coach', info || coachText() || tip || rules[id]) : '') +
      '<div class="stats actions">' +
      (!g.end
        ? btn('Hint', 'giveHint()') +
          btn(aid ? 'Hide coach' : 'Coach', 'aid=!aid;info=&quot;&quot;;paint()') +
          (holding ? btn('Unselect', 'letGo()') : btn('Undo', 'back()', 'outline', !undo.length)) +
          btn('Restart', 'restart()')
        : btn('Review lesson', 'learn(' + id + ')')) +
      '</div></div></div>',
    'game' + id + deals,
  )
  // Let dice and stones come to rest before the rival goes on.
  schedule(rolled ? motion.tumble() + 350 : time && time + g.auto * 0.7)
}
function showRules() {
  modal(catalog[id].name, rules[id])
}
function restart() {
  modal(
    'Restart this game?',
    'The current game will be replaced.',
    btn('New game', 'pop.close();fresh()', 'primary'),
  )
}
function labs() {
  if (typeof showLabs === 'function') showLabs()
  else loadScripts(['sets/cards/labs'], () => showLabs())
}
// Links from the classic tables arrive as ?learn=4.
function start() {
  const i = Number(new URLSearchParams(location.search).get('learn') ?? -1)
  if (catalog[i]) learn(i)
  else library()
}
