// Sowing you can follow: the handful is lifted, hops from pit to pit and drops one stone in each.
// Captured stones set off once the last stone is down. Numbers change when a stone lands.
const sow = (() => {
  const lift = 240,
    drop = 190
  let running = [],
    timers = [],
    restore = () => {}
  function stop() {
    timers.forEach(clearTimeout)
    running.forEach((a) => a.cancel())
    timers = []
    running = []
    restore()
    restore = () => {}
  }
  const middle = (el) => {
      const b = el.getBoundingClientRect()
      return [b.x + b.width / 2, b.y + b.height / 2]
    },
    pitOf = (el) => Number(el.closest('[data-cell]').dataset.cell)
  // Where every stone lies, by name. Call it before the table changes.
  function look(root) {
    const seen = new Map()
    for (const el of root.querySelectorAll('.mancala .pebble'))
      seen.set(el.getAttribute('aria-label'), { at: middle(el), pit: pitOf(el) })
    return seen
  }
  // way is { from, path }: the pit that was emptied and where each of its stones goes, in order.
  // Returns how long it all takes in milliseconds.
  function run(root, before, { from, path }) {
    const board = root.querySelector('.mancala'),
      cells = new Map([...board.children].map((el) => [Number(el.dataset.cell), el])),
      width = cells.get(0).offsetWidth,
      hop = Math.max(190, 290 - path.length * 9),
      over = (pit) => {
        const [x, y] = middle(cells.get(pit))
        return [x, y - width * 0.3]
      },
      events = [],
      knocks = [],
      hand = [],
      later = []
    let end = 0
    for (const el of board.querySelectorAll('.pebble')) {
      const was = before.get(el.getAttribute('aria-label'))
      if (!was) continue
      const pit = pitOf(el),
        stone = { el, was, pit, to: middle(el), frames: [] }
      if (path.length && was.pit === from) hand.push(stone)
      else if (was.pit !== pit) later.push(stone)
    }
    const key = (stone, time, [x, y], size = 1, easing = 'ease-in-out') =>
      stone.frames.push({
        time,
        easing,
        transform: `translate(${(x - stone.to[0]).toFixed(1)}px,${(y - stone.to[1]).toFixed(1)}px) scale(${size})`,
      })
    // The order in the hand is the order in the pit it came from.
    const order = [...before].filter(([, s]) => s.pit === from).map(([name]) => name)
    hand.sort((a, b) => order.indexOf(a.el.ariaLabel) - order.indexOf(b.el.ariaLabel))
    hand.forEach((stone, k) => {
      const turn = k * 2.4,
        far = width * 0.1 * Math.sqrt(k),
        held = ([x, y]) => [x + Math.cos(turn) * far, y + Math.sin(turn) * far]
      key(stone, 0, stone.was.at)
      key(stone, lift, held(over(from)), 1.25)
      let last = from
      for (let j = 0; j <= k; j++) {
        const [ax, ay] = over(last),
          [bx, by] = over(path[j]),
          t = lift + hop * j
        key(stone, t + hop * 0.45, held([(ax + bx) / 2, (ay + by) / 2 - width * 0.24]), 1.36)
        key(stone, t + hop, held([bx, by]), 1.25, j === k ? 'ease-in' : 'ease-in-out')
        last = path[j]
      }
      const down = lift + hop * (k + 1) + drop,
        stays = stone.pit === last,
        rest = stays ? stone.to : middle(cells.get(last))
      key(stone, down, rest, 1, 'ease-out')
      key(stone, down + 70, [rest[0], rest[1] - width * 0.07], 1.04, 'ease-in')
      key(stone, down + 140, rest)
      events.push([down, last, 1])
      knocks.push([down / 1000, 0.55], [(down + 140) / 1000, 0.12])
      end = Math.max(end, down + 140)
      if (!stays) later.unshift(Object.assign(stone, { left: last }))
    })
    if (hand.length) events.push([lift / 2, from, -hand.length])
    // Captured or collected, one after the other.
    const begin = hand.length ? end + 260 : 60,
      gap = Math.min(110, 1700 / later.length)
    later.sort((a, b) => (a.left ? -1 : b.left ? 1 : a.was.pit - b.was.pit))
    later.forEach((stone, k) => {
      const start = begin + k * gap,
        [ax, ay] = stone.left == null ? stone.was.at : middle(cells.get(stone.left)),
        [bx, by] = stone.to
      if (!stone.frames.length) key(stone, 0, [ax, ay])
      key(stone, start, [ax, ay], 1, 'ease-out')
      key(stone, start + 210, [(ax + bx) / 2, (ay + by) / 2 - width * 0.55], 1.35, 'ease-in')
      key(stone, start + 420, [bx, by])
      events.push([start, stone.left ?? stone.was.pit, -1], [start + 420, stone.pit, 1])
      knocks.push([(start + 420) / 1000, 0.4])
      end = Math.max(end, start + 420)
    })
    for (const { el, frames } of [...new Set([...hand, ...later])]) {
      const duration = frames.at(-1).time
      el.classList.add('flying')
      const a = el.animate(
        frames.map(({ time, ...f }) => ({ ...f, offset: time / duration })),
        { duration, fill: 'backwards' },
      )
      running.push(a)
      a.finished.catch(() => {}).then(() => el.classList.remove('flying'))
    }
    // Count along with the stones.
    const counts = new Map(),
      show = (pit) => (cells.get(pit).querySelector('small').textContent = counts.get(pit)),
      final = [...cells].map(([pit, el]) => [pit, el.querySelector('small').textContent])
    for (const [pit] of cells) counts.set(pit, 0)
    for (const { pit } of before.values()) counts.set(pit, counts.get(pit) + 1)
    counts.forEach((_, pit) => show(pit))
    for (const [time, pit, n] of events)
      timers.push(
        setTimeout(() => {
          counts.set(pit, counts.get(pit) + n)
          show(pit)
        }, time),
      )
    const live = root.querySelector('[data-live]')
    live.classList.add('sowing')
    restore = () => {
      live.classList.remove('sowing')
      for (const [pit, text] of final) cells.get(pit).querySelector('small').textContent = text
    }
    timers.push(setTimeout(stop, end + 30))
    window.tableCue?.(
      'drops',
      knocks.sort((a, b) => a[0] - b[0]),
    )
    return end
  }
  return { look, run, stop }
})()
window.sow = sow
