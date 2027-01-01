// A tile is a number: high half * 10 + low half, so 64 is the 6-4.
const allTiles = arr(7).flatMap((a) => arr(a + 1).map((b) => a * 10 + b)),
  halves = (t) => [Math.floor(t / 10), t % 10],
  tileOf = (a, b) => Math.max(a, b) * 10 + Math.min(a, b),
  isDouble = (t) => t % 11 === 0,
  pipsIn = (tiles) => sum(tiles.map((t) => sum(halves(t)))),
  tileName = (t) => halves(t).join('-')
// way: 'up' stands tall with a on top, 'flat' lies down with a on the left. t null is face down.
function bone(a, b, way = 'up', tap = '', look = '', style = '') {
  const tag = tap ? 'button' : 'div'
  return `<${tag} class="card bone ${way} ${look}${a == null ? ' back' : ''}" ${tap ? `onclick="${tap}"` : ''} ${style ? `style="${style}"` : ''} aria-label="${a == null ? 'Face down' : tileName(tileOf(a, b))}">${
    a == null ? '' : `<b class="pips p${a}"></b><b class="pips p${b}"></b>`
  }</${tag}>`
}

// --- Laying out the line. Positions are in half-tile units, with the first tile at the origin.
// Each arm runs across, turns one tile at the edge and comes back, so it never leaves the table.
const turnOf = { r: [1, 0], l: [-1, 0], u: [0, -1], d: [0, 1] }
// inline: doubles lie along the line like any other tile.
function snake(root, arms, width, spinner, inline) {
  const spots = [],
    double = root[0] === root[1] && !inline,
    half = width / 2
  spots.push({ t: root, x: 0, y: 0, w: double ? 2 : 4, h: double ? 4 : 2, arm: -1 })
  const ends = arms.map((arm, k) => {
    let way = 'rlud'[k],
      [dx, dy] = turnOf[way],
      x = dx * (double ? 1 : 2),
      y = dy * 2,
      thick = double ? 4 : 2,
      main = way,
      steps = 0
    const down = k === 0 || k === 3 ? 'd' : 'u',
      // With four arms each keeps to its own quarter of the table.
      low = spinner ? [2, -half, 2, -half][k] : -half,
      high = spinner ? [half, -2, half, -2][k] : half
    const place = (t, ghost) => {
      const twin = t[0] === t[1] && !ghost && !inline
      let long = twin ? 2 : 4,
        broad = twin ? 4 : 2
      const across = main === 'r' || main === 'l'
      const turn = (next) => {
        const [nx, ny] = turnOf[next]
        // Leave from the side of the last half that was laid.
        x += -dx + (nx * thick) / 2
        y += -dy + (ny * thick) / 2
        ;[dx, dy] = [nx, ny]
      }
      if (across) {
        const edge = x + dx * long
        if (edge > high || edge < low) {
          turn(down)
          long = 4
          broad = 2
          main = down
          steps = -1
        }
      } else if (steps === -1 || steps >= 2) {
        // After the corner head back the other way. A side arm of the spinner turns outward.
        const next = steps === -1 ? (x > (low + high) / 2 ? 'l' : 'r') : k === 2 ? 'r' : 'l'
        turn(next)
        main = next
        steps = 0
      }
      if (main === 'u' || main === 'd') steps = steps === -1 ? -1 : steps + 1
      const flat = dx !== 0,
        spot = {
          x: x + (dx * long) / 2,
          y: y + (dy * long) / 2,
          w: flat ? long : broad,
          h: flat ? broad : long,
          // Near half first in reading order when the tile runs right or down.
          t: dx + dy > 0 ? t : [t[1], t[0]],
          arm: k,
        }
      x += dx * long
      y += dy * long
      thick = broad
      return spot
    }
    for (const t of arm) spots.push(place(t))
    return place([0, 1], true)
  })
  return { spots, ends }
}
// A crowded line gets a wider table, which draws the tiles smaller, until everything has room.
function layLine(root, arms, width, spinner, inline) {
  for (;;) {
    const line = snake(root, arms, width, spinner, inline),
      all = [...line.spots, ...line.ends.filter((_, k) => k < 2 || arms[k].length)],
      clear = all.every(
        (a, i) =>
          Math.abs(a.x) + a.w / 2 <= width / 2 + 0.01 &&
          all.every(
            (b, j) =>
              j <= i ||
              Math.abs(a.x - b.x) >= (a.w + b.w) / 2 - 0.01 ||
              Math.abs(a.y - b.y) >= (a.h + b.h) / 2 - 0.01,
          ),
      )
    if (clear || width > 60) return { ...line, width }
    width += 1
  }
}
const drawTile = ({ t, w, h }, style, look = '') =>
  bone(t[0], t[1], w > h ? 'flat' : 'up', '', look, style)
