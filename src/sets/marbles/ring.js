// Ringer. The ring has a radius of 100 with its center at 0, 0. A marble is [x, y], or null once
// it has left. g.s holds both shooters. While one is rolling, g.auto keeps the table waiting.
const small5 = 5.2,
  big5 = 7.5,
  drag5 = 130,
  rim = (deg) => [96 * Math.cos((deg * Math.PI) / 180), 96 * Math.sin((deg * Math.PI) / 180)]
// Roll everything until it stops. film, when given, collects the positions for each frame.
function rollMarbles(shooter, marbles, angle, power, film) {
  const a = (angle * Math.PI) / 1800,
    speed = 45 + power * 1.8,
    balls = [
      {
        x: shooter[0],
        y: shooter[1],
        vx: Math.cos(a) * speed,
        vy: Math.sin(a) * speed,
        r: big5,
        m: 1.4,
      },
      ...marbles.map((p) => p && { x: p[0], y: p[1], vx: 0, vy: 0, r: small5, m: 1 }),
    ],
    live = balls.filter(Boolean),
    dt = 1 / 120
  for (let n = 0; n < 900; n++) {
    let moving = false
    for (const b of live) {
      const v = Math.hypot(b.vx, b.vy)
      if (!v) continue
      const next = Math.max(0, v - drag5 * dt)
      b.vx *= next / v
      b.vy *= next / v
      b.x += b.vx * dt
      b.y += b.vy * dt
      if (next) moving = true
      if (Math.hypot(b.x, b.y) > 100 + b.r) b.out = true
      if (Math.hypot(b.x, b.y) > 135) b.vx = b.vy = 0
    }
    for (let i = 0; i < live.length; i++)
      for (let j = i + 1; j < live.length; j++) {
        const p = live[i],
          q = live[j],
          dx = q.x - p.x,
          dy = q.y - p.y,
          gap = p.r + q.r
        if (Math.abs(dx) > gap || Math.abs(dy) > gap) continue
        const d = Math.hypot(dx, dy) || 0.01
        if (d >= gap) continue
        const nx = dx / d,
          ny = dy / d,
          close = (p.vx - q.vx) * nx + (p.vy - q.vy) * ny,
          push = (gap - d) / (p.m + q.m)
        p.x -= nx * push * q.m
        p.y -= ny * push * q.m
        q.x += nx * push * p.m
        q.y += ny * push * p.m
        if (close <= 0) continue
        const hit = (1.92 * close) / (p.m + q.m)
        p.vx -= hit * q.m * nx
        p.vy -= hit * q.m * ny
        q.vx += hit * p.m * nx
        q.vy += hit * p.m * ny
      }
    if (film && n % 2 === 0) film.push(balls.map((b) => b && [b.x, b.y]))
    if (!moving) break
  }
  const spot = (b) => [Math.round(b.x * 10) / 10, Math.round(b.y * 10) / 10]
  return {
    shooter: balls[0].out ? null : spot(balls[0]),
    marbles: balls.slice(1).map((b) => (b && !b.out ? spot(b) : null)),
    won: balls.slice(1).filter((b) => b?.out).length,
  }
}
// Try shots at every marble, straight on and to either side, and rank the results.
function bestFlick(shooter, marbles) {
  let top = null
  for (const m of marbles) {
    if (!m) continue
    const to = Math.atan2(m[1] - shooter[1], m[0] - shooter[0]),
      far = Math.hypot(m[1] - shooter[1], m[0] - shooter[0]) || 1
    for (const off of [-6, -2.5, 0, 2.5, 6])
      for (const power of [45, 70, 100]) {
        const angle = (Math.round(((to + off / far) * 1800) / Math.PI) + 3600) % 3600,
          r = rollMarbles(shooter, marbles, angle, power),
          // With nothing going out, at least push marbles toward the edge.
          spread = r.marbles.reduce((n, p) => n + (p ? Math.hypot(...p) ** 2 : 0), 0) / 1e5,
          v = r.won * 10 + (r.won && r.shooter ? 6 : 0) + spread
        if (!top || v > top.v) top = { v, angle, power, won: r.won, stays: !!r.shooter }
      }
  }
  return top
}
let film5 = null
function flick(angle, power) {
  const w = g.turn
  film5 = []
  const r = rollMarbles(g.s[w], g.m, angle, power, film5)
  g.m = r.marbles
  g.s[w] = r.shooter
  g.won = r.won
  g.score[w] += r.won
  g.phase = 'rolling'
  g.auto = Math.min(4200, film5.length * 16.7 + 250)
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    film5 = null
    g.auto = 500
  }
  g.rolled = true
  g.sel = []
}
// Show the roll that was just worked out. The page already holds the final positions.
function showFilm() {
  const film = film5,
    page = navigation,
    start = performance.now()
  film5 = null
  const nodes = [...document.querySelectorAll('[data-live] .ringer [data-m]')],
    show = (frame) =>
      nodes.forEach((n) => {
        const p = frame[+n.dataset.m]
        if (p) n.setAttribute('transform', `translate(${p[0].toFixed(1)} ${p[1].toFixed(1)})`)
      })
  show(film[0])
  requestAnimationFrame(function next(now) {
    const n = Math.floor(Math.max(0, now - start) / 16.7)
    if (navigation !== page) return
    show(film[Math.min(n, film.length - 1)])
    if (n < film.length) requestAnimationFrame(next)
  })
}
function ring(mode, x, y) {
  if (mode === 'init') {
    const cross = [-2, -1, 1, 2].flatMap((n) => [
      [n * 15, 0],
      [0, n * 15],
    ])
    g.m = [[0, 0], ...cross, [15, 15], [-15, 15], [15, -15], [-15, -15]]
    g.s = [rim(90), rim(270)]
    g.score = [0, 0]
    g.turn = 0
    g.phase = 'aim'
    g.edge = true
  } else if (mode === 'step') {
    g.auto = 0
    if (g.phase === 'rolling') {
      const w = g.turn,
        again = g.won && g.s[w],
        n = g.won ? `${g.won} marble${g.won > 1 ? 's' : ''}` : ''
      g.phase = 'aim'
      g.log = g.won
        ? `${w ? 'Your rival' : 'You'} knocked out ${n}.`
        : `${w ? 'Your rival' : 'You'} missed.`
      if (g.score[w] > 6) return finish(!w, `Final score: you ${g.score[0]}, rival ${g.score[1]}.`)
      if (again) g.log += w ? ' They shoot again.' : ' Shoot again from here.'
      else {
        g.s[w] = rim(w ? 270 : 90)
        g.turn = 1 - w
      }
      g.edge = !again
      g.auto = g.turn ? 900 : 0
    } else {
      // The rival picks its place on the edge first, then aims with an unsteady hand.
      if (g.edge) g.s[1] = rim(200 + below(140))
      const f = bestFlick(g.s[1], g.m)
      flick((f.angle + below(90) - 45 + 3600) % 3600, Math.min(100, f.power + below(14)))
    }
  } else if (mode === 'play') {
    g.msg = ''
    const [angle, power] = aim5()
    if (x === -1) g.s[0] = rim(y)
    else if (x === -2) g.sel = [(angle + 3600 + y) % 3600, power]
    else if (x === -3) g.sel = [angle, Math.min(100, Math.max(10, power + y))]
    else if (x === -4) flick(angle, power)
    else flick(x, y)
  } else {
    if (film5) queueMicrotask(showFilm)
    const mine = !g.turn && g.phase === 'aim' && !g.end
    return [
      `<div class="scores"><div>You<b>${g.score[0]}</b></div><div>In the ring<b>${g.m.filter(Boolean).length}</b></div><div>Rival<b>${g.score[1]}</b></div></div>` +
        drawRing(g.m, g.s, mine ? aim5() : null, mine) +
        (mine
          ? `<div class="aims">${[
              ['↺', 'act(-2,-20)', 'Aim left'],
              ['↻', 'act(-2,20)', 'Aim right'],
              ['−', 'act(-3,-10)', 'Softer'],
              ['+', 'act(-3,10)', 'Harder'],
            ]
              .map(
                ([t, f, name]) =>
                  `<button class="outline" aria-label="${name}" onclick="${f}">${t}</button>`,
              )
              .join('')}</div>`
          : ''),
      mine ? 'Your shot' : g.turn ? 'Your rival is shooting' : 'Rolling',
      (g.log ? g.log + ' ' : '') +
        (mine
          ? 'Pull back from your shooter and let go.' +
            (g.edge ? ' Tap the edge of the ring to shoot from somewhere else.' : '')
          : ''),
      mine ? action('Flick', -4) : '',
    ]
  }
}
// The line you are aiming along: [tenths of a degree, power]. It starts toward the middle.
const aim5 = () =>
  g.sel.length
    ? g.sel
    : [(Math.round((Math.atan2(-g.s[0][1], -g.s[0][0]) * 1800) / Math.PI) + 3600) % 3600, 70]
