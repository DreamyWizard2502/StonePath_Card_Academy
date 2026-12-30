// Cards are 0–51, grouped by suit. R is ace-low, H is ace-high.
const ranks = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'],
  suits = '♣♦♥♠',
  R = (x) => (x % 13) + 1,
  S = (x) => Math.floor(x / 13),
  H = (x) => (R(x) === 1 ? 14 : R(x)),
  V = (x) => Math.min(R(x), 10),
  red = (x) => [1, 2].includes(S(x)),
  face = (x) => ranks[x % 13] + suits[S(x)],
  arr = (n) => Array.from({ length: n }, (_, i) => i),
  sum = (a) => a.reduce((x, y) => x + y, 0),
  pick = (a) => a[Math.floor(Math.random() * a.length)],
  last = (a) => a[a.length - 1],
  sort = (a) => a.sort((x, y) => x - y)
function shuffle(a) {
  for (let i = a.length - 1; i > 0; i--) {
    let j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}
function remove(a, x) {
  let i = a.indexOf(x)
  if (i !== -1) a.splice(i, 1)
  return x
}
function best(a, f) {
  return a.reduce((x, y) => (f(x) >= f(y) ? x : y))
}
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
