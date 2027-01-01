// Throws dice as real cubes. Gravity, bounce, friction and spin decide the path, in units of one
// die. The number was drawn beforehand by the secure generator. A cube is the same from every
// side, so turning it in the hand before it leaves makes the throw end on that number, and every
// number stays exactly as likely as with a die held at random.
const throwDice = (() => {
  const gravity = 120,
    bounce = 0.42,
    grip = 0.38,
    step = 1 / 600,
    frame = 1 / 60
  const times = (a, b) =>
      a.map((row) => b[0].map((_, j) => row.reduce((n, v, k) => n + v * b[k][j], 0))),
    flip = (a) => a[0].map((_, j) => a.map((row) => row[j])),
    on = (a, v) => a.map((row) => row[0] * v[0] + row[1] * v[1] + row[2] * v[2]),
    cross = (a, b) => [
      a[1] * b[2] - a[2] * b[1],
      a[2] * b[0] - a[0] * b[2],
      a[0] * b[1] - a[1] * b[0],
    ],
    dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
    about = {
      x: (t) => [
        [1, 0, 0],
        [0, Math.cos(t), -Math.sin(t)],
        [0, Math.sin(t), Math.cos(t)],
      ],
      y: (t) => [
        [Math.cos(t), 0, Math.sin(t)],
        [0, 1, 0],
        [-Math.sin(t), 0, Math.cos(t)],
      ],
      z: (t) => [
        [Math.cos(t), -Math.sin(t), 0],
        [Math.sin(t), Math.cos(t), 0],
        [0, 0, 1],
      ],
    },
    right = Math.PI / 2,
    // How to turn the cube so that a number faces up. Opposite sides add up to seven.
    facing = {
      1: about.y(0),
      6: about.y(2 * right),
      3: about.y(-right),
      4: about.y(right),
      2: about.x(-right),
      5: about.x(right),
    },
    // Where each face sits on the cube: the same turns undone.
    seat = Object.fromEntries(Object.entries(facing).map(([n, m]) => [n, flip(m)])),
    normal = Object.fromEntries(Object.entries(seat).map(([n, m]) => [n, m.map((r) => r[2])])),
    // All 24 ways a cube can lie flat and straight.
    poses = Object.values(facing).flatMap((m) =>
      [0, 1, 2, 3].map((n) => times(about.z(n * right), m).map((row) => row.map(Math.round))),
    ),
    corners = [-0.5, 0.5].flatMap((x) =>
      [-0.5, 0.5].flatMap((y) => [-0.5, 0.5].map((z) => [x, y, z])),
    ),
    some = (low, high) => low + Math.random() * (high - low)
  function turned([w, x, y, z]) {
    return [
      [1 - 2 * (y * y + z * z), 2 * (x * y - w * z), 2 * (x * z + w * y)],
      [2 * (x * y + w * z), 1 - 2 * (x * x + z * z), 2 * (y * z - w * x)],
      [2 * (x * z - w * y), 2 * (y * z + w * x), 1 - 2 * (x * x + y * y)],
    ]
  }
  // One throw across an endless table. Null if it takes too long to settle.
  function simulate(pace) {
    const at = [0, 0, some(1.2, 2)],
      speed = [pace * some(0.85, 1.15), some(-2, 2), some(3, 10)],
      spin = [some(-15, 15), pace + some(6, 18), some(-12, 12)],
      path = [],
      knocks = []
    let q = [some(-1, 1), some(-1, 1), some(-1, 1), some(-1, 1)],
      still = 0
    for (let n = 0; n < 1.25 / step; n++) {
      const size = Math.hypot(...q)
      q = q.map((v) => v / size)
      const m = turned(q)
      if (n % Math.round(frame / step) === 0) path.push({ at: [...at], m })
      speed[2] -= gravity * step
      const touching = corners.map((c) => on(m, c)).filter((r) => at[2] + r[2] < 0.002)
      let knock = 0
      // Every corner on the table pushes back along its normal and grips against sliding.
      for (let round = 0; round < 5; round++)
        for (const r of touching) {
          const moving = cross(spin, r).map((v, i) => v + speed[i])
          if (moving[2] >= 0) continue
          if (!round) knock = Math.max(knock, -moving[2])
          const push = (dir, want) => {
              const arm = cross(r, dir)
              return want / (1 + 6 * dot(arm, arm))
            },
            apply = (dir, size) => {
              const arm = cross(r, dir)
              for (const i of [0, 1, 2]) {
                speed[i] += dir[i] * size
                spin[i] += 6 * arm[i] * size
              }
            },
            up = push([0, 0, 1], -moving[2] * (moving[2] < -4 ? 1 + bounce : 1)),
            slip = Math.hypot(moving[0], moving[1])
          apply([0, 0, 1], up)
          if (slip > 1e-4) {
            const back = [-moving[0] / slip, -moving[1] / slip, 0]
            apply(back, Math.min(push(back, slip), grip * up))
          }
        }
      if (knock > 5) knocks.push([n * step, knock])
      const sunk = Math.min(0, ...touching.map((r) => at[2] + r[2]))
      at[2] -= sunk * 0.5
      for (const i of [0, 1, 2]) at[i] += speed[i] * step
      const [a, b, c] = spin.map((v) => (v * step) / 2),
        [w, x, y, z] = q
      q = [
        w - a * x - b * y - c * z,
        x + a * w + b * z - c * y,
        y + b * w + c * x - a * z,
        z + c * w + a * y - b * x,
      ]
      const flat = Math.max(...m[2].map(Math.abs)) > 0.9997
      still = flat && Math.hypot(...speed) < 0.9 && Math.hypot(...spin) < 1.2 ? still + 1 : 0
      if (still > 12) {
        path.push({ at: [...at], m })
        return { path, knocks }
      }
    }
    return null
  }
  // Turn the whole throw on the table so that it ends straight, comes from the right side and
  // shows the number. reach is how far away it may start.
  function aimed(n, from, reach = 7) {
    const pace = Math.min(14, Math.max(2.5, reach * 1.7))
    for (let tries = 0; ; tries++) {
      const made = simulate(pace)
      if (!made) continue
      const { path, knocks } = made,
        end = last(path)
      let chosen
      for (const pose of poses) {
        const rest = times(end.m, flip(pose))
        if (rest[2][2] < 0.99) continue
        const table = about.z(-Math.atan2(rest[1][0], rest[0][0])),
          start = on(
            table,
            path[0].at.map((v, i) => v - end.at[i]),
          ),
          fit = start[0] * from[0] + start[1] * from[1]
        if (!chosen || fit > chosen.fit) chosen = { fit, table, pose }
      }
      const inHand = times(flip(chosen.pose), facing[n]),
        whole = path.map(({ at, m }) => {
          const [x, y] = on(
            chosen.table,
            at.map((v, k) => v - end.at[k]),
          )
          return { at: [x, y, at[2]], m: times(times(chosen.table, m), inHand) }
        }),
        // Leave out what happens beyond the edge of the table, where nobody can see it.
        seen = whole.findIndex(({ at: [x, y] }) => Math.hypot(x, y) < reach - 0.3)
      if (whole.length - seen < 38 - tries) continue
      whole[whole.length - 1] = { at: [0, 0, 0.5], m: facing[n] }
      return {
        path: whole.slice(seen),
        knocks: knocks.map(([t, force]) => [t - seen * frame, force]).filter(([t]) => t >= 0),
      }
    }
  }
  const css = (m, [x, y, z]) =>
    `matrix3d(${[0, 1, 2].map((j) => [m[0][j], m[1][j], m[2][j], 0].map((v) => v.toFixed(5)).join()).join()},${x.toFixed(2)},${y.toFixed(2)},${z.toFixed(2)},1)`
  const light = [-0.33, -0.44, 0.835]

  let stop = () => {}
  // dice are the elements to throw, each with data-n. Returns how long it takes in milliseconds.
  function run(dice) {
    stop()
    const felt = dice[0].closest('.felt'),
      frameBox = felt.getBoundingClientRect(),
      stage = document.createElement('div'),
      knocks = [],
      runs = []
    stage.className = 'throw'
    stage.setAttribute('aria-hidden', 'true')
    stage.style.perspective = Math.max(700, dice[0].offsetWidth * 15) + 'px'
    let length = 0
    dice.forEach((el, i) => {
      const box = el.getBoundingClientRect(),
        size = el.offsetWidth,
        theirs = el.classList.contains('theirs'),
        // Yours come from your edge of the table, the rival's from the far one.
        edge = theirs ? box.bottom - frameBox.top : frameBox.bottom - box.top,
        { path, knocks: hits } = aimed(
          Number(el.dataset.n),
          theirs ? [-0.35, -1] : [0.35, 1],
          edge / size,
        ),
        options = {
          duration: (path.length - 1) * frame * 1000,
          delay: i * 45,
          fill: 'both',
        },
        // The top of a resting cube lies level with the page, so it matches the die below.
        place = ({ at, m }) => css(m, [at[0] * size, at[1] * size, (at[2] - 1) * size]),
        spot = document.createElement('div')
      spot.className = 'cube'
      spot.style.cssText = `left:${box.x - frameBox.x - felt.clientLeft}px;top:${box.y - frameBox.y - felt.clientTop}px;--s:${size}px`
      spot.innerHTML =
        '<i class="shade"></i><div class="solid">' +
        [1, 2, 3, 4, 5, 6]
          .map(
            (n) =>
              `<i class="core${theirs ? ' theirs' : ''}" style="transform:${css(seat[n], [0, 0, 0])} translateZ(${size * 0.47}px)"></i>` +
              `<span class="die${theirs ? ' theirs' : ''}" style="transform:${css(seat[n], [0, 0, 0])} translateZ(${size / 2}px)"><b class="pips p${n}"></b><u></u></span>`,
          )
          .join('') +
        '</div>'
      stage.append(spot)
      runs.push(
        spot.lastChild.animate(
          path.map((p) => ({ transform: place(p) })),
          options,
        ),
        spot.firstChild.animate(
          path.map(({ at }) => ({
            transform: `translate(${(at[0] + (at[2] - 0.5) * 0.45) * size}px,${(at[1] + (at[2] - 0.5) * 0.6) * size}px) scale(${1 + at[2] * 0.12})`,
            opacity: 0.75 / (0.6 + at[2] * 0.8),
          })),
          options,
        ),
      )
      spot.querySelectorAll('u').forEach((side, k) =>
        runs.push(
          side.animate(
            path.map(({ m }) => ({
              opacity: Math.max(0, light[2] - dot(on(m, normal[k + 1]), light)) * 0.42,
            })),
            options,
          ),
        ),
      )
      length = Math.max(length, options.delay + options.duration)
      for (const [t, force] of hits)
        knocks.push([t + options.delay / 1000, Math.min(1, force / 26)])
      el.style.visibility = 'hidden'
    })
    felt.append(stage)
    // Words that give the result away wait until the dice lie still (pieces.css).
    const table = felt.closest('[data-live]')
    table?.classList.add('rolling')
    stop = () => {
      stop = () => {}
      stage.remove()
      table?.classList.remove('rolling')
      dice.forEach((el) => (el.style.visibility = ''))
    }
    const mine = stop
    Promise.all(runs.map((r) => r.finished)).then(
      () => stop === mine && stop(),
      () => {},
    )
    // Keep the knocks an ear can tell apart.
    knocks.sort((a, b) => a[0] - b[0])
    const heard = []
    for (const k of knocks) {
      const before = last(heard)
      if (!before || k[0] - before[0] > 0.035) heard.push(k)
      else if (k[1] > before[1]) before[1] = k[1]
    }
    window.tableCue?.('throw', heard)
    return length
  }
  return Object.assign(run, { stop: () => stop(), aimed })
})()
window.throwDice = throwDice
