// A face is a number: 0-8 dots, 9-17 bamboo, 18-26 characters, 27-30 winds (east, south, west,
// north), 31-33 dragons (red, green, white), 34-37 flowers, 38-41 seasons and 42 a joker.
const suitNames = ['dots', 'bamboo', 'characters'],
  windNames = ['East', 'South', 'West', 'North'],
  signs = '東南西北中發',
  plants = [
    'Plum',
    'Orchid',
    'Chrysanthemum',
    'Bamboo flower',
    'Spring',
    'Summer',
    'Autumn',
    'Winter',
  ]
const faceName = (f) =>
  f < 27
    ? `${(f % 9) + 1} ${suitNames[Math.floor(f / 9)]}`
    : f < 31
      ? windNames[f - 27] + ' wind'
      : f < 34
        ? ['Red', 'Green', 'White'][f - 31] + ' dragon'
        : f < 42
          ? plants[f - 34]
          : 'Joker'
function faceArt(f) {
  if (f < 18)
    return `<i class="spots ${f < 9 ? 'balls' : 'sticks'} n${(f % 9) + 1}"></i><b>${(f % 9) + 1}</b>`
  if (f < 27) return `<i class="han9 han">萬</i><b>${f - 17}</b>`
  if (f < 31) return `<i class="han9">${signs[f - 27]}</i><b>${windNames[f - 27][0]}</b>`
  if (f < 33) return `<i class="han9 ${f > 31 ? 'jade' : 'han'}">${signs[f - 27]}</i>`
  if (f < 34) return '<i class="frame"></i>'
  if (f > 41) return '<i class="jester"></i>'
  const n = f - 34
  return `<i class="han9 bloom b${n >> 2}">${n < 4 ? '✿' : ['❀', '☀\uFE0E', '❧', '❄\uFE0E'][n - 4]}</i><b>${(n % 4) + 1}</b>`
}
// tag makes the label unique, which is how the table knows which tile moved.
const mj = (f, tap = '', look = '', tag = '', style = '') =>
  `<${tap ? 'button' : 'div'} class="card mj ${f == null ? 'back' : ''} ${look}" ${tap ? `onclick="${tap}"` : ''} ${style ? `style="${style}"` : ''} aria-label="${f == null ? 'Face down' : faceName(f) + tag}">${f == null ? '' : faceArt(f)}</${tap ? 'button' : 'div'}>`
// Names in lessons: d3 b7 c1 for the suits, E S W N, R G P for dragons, f1 s2, ?? and __.
function readFace(name) {
  if (name === '??') return null
  if (name === 'J') return 42
  const letters = 'ESWNRGP'.indexOf(name)
  if (name.length === 1 && letters >= 0) return 27 + letters
  const base = { d: 0, b: 9, c: 18, f: 34, s: 38 }[name[0]],
    n = Number(name.slice(1))
  if (base == null || !(n > 0 && n < 10)) throw Error('Unknown tile ' + name)
  return base + n - 1
}
sets.mahjong.help = {
  hint: () =>
    id > 1102
      ? id === 1107
        ? americanHint()
        : styleHint()
      : id === 1102
        ? mahjongHint()
        : pairsHint(),
  coach: () =>
    id > 1101
      ? sets.mahjong.help.hint()?.text
      : mound()
        ? 'Take tiles from the long row and the top of the pile first. They hold the most others in place.'
        : 'Clear the edges first. Every gap gives your lines more room.',
}
