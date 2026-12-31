// Hangman and Battleships: games where part of the page is hidden.
const words = {
  Kitchen: 'KETTLE SPATULA TEAPOT WHISK COLANDER FREEZER TOASTER LADLE BLENDER SAUCEPAN',
  Animals: 'OTTER GIRAFFE PENGUIN HEDGEHOG DOLPHIN OCTOPUS SQUIRREL FALCON LOBSTER PANTHER',
  Food: 'PANCAKE AVOCADO BURRITO CINNAMON MUSHROOM PRETZEL LASAGNA WALNUT CUCUMBER APRICOT',
  Outdoors: 'CANYON GLACIER MEADOW WATERFALL THUNDER VOLCANO HARBOR DESERT RAINBOW AUTUMN',
  Home: 'BLANKET LANTERN CUPBOARD DOORBELL MIRROR STAIRCASE CURTAIN PILLOW BOOKSHELF BALCONY',
  Music: 'TRUMPET VIOLIN HARMONICA RHYTHM MELODY SAXOPHONE CHORUS UKULELE CONCERT PIANO',
}
const abc = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
  petals = 8
function drawFlower(left) {
  return (
    '<svg class="flower" viewBox="-60 -60 120 170" role="img" aria-label="' +
    left +
    ' petals left"><path d="M0 0C6 40 -6 60 0 105M0 70Q24 52 34 62Q22 78 0 76" stroke="#8fc28a" stroke-width="5" fill="none"/>' +
    arr(petals)
      .map(
        (n) =>
          `<ellipse class="${n < left ? '' : 'gone'}" cy="-32" rx="13" ry="22" transform="rotate(${n * 45})"/>`,
      )
      .join('') +
    '<circle r="14" fill="#edc054"/></svg>'
  )
}
// Each entry is a letter, "_" for a gap, or a letter and "?" for one that was never found.
const drawWord = (list) =>
  '<div class="word" aria-label="Word">' +
  list
    .map((c) =>
      c === '_' ? '<b class="hide"></b>' : `<b class="${c[1] ? 'late' : ''}">${c[0]}</b>`,
    )
    .join('') +
  '</div>'
const misses = () => g.tried.filter((c) => !g.word.includes(c)).length
const hangman = {
  init() {
    g.topic = pick(Object.keys(words))
    g.word = pick(words[g.topic].split(' '))
    g.tried = []
  },
  play(x) {
    const c = abc[x]
    if (!c || g.tried.includes(c)) return
    g.tried.push(c)
    // A guess tells you something, so it cannot be taken back.
    g.rolled = true
    if ([...g.word].every((l) => g.tried.includes(l)))
      finish(true, `The word was ${g.word}, with ${petals - misses()} petals left.`)
    else if (misses() >= petals) finish(false, `The word was ${g.word}.`)
  },
  view() {
    const left = petals - misses()
    const letters = drawWord(
      [...g.word].map((c) => (g.tried.includes(c) ? c : g.end ? c + '?' : '_')),
    )
    const keys = [...abc]
      .map((c, i) => {
        const used = g.tried.includes(c)
        return `<button class="key ${used ? (g.word.includes(c) ? 'right' : 'wrong') : ''}" onclick="act(${i})" ${used || g.end ? 'disabled' : ''}>${c}</button>`
      })
      .join('')
    return [
      `<div class="paper wordpage">${drawFlower(left)}${letters}<small>${g.topic}</small></div><div class="keys">${keys}</div>`,
      left + (left === 1 ? ' petal left' : ' petals left'),
      `The word belongs to: ${g.topic.toLowerCase()}. Tap a letter to guess it.`,
    ]
  },
  // Count letters in every word that still fits what is on the page.
  hint() {
    const fits = Object.values(words)
        .flatMap((w) => w.split(' '))
        .filter(
          (w) =>
            w.length === g.word.length &&
            [...w].every((c, i) =>
              g.tried.includes(g.word[i]) ? c === g.word[i] : !g.tried.includes(c),
            ),
        ),
      free = [...abc].filter((c) => !g.tried.includes(c)),
      c = best(free, (l) => fits.filter((w) => w.includes(l)).length),
      vowel = 'AEIOU'.includes(c)
    return {
      text:
        `Try ${c}. ` +
        (vowel
          ? 'Vowels show you the shape of a word.'
          : 'It fits the letters you can see so far.'),
      from: String(abc.indexOf(c)),
    }
  },
}

// --- Battleships. Squares are 0–99. A fleet is a list of ships, each a list of squares.
const fleetSizes = [5, 4, 3, 3, 2],
  shipNames = ['Carrier', 'Battleship', 'Cruiser', 'Submarine', 'Patrol boat'],
  seaName = (i) => 'ABCDEFGHIJ'[i % 10] + (Math.floor(i / 10) + 1)
// Every straight run of n squares.
const runs = (n) =>
  arr(100).flatMap((i) => [
    ...(i % 10 <= 10 - n ? [arr(n).map((k) => i + k)] : []),
    ...(i < 100 - 10 * (n - 1) ? [arr(n).map((k) => i + 10 * k)] : []),
  ])
