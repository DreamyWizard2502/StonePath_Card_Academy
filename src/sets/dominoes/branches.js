// Tables that grow in several directions: a row for each train, and the chicken foot.
const openSlot = (k, n, chosen, style = '', look = '') =>
  `<button class="end ${look} ${chosen ? 'open' : ''}" data-end="${k}" ${chosen ? '' : 'tabindex="-1"'} aria-label="Play on the ${n}" onclick="act(${100 + k})" style="${style}">${n}</button>`

// --- Trains. Each row is { name, note, tiles, open, need, chosen, busy }, and hub is the double
// they all start from. Long trains show their last tiles and say how many came before.
const railEnd = (hub, tiles) => (tiles.length ? last(tiles)[1] : hub)
function drawRails(hub, rows, lesson) {
  const room = lesson ? 3 : innerWidth < 600 ? 4 : 7
  return (
    `<div class="rails"><div class="hub"><small>Start</small>${bone(hub, hub, 'up')}</div><div class="tracks">` +
    rows
      .map(({ name, note = '', tiles, open, need, chosen, busy, glow }, k) => {
        const hidden = Math.max(0, tiles.length - room)
        return `<div class="track ${open ? 'public' : ''} ${need ? 'need' : ''} ${busy ? 'busy' : ''}"><div class="who">${name}<small>${need ? 'Cover the double' : open ? 'Open to all' : note}</small></div><div class="strip">${
          hidden ? `<i>+${hidden}</i>` : ''
        }${tiles
          .slice(hidden)
          .map(([a, b], i) =>
            bone(
              a,
              b,
              a === b ? 'up' : 'flat',
              '',
              glow && i === tiles.length - hidden - 1 ? 'glow' : '',
            ),
          )
          .join('')}${openSlot(k, railEnd(hub, tiles), chosen)}</div></div>`
      })
      .join('') +
    '</div></div>'
  )
}

// --- Chicken foot. nodes[0] is the first double. Every other node is { t: [near, far], up }, where
// up is the node it touches. shut means that no tile is left that could still go there.
const isPair = ([a, b]) => a === b,
  footRoom = (nodes, i) =>
    nodes[i].shut
      ? 0
      : (isPair(nodes[i].t) ? (i ? 3 : 4) : 1) - nodes.filter((n) => n.up === i).length
// Places everything in half-tile units. Two toes of the first double grow right and two left.
function layFoot(nodes, show) {
  const row = 2.5,
    toe = 1.3,
    spots = [],
    slots = [],
    wires = [],
    kids = nodes.map((_, i) => [
      ...nodes.flatMap((n, k) => (n.up === i ? [k] : [])),
      ...(show(i) ? Array(footRoom(nodes, i)).fill(-1) : []),
    ]),
    // The first toe goes in the middle, the next ones above and below.
    fan = (list) => (list.length > 2 ? [list[1], list[0], ...list.slice(2)] : list),
    size = (i) =>
      i < 0 ? row : Math.max(isPair(nodes[i].t) ? 4.5 : row, sum(fan(kids[i]).map(size)))
  function grow(list, from, x, y, dir) {
    const spread = list.length > 1 || (from >= 0 && isPair(nodes[from].t))
    let top = y - sum(list.map(size)) / 2
    for (const i of list) {
      const high = size(i),
        mid = top + high / 2,
        start = spread ? x + dir * toe : x
      top += high
      if (spread) wires.push([x, y + Math.max(-1.3, Math.min(1.3, mid - y)), start, mid])
      if (i < 0) {
        slots.push({ k: from, x: start + dir * 2, y: mid, w: 4, h: 2 })
        continue
      }
      const { t } = nodes[i],
        wide = isPair(t) ? 2 : 4
      spots.push({
        t: dir > 0 ? t : [t[1], t[0]],
        i,
        x: start + (dir * wide) / 2,
        y: mid,
        w: wide,
        h: isPair(t) ? 4 : 2,
      })
      grow(fan(kids[i]), i, start + dir * (wide + 0.12), mid, dir)
    }
  }
  spots.push({ t: nodes[0].t, i: 0, x: 0, y: 0, w: 2, h: 4 })
  grow(
    kids[0].filter((_, n) => n % 2 === 0),
    0,
    1,
    0,
    1,
  )
  grow(
    kids[0].filter((_, n) => n % 2),
    0,
    -1,
    0,
    -1,
  )
  const all = [...spots, ...slots],
    edge = (f) => all.map(f)
  const left = Math.min(...edge((s) => s.x - s.w / 2)),
    top = Math.min(...edge((s) => s.y - s.h / 2))
  return {
    spots,
    slots,
    wires,
    left,
    top,
    width: Math.max(...edge((s) => s.x + s.w / 2)) - left,
    height: Math.max(...edge((s) => s.y + s.h / 2)) - top,
  }
}
// chosen(i) says whether the picked tile may go on node i, need is the double to cover first.
function drawFoot(nodes, need, chosen = () => false, glow = -1, lesson) {
  const { spots, slots, wires, left, top, width, height } = layFoot(
      nodes,
      (i) => footRoom(nodes, i) > 0 && (need == null || need === i),
    ),
    small = innerWidth < 600,
    // The table never gets so tall that it pushes your hand away.
    wide = Math.max(lesson ? 22 : small ? 24 : 38, width + 0.4, height * (small ? 1.15 : 1.9)),
    shift = (wide - width) / 2,
    at = (s) =>
      `left:${((s.x - s.w / 2 - left + shift) / wide) * 100}%;top:calc(var(--u) * ${(s.y - s.h / 2 - top).toFixed(2)});width:calc(var(--u) * ${s.w})`
  return (
    `<div class="line28 foot28" style="--u:calc(100cqw / ${wide.toFixed(2)});height:calc(100cqw / ${wide.toFixed(2)} * ${height.toFixed(2)})">` +
    `<svg viewBox="0 0 ${wide} ${height}" aria-hidden="true"><path d="${wires.map(([a, b, c, d]) => `M${(a - left + shift).toFixed(2)} ${(b - top).toFixed(2)}L${(c - left + shift).toFixed(2)} ${(d - top).toFixed(2)}`).join('')}"/></svg>` +
    spots.map((s) => drawTile(s, at(s), s.i === glow ? 'glow' : '')).join('') +
    slots
      .map((s) =>
        openSlot(
          s.k,
          nodes[s.k].t[1],
          chosen(s.k),
          at(s) + ';height:calc(var(--u) * 2)',
          s.k === need ? 'toe' : '',
        ),
      )
      .join('') +
    '</div>'
  )
}
