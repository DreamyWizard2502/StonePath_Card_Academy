// Make every deal and roll repeatable. Runs inside the page, before any script.
export const seeded = () => {
  let seed = 819
  Math.random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  crypto.getRandomValues = (list) => list.map((_, i) => (list[i] = Math.random() * 2 ** 32)) && list
}