const aimPath = ([x, y], [angle, power]) => {
  const a = (angle * Math.PI) / 1800,
    at = (d) => (x + Math.cos(a) * d).toFixed(1) + ' ' + (y + Math.sin(a) * d).toFixed(1)
  return `M${at(10)}L${at(14 + power * 0.9)}`
}
const tones5 = ['#3f7fb8', '#d9a441', '#4c9a6b', '#8a5fa8', '#c1503f']
const ball5 = (n, [x, y], r, tone, look = '') =>
  `<g data-m="${n}" class="${look}" transform="translate(${x} ${y})"><circle cx=".7" cy="1.4" r="${r}" fill="#0a1018" opacity=".35"/><circle r="${r}" fill="${tone}"/><path d="M${-r * 0.7} ${r * 0.2}Q0 ${-r * 0.6} ${r * 0.75} ${r * 0.1}Q0 ${r * 0.8} ${-r * 0.7} ${r * 0.2}Z" fill="#fff" opacity=".35"/><circle cx="${-r * 0.35}" cy="${-r * 0.4}" r="${r * 0.2}" fill="#fff" opacity=".8"/></g>`
function drawRing(marbles, shooters, aim, live, glow = []) {
  const w = live === undefined ? 0 : g.turn
  return (
    `<svg class="ringer" viewBox="-125 -125 250 250" role="img" aria-label="${marbles.filter(Boolean).length} marbles in the ring" ${live ? 'onpointerdown="pull(event)"' : ''}><circle class="chalk" r="100"/>` +
    (aim ? `<path class="aimline" d="${aimPath(shooters[0], aim)}"/>` : '') +
    marbles
      .map((m, i) =>
        ball5(
          i + 1,
          m || [0, 0],
          small5,
          tones5[i % 5],
          (m || film5?.[0]?.[i + 1] ? '' : 'gone5') +
            (m ? '' : ' leaving') +
            (glow.includes(i) ? ' glow' : ''),
        ),
      )
      .join('') +
    shooters
      .map((s, i) =>
        s || (i === w && film5)
          ? ball5(
              i === w ? 0 : -1,
              s || [0, 0],
              big5,
              i ? '#8d302f' : '#f3e7c8',
              'shooter' + (s ? '' : ' leaving') + (i ? '' : ' mine5'),
            )
          : '',
      )
      .join('') +
    '</svg>'
  )
}
// Slingshot: press anywhere, pull away from the target and let go. A tap on the edge moves you.
function pull(e) {
  if (e.button || g.auto || g.turn) return
  const svg = e.currentTarget,
    box = svg.getBoundingClientRect(),
    unit = 250 / box.width,
    sx = e.clientX,
    sy = e.clientY,
    line = svg.querySelector('.aimline')
  let shot = null
  svg.setPointerCapture(e.pointerId)
  svg.onpointermove = (m) => {
    const dx = (sx - m.clientX) * unit,
      dy = (sy - m.clientY) * unit,
      far = Math.hypot(dx, dy)
    shot =
      far < 7
        ? null
        : [
            (Math.round((Math.atan2(dy, dx) * 1800) / Math.PI) + 3600) % 3600,
            Math.min(100, Math.round(far * 1.35)),
          ]
    line.setAttribute('d', aimPath(g.s[0], shot || aim5()))
    line.classList.toggle('taut', !!shot)
  }
  const stop = (up) => {
    svg.onpointermove = svg.onpointerup = svg.onpointercancel = null
    if (up.type === 'pointercancel') return paint()
    if (shot) return act(...shot)
    const x = (sx - box.left) * unit - 125,
      y = (sy - box.top) * unit - 125
    if (g.edge && Math.hypot(x, y) > 82)
      act(-1, (Math.round((Math.atan2(y, x) * 180) / Math.PI) + 360) % 360)
  }
  svg.onpointerup = svg.onpointercancel = stop
}
function ringHint() {
  if (g.auto || g.end || g.turn) return null
  const f = bestFlick(g.s[0], g.m)
  g.sel = [f.angle, f.power]
  document.querySelector('[data-live] .aimline')?.setAttribute('d', aimPath(g.s[0], g.sel))
  return {
    text: f.won
      ? `The line is set. Flick along it and ${f.won > 1 ? f.won + ' marbles' : 'a marble'} should leave the ring${f.stays ? ', and your shooter stays for another go' : ''}.`
      : 'Nothing goes out from here in one shot. This line loosens the group for next time.',
    from: '-4',
  }
}
// Lessons: "board m0,0 m15,0 s0,96 a900,70". The glow mark is * before a marble.
function ringDiagram(row) {
  const marbles = [],
    glow = []
  let s = rim(90),
    aim = null
  for (const word of row.split(' ')) {
    const [, star, kind, x, y] = /^(\*?)([msa])(-?\d+),(-?\d+)$/.exec(word)
    if (star) glow.push(marbles.length)
    if (kind === 'm') marbles.push([+x, +y])
    else if (kind === 's') s = [+x, +y]
    else aim = [+x, +y]
  }
  return drawRing(marbles, [s], aim, undefined, glow)
}
