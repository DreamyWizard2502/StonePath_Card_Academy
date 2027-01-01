// Cards are 0–51, grouped by suit. R is ace-low, H is ace-high.
const ranks = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'],
  suits = '♣♦♥♠',
  R = (x) => (x % 13) + 1,
  S = (x) => Math.floor(x / 13),
  H = (x) => (R(x) === 1 ? 14 : R(x)),
  V = (x) => Math.min(R(x), 10),
  red = (x) => [1, 2].includes(S(x)),
  face = (x) => ranks[x % 13] + suits[S(x)]
function poker(a) {
  let z = a.map(H).sort((x, y) => y - x),
    counts = [...new Set(z)]
      .map((x) => [z.filter((y) => x === y).length, x])
      .sort((x, y) => y[0] - x[0] || y[1] - x[1]),
    flush = a.every((x) => S(x) === S(a[0])),
    low = z.join() === '14,5,4,3,2',
    straight = counts.length === 5 && (z[0] - z[4] === 4 || low),
    n = counts[0][0],
    p = counts[1][0]
  let k =
    straight && flush
      ? z[4] === 10
        ? 9
        : 8
      : n === 4
        ? 7
        : n === 3 && p === 2
          ? 6
          : flush
            ? 5
            : straight
              ? 4
              : n === 3
                ? 3
                : n === 2 && p === 2
                  ? 2
                  : n === 2
                    ? 1
                    : 0
  return {
    name: [
      'High card',
      'Pair',
      'Two pair',
      'Three of a kind',
      'Straight',
      'Flush',
      'Full house',
      'Four of a kind',
      'Straight flush',
      'Royal flush',
    ][k],
    points: [0, 2, 5, 10, 15, 20, 25, 50, 75, 100][k],
    value: [k, ...(low ? [5] : counts.map((x) => x[1])), 0, 0, 0, 0, 0]
      .slice(0, 6)
      .reduce((r, x) => 15 * r + x, 0),
  }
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
        : '<span>' +
          ranks[x % 13] +
          '<br>' +
          suits[S(x)] +
          '</span><i style="--r:' +
          ((x + 12) % 13) +
          ';--s:' +
          S(x) +
          '"></i>') +
    '</' +
    b +
    '>'
  )
}
const hand = (a, fn = false, sel = [], valid = null) =>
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
// Lessons name cards like this: 7♥ and Q♦, ?? face down, __ an empty place.
function readCard(name) {
  if (name === '??') return -1
  if (name === '__') return null
  const s = suits.indexOf(name.slice(-1)),
    r = ranks.indexOf(name.slice(0, -1))
  if (s < 0 || r < 0) throw Error('Unknown card ' + name)
  return s * 13 + r
}
