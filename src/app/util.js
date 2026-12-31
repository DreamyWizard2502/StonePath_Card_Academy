// Small helpers shared by every set.
const arr = (n) => Array.from({ length: n }, (_, i) => i),
  sum = (a) => a.reduce((x, y) => x + y, 0),
  last = (a) => a[a.length - 1],
  sort = (a) => a.sort((x, y) => x - y)
// A fair whole number from 0 to n - 1. The browser's secure generator is seeded by the
// device, and the few values that would favor low results are thrown away.
function below(n) {
  const share = Math.floor(2 ** 32 / n),
    draw = new Uint32Array(1)
  do crypto.getRandomValues(draw)
  while (draw[0] >= share * n)
  return Math.floor(draw[0] / share)
}
const pick = (a) => a[below(a.length)]
function shuffle(a) {
  for (let i = a.length - 1; i > 0; i--) {
    const j = below(i + 1)
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}
function remove(a, x) {
  const i = a.indexOf(x)
  if (i !== -1) a.splice(i, 1)
  return x
}
function best(a, f) {
  return a.reduce((x, y) => (f(x) >= f(y) ? x : y))
}