function randomFleet() {
  const fleet = []
  for (const n of fleetSizes)
    fleet.push(pick(runs(n).filter((run) => !run.some((i) => fleet.flat().includes(i)))))
  return fleet
}
const sunk = (ship, shots) => ship.every((i) => shots.includes(i))
// The square where the ships still afloat fit in the most ways, using only what was announced.
function bestShot(fleet, shots) {
  const down = fleet.filter((s) => sunk(s, shots)).flat(),
    hits = shots.filter((i) => fleet.flat().includes(i) && !down.includes(i)),
    closed = shots.filter((i) => !hits.includes(i)),
    heat = Array(100).fill(0)
  for (const ship of fleet)
    if (!sunk(ship, shots))
      for (const run of runs(ship.length)) {
        if (run.some((i) => closed.includes(i))) continue
        const weight = 1 + 60 * run.filter((i) => hits.includes(i)).length ** 2
        for (const i of run) if (!shots.includes(i)) heat[i] += weight
      }
  const free = arr(100).filter((i) => !shots.includes(i)),
    top = Math.max(...free.map((i) => heat[i]))
  return { shot: pick(free.filter((i) => heat[i] >= top * 0.97)), chasing: hits.length > 0 }
}
function fire(w, i) {
  const fleet = g.fleet[1 - w],
    shots = g.shots[w]
  shots.push(i)
  const n = fleet.findIndex((s) => s.includes(i)),
    down = n >= 0 && sunk(fleet[n], shots)
  g.news = `${w ? 'Your rival calls' : 'You call'} ${seaName(i)}: ${n < 0 ? 'miss' : down ? shipNames[n].toLowerCase() + ' sunk' : 'hit'}.`
  g.rolled = true
  if (fleet.every((s) => sunk(s, shots)))
    finish(
      !w,
      w ? 'Your last ship went down.' : `You sank the whole fleet in ${shots.length} shots.`,
    )
}
const battleships = {
  init() {
    g.fleet = [randomFleet(), randomFleet()]
    g.shots = [[], []]
    g.phase = 'hide'
  },
  play(x) {
    if (x === -1) g.fleet[0] = randomFleet()
    else if (x === -2) g.phase = 'fire'
    else if (g.phase === 'fire' && x >= 0 && !g.shots[0].includes(x)) {
      fire(0, x)
      if (!g.end) g.auto = 750
    }
  },
  step() {
    g.auto = 0
    fire(1, bestShot(g.fleet[0], g.shots[1]).shot)
  },
  view() {
    const sea = (w) => {
      // w 0 is your own water, where the rival shoots.
      const fleet = g.fleet[w],
        shots = g.shots[1 - w]
      return (
        `<div class="sea ${w ? 'target' : 'own'}" role="group" aria-label="${w ? 'Enemy water' : 'Your fleet'}">` +
        arr(100)
          .map((i) => {
            const ship = fleet.find((s) => s.includes(i)),
              shot = shots.includes(i),
              show = ship && (!w || sunk(ship, shots) || g.end),
              kind = `${show ? 'ship' : ''} ${shot ? (ship ? 'hit' : 'miss') : ''} ${ship && sunk(ship, shots) ? 'sunk' : ''}`,
              open = w && g.phase === 'fire' && !shot && !g.end && !g.auto
            return open
              ? `<button class="sq ${kind}" aria-label="${seaName(i)}" onclick="act(${i})"></button>`
              : `<span class="sq ${kind}"></span>`
          })
          .join('') +
        '</div>'
      )
    }
    const afloat = g.fleet[1].filter((s) => !sunk(s, g.shots[0])).length
    if (g.phase === 'hide')
      return [
        '<div class="paper seapage">' + sea(0) + '</div>',
        'Hide your fleet',
        'These are your five ships. Shuffle until you like where they are, then start.',
        action('Start', -2) + action('Shuffle ships', -1, 'outline'),
      ]
    return [
      `<div class="paper seapage"><div><small>Enemy water · ${afloat} afloat</small>${sea(1)}</div><div><small>Your fleet</small>${sea(0)}</div></div>`,
      g.auto ? 'Your rival is aiming' : 'Call a square',
      g.news || 'Tap a square in the enemy water. Red is a hit, a dot is a miss.',
    ]
  },
  hint() {
    if (g.phase === 'hide')
      return {
        text: 'Spread your ships out so one lucky hit does not find two of them.',
        from: '-2',
      }
    const { shot, chasing } = bestShot(g.fleet[1], g.shots[0])
    return {
      text: chasing
        ? `Try ${seaName(shot)}. You have a hit nearby, so follow the line until it sinks.`
        : `Try ${seaName(shot)}. The ships still hiding fit there in the most ways.`,
      from: String(shot),
    }
  },
}
const guessGames = { 602: hangman, 603: battleships }
function guessing(mode, x, y) {
  return guessGames[id][mode](x, y)
}
sets.paper.help = {
  ...duelHelp,
  hint: () => (id < 602 ? duelHelp.hint() : guessGames[id].hint()),
  coach: () => (id < 602 ? duelHelp.coach() : g.auto ? '' : guessGames[id].hint().text),
  targets: null,
}
