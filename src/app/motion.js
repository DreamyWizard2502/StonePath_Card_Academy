// Movement for every table: patch the page in place, slide cards, drag them and point at hints.
// Rules live elsewhere. A page may define dropTargets, autoMove, whyNot and giveHint.
const motion = (() => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)'),
    isCard = (n) => n.nodeType === 1 && n.classList.contains('card'),
    label = (n) => n.getAttribute('aria-label'),
    ease = 'cubic-bezier(.22,.8,.26,1)',
    template = document.createElement('template')
  let current,
    painted = 0,
    drag = null,
    dropped = null,
    swallow = false

  // --- Patch: reuse the nodes already on screen. Cards are matched by face.
  function attributes(a, b) {
    const printed = a.classList.contains('printed')
    for (const { name } of [...a.attributes]) if (!b.hasAttribute(name)) a.removeAttribute(name)
    for (const { name, value } of b.attributes) {
      const next = name === 'class' && printed ? value + ' printed' : value
      if (a.getAttribute(name) !== next) a.setAttribute(name, next)
    }
  }
  const alike = (a, b) =>
    a.nodeName === b.nodeName &&
    !isCard(a) &&
    (a.nodeType !== 1 || (a.classList[0] === b.classList[0] && !a.matches('select')))
  function patch(from, to) {
    const wanted = new Map(),
      kept = new Map()
    for (const n of to.children)
      if (isCard(n)) wanted.set(label(n) + n.nodeName, (wanted.get(label(n) + n.nodeName) || 0) + 1)
    for (const n of [...from.children]) {
      if (!isCard(n)) continue
      const key = label(n) + n.nodeName,
        left = wanted.get(key) || 0
      if (!left) {
        n.remove()
        continue
      }
      wanted.set(key, left - 1)
      kept.set(key, [...(kept.get(key) || []), n])
    }
    let at = from.firstChild
    for (const n of [...to.childNodes]) {
      let match
      if (isCard(n)) match = kept.get(label(n) + n.nodeName)?.shift()
      else {
        for (match = at; match && !alike(match, n); match = match.nextSibling);
        while (match && at !== match) {
          const skip = at
          at = at.nextSibling
          if (!isCard(skip)) skip.remove()
        }
      }
      if (!match) {
        from.insertBefore(n, at)
        continue
      }
      if (match === at) at = at.nextSibling
      else from.insertBefore(match, at)
      if (match.nodeType !== 1) {
        if (match.data !== n.data) match.data = n.data
        continue
      }
      attributes(match, n)
      if (!isCard(match)) patch(match, n)
    }
    while (at) {
      const next = at.nextSibling
      at.remove()
      at = next
    }
  }

  // --- Slide: compare where each card was with where it is now.
  const cards = (root) => [...root.querySelectorAll('[data-live] .felt .card[aria-label]')]
  function snapshot(root) {
    const seen = new Map(),
      backs = []
    let stock
    for (const el of cards(root)) {
      const box = el.getBoundingClientRect()
      if (el.classList.contains('back')) {
        backs.push(box)
        if (el.classList.contains('stock')) stock = box
      } else seen.set(label(el), { box, el })
    }
    return { seen, backs, stock }
  }
  function play(el, frames, options) {
    el.classList.add('moving')
    const run = el.animate(frames, { easing: ease, fill: 'backwards', ...options })
    run.finished.catch(() => {}).then(() => el.classList.remove('moving'))
  }
  function slide(root, old, felt) {
    const list = cards(root)
    list.forEach((el) => el.getAnimations().forEach((a) => a.cancel()))
    const boxes = list.map((el) => el.getBoundingClientRect())
    const stock = old.stock || root.querySelector('.felt .stock')?.getBoundingClientRect()
    let fresh = 0,
      moved = 0,
      land = 1
    list.forEach((el, i) => {
      if (el.classList.contains('back')) return
      const box = boxes[i],
        from = dropped?.get(label(el)) || old.seen.get(label(el))?.box
      if (from) {
        const dx = from.x - box.x,
          dy = from.y - box.y,
          far = Math.hypot(dx, dy)
        if (far < 2) return
        moved++
        const size = from.width / box.width,
          duration = Math.min(300, 150 + far * 0.3)
        // It arrives well before the slide has fully eased out.
        land = Math.min(land, (duration * 0.55) / 1000)
        play(
          el,
          [
            {
              transformOrigin: '0 0',
              transform: `translate(${dx}px,${dy}px) scale(${size})`,
            },
            { transformOrigin: '0 0', transform: 'none' },
          ],
          { duration },
        )
        return
      }
      const turned = old.backs.some((b) => Math.hypot(b.x - box.x, b.y - box.y) < 14)
      if (turned) {
        play(el, [{ transform: 'perspective(500px) rotateY(88deg)' }, { transform: 'none' }], {
          duration: 210,
          delay: moved ? 70 : 0,
        })
        fresh++
        return
      }
      const seat = el.closest('.trick,.table')
        ? [...el.closest('.trick,.table').children].findIndex((n) => n.contains(el))
        : -1
      const [x, y] =
        seat > 0
          ? [
              [-70, 0],
              [0, -70],
              [70, 0],
            ][seat - 1]
          : stock
            ? [stock.x - box.x, stock.y - box.y]
            : [0, -34]
      play(
        el,
        [
          { opacity: 0, transform: `translate(${x}px,${y}px)` },
          { opacity: 1, offset: 0.35 },
          { opacity: 1, transform: 'none' },
        ],
        { duration: 240, delay: Math.min(fresh++ * (seat > 0 ? 95 : 32), 420) },
      )
    })
    // Cards that left the table fade out where they stood.
    const now = new Set(list.map(label)),
      frame = felt.getBoundingClientRect()
    let gone = 0
    for (const [name, { box, el }] of old.seen) {
      if (now.has(name) || gone > 8) continue
      gone++
      const start = dropped?.get(name) || box,
        ghost = el.cloneNode(true)
      ghost.className = ghost.className.replace(/pick|hinted|lifted|moving/g, '') + ' ghost'
      ghost.removeAttribute('onclick')
      ghost.removeAttribute('aria-label')
      ghost.setAttribute('aria-hidden', 'true')
      ghost.tabIndex = -1
      ghost.style.cssText = `left:${start.x - frame.x - felt.clientLeft}px;top:${start.y - frame.y - felt.clientTop}px;width:${box.width}px`
      felt.append(ghost)
      ghost
        .animate([{ opacity: 1 }, { opacity: 0, transform: 'scale(.93)' }], {
          duration: 170,
          easing: 'ease-out',
          fill: 'forwards',
        })
        .finished.catch(() => {})
        .then(() => ghost.remove())
    }
    return { fresh, moved, gone, land }
  }
  function deal(root) {
    cards(root).forEach((el, i) =>
      play(
        el,
        [
          { opacity: 0, transform: 'translate(14px,-26px) rotate(4deg)' },
          { opacity: 1, transform: 'none' },
        ],
        { duration: 220, delay: Math.min(i * 13, 330) },
      ),
    )
  }
  function paint(root, html, key) {
    window.throwDice?.stop()
    window.sow?.stop()
    unhint()
    release()
    template.innerHTML = html
    const same = current === key && root.querySelector('[data-live]')
    // A move along several stops has its own way of moving (sow.js). Everything else slides.
    const way = same && !calm.matches && api.way,
      stones = way && window.sow.look(root)
    let time = 0
    api.way = null
    const old = same && snapshot(root)
    if (same) {
      root.querySelectorAll('.ghost').forEach((n) => n.remove())
      patch(root, template.content)
    } else root.replaceChildren(template.content)
    current = key
    painted = performance.now()
    window.printCards?.(root)
    const felt = root.querySelector('[data-live] .felt')
    if (felt && !calm.matches) {
      if (way) time = window.sow.run(root, stones, way)
      else if (same) {
        const { fresh, moved, gone, land } = slide(root, old, felt)
        if (moved || fresh || gone)
          moved ? window.tableCue?.('place', land) : window.tableCue?.('slide')
      } else {
        deal(root)
        window.tableCue?.('deal')
      }
    } else if (felt) window.tableCue?.(same ? 'place' : 'deal')
    dropped = null
    rest()
    return time
  }

  // --- Drag: a target is {el, run}. A single-step table accepts a drop anywhere off the hand.
  const live = () => document.querySelector('[data-live]')
  const drags = (el) => el?.closest('[data-live~="drag"]')
  function targets(card) {
    const custom = window.dropTargets?.(card)
    if (custom) return custom
    const home = card.closest('.hand')
    return [...document.querySelectorAll('[data-live] [data-drop]')]
      .filter((el) => !el.contains(card))
      .map((el) => ({ el, home, run: () => card.onclick() }))
  }
  function begin() {
    const { card } = drag
    drag.active = true
    drag.group = [card]
    if (card.closest('.pile'))
      for (let n = card.nextElementSibling; n; n = n.nextElementSibling) drag.group.push(n)
    drag.group.forEach((el) => {
      el.getAnimations().forEach((a) => a.cancel())
      el.classList.add('lifted')
    })
    drag.felt = card.closest('.felt')
    drag.felt.classList.add('lift')
    drag.box = card.getBoundingClientRect()
    drag.moves = targets(card).map((m) => ({
      ...m,
      box: m.el.getBoundingClientRect(),
      homeBox: m.home?.getBoundingClientRect(),
    }))
    drag.moves.forEach((m) => m.el.classList.add('drop'))
    try {
      card.setPointerCapture(drag.id)
    } catch {}
    window.tableCue?.('pick')
  }
  function aim() {
    const { box, dx, dy, moves, px, py } = drag
    let pick = null,
      most = 0
    for (const m of moves) {
      const b = m.box
      let score =
        Math.max(0, Math.min(box.right + dx, b.right) - Math.max(box.left + dx, b.left)) *
        Math.max(0, Math.min(box.bottom + dy, b.bottom) - Math.max(box.top + dy, b.top))
      if (px > b.left && px < b.right && py > b.top && py < b.bottom) score += 1e6
      if (!score && m.homeBox) {
        const middle = box.top + dy + box.height / 2
        if (middle < m.homeBox.top || middle > m.homeBox.bottom) score = 1
      }
      if (score > most) {
        most = score
        pick = m
      }
    }
    return pick
  }
  function follow() {
    if (!drag?.active) return
    drag.frame = 0
    const at = drag.dx + 'px ' + drag.dy + 'px'
    drag.group.forEach((el) => (el.style.translate = at))
    const over = aim()
    if (over === drag.over) return
    drag.over?.el.classList.remove('over')
    over?.el.classList.add('over')
    drag.over = over
  }
  function release() {
    if (!drag) return
    const d = drag
    drag = null
    cancelAnimationFrame(d.frame)
    if (!d.active) return
    d.felt.classList.remove('lift')
    d.moves.forEach((m) => m.el.classList.remove('drop', 'over'))
    d.group.forEach((el) => {
      el.classList.remove('lifted')
      el.style.translate = ''
    })
    return d
  }
  function settle(d) {
    if (calm.matches) return
    d.group.forEach((el) =>
      play(el, [{ transform: `translate(${d.dx}px,${d.dy}px)` }, { transform: 'none' }], {
        duration: 230,
      }),
    )
  }
  function nudge(card) {
    window.tableCue?.('no')
    if (!calm.matches)
      card.animate(
        [0, -5, 5, -3, 3, 0].map((x) => ({ transform: `translateX(${x}px)` })),
        { duration: 230 },
      )
  }
  function onDown(e) {
    if (e.button || !e.isPrimary || drag) return
    const card = e.target.closest?.('.card')
    if (!card || !card.closest('[data-live]')) return
    if (card.hasAttribute('aria-disabled')) {
      nudge(card)
      const why = window.whyNot?.(card)
      if (why) toast(why)
      return
    }
    if (!drags(card) || !(card.hasAttribute('onclick') || card.hasAttribute('data-drag'))) return
    drag = { card, id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, dy: 0 }
  }
  function onMove(e) {
    if (!drag || e.pointerId !== drag.id) return
    drag.dx = e.clientX - drag.x
    drag.dy = e.clientY - drag.y
    drag.px = e.clientX
    drag.py = e.clientY
    if (!drag.active) {
      if (Math.hypot(drag.dx, drag.dy) < 6) return
      unhint()
      begin()
    }
    drag.frame ||= requestAnimationFrame(follow)
  }
  function onUp(e) {
    if (!drag || e.pointerId !== drag.id) return
    if (!drag.active) {
      drag = null
      return
    }
    swallow = true
    setTimeout(() => (swallow = false), 60)
    const move = aim()
    dropped = new Map(drag.group.map((el) => [label(el), el.getBoundingClientRect()]))
    const before = painted,
      d = release()
    move?.run()
    dropped = null
    if (painted === before) {
      settle(d)
      if (!move) window.tableCue?.('no')
    }
  }
  function abandon() {
    const d = release()
    if (d) settle(d)
  }

  // --- Taps: swallow the click after a drag, spot a double tap, let the felt continue a trick.
  let tapped = '',
    tappedAt = 0
  function onClick(e) {
    if (swallow) {
      e.stopPropagation()
      e.preventDefault()
      swallow = false
      return
    }
    if (!e.isTrusted) return
    const card = e.target.closest?.('[data-live] .felt .card[onclick]')
    if (card) {
      const move = label(card),
        now = performance.now(),
        twice = move === tapped && now - tappedAt < 340
      tapped = twice ? '' : move
      tappedAt = now
      if (twice && window.autoMove?.(card)) e.stopPropagation()
      return
    }
    // A double tap has nothing in between.
    tapped = ''
    if (
      e.target.closest?.('[data-live~="next"] .felt') &&
      !e.target.closest('button') &&
      performance.now() - painted > 300
    )
      document.querySelector('[data-live] .actions .primary')?.click()
    // A tap beside the pieces puts down the one in hand. Cards picked from a hand stay picked.
    if (
      e.target.closest?.('[data-live~="holding"] .felt') &&
      !e.target.closest('button') &&
      !document.querySelector('[data-live] .hand .pick')
    )
      window.letGo?.()
  }

  // --- Hints: ring the cards, trace the move once or twice and say why in one line.
  const bubble = document.createElement('div')
  bubble.id = 'toast'
  bubble.setAttribute('role', 'status')
  document.body.append(bubble)
  let marks = [],
    tracer,
    hide
  function toast(text, stay) {
    clearTimeout(hide)
    bubble.textContent = text
    // Sit just below the table when there is room, otherwise at the foot of the window.
    const felt = document.querySelector('[data-live] .felt')?.getBoundingClientRect(),
      wide = innerWidth > 820,
      fits = wide && felt && felt.bottom + 90 < innerHeight
    bubble.style.left = wide && felt ? felt.x + felt.width / 2 + 'px' : ''
    bubble.style.top = fits ? felt.bottom + 18 + 'px' : ''
    bubble.style.bottom = fits ? 'auto' : ''
    bubble.classList.add('show')
    if (!stay) hide = setTimeout(() => bubble.classList.remove('show'), 4200)
  }
  function unhint() {
    marks.forEach((el) => el.classList.remove('hinted'))
    marks = []
    tracer?.remove()
    tracer = null
    bubble.classList.remove('show')
  }
  function hint({ text, from, to }) {
    unhint()
    const find = (list) => [list || []].flat().filter(Boolean)
    const a = find(from),
      b = find(to)
    marks = [...a, ...b]
    marks.forEach((el) => el.classList.add('hinted'))
    toast(text, true)
    window.tableCue?.('hint')
    if (a[0] && b[0] && isCard(a[0]) && !calm.matches) {
      const p = a[0].getBoundingClientRect(),
        q = b[0].getBoundingClientRect()
      tracer = a[0].cloneNode(true)
      tracer.className += ' tracer'
      tracer.removeAttribute('onclick')
      tracer.removeAttribute('aria-label')
      tracer.setAttribute('aria-hidden', 'true')
      const felt = a[0].closest('.felt'),
        f = felt.getBoundingClientRect()
      tracer.style.cssText = `left:${p.x - f.x - felt.clientLeft}px;top:${p.y - f.y - felt.clientTop}px;width:${p.width}px`
      felt.append(tracer)
      const mine = tracer
      mine
        .animate(
          [
            { opacity: 0, transform: 'none' },
            { opacity: 0.9, transform: 'none', offset: 0.15 },
            { opacity: 0.9, transform: `translate(${q.x - p.x}px,${q.y - p.y}px)`, offset: 0.75 },
            { opacity: 0, transform: `translate(${q.x - p.x}px,${q.y - p.y}px)` },
          ],
          { duration: 1150, iterations: 2, easing: 'ease-in-out', fill: 'forwards' },
        )
        .finished.catch(() => {})
        .then(() => mine.remove())
    }
  }

  // --- A quiet minute at a table earns a hint. Any move, tap or key starts the minute again.
  const patience = 60000
  let idle
  function rest() {
    clearTimeout(idle)
    if (!live() || document.hidden) return
    idle = setTimeout(() => {
      if (!live() || live().matches('[data-live~="over"]')) return
      if (drag?.active || document.querySelector('dialog[open]')) return rest()
      window.giveHint?.(true)
    }, patience)
  }
  addEventListener('pointerdown', rest, true)
  addEventListener('keydown', rest, true)
  document.addEventListener('visibilitychange', rest)

  addEventListener('pointerdown', onDown)
  addEventListener('pointermove', onMove)
  addEventListener('pointerup', onUp)
  addEventListener('pointercancel', abandon)
  addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || document.querySelector('dialog[open]')) return
    if (drag?.active) abandon()
    else window.letGo?.()
  })
  addEventListener('blur', abandon)
  addEventListener('click', onClick, true)
  addEventListener('dragstart', (e) => e.target.closest?.('.card') && e.preventDefault())
  // Whatever was just thrown tumbles into place. Returns how long that takes in milliseconds.
  // Dice are cubes (throw.js). Coins and tops spin, each a little later than the last.
  function tumble() {
    const thrown = [...document.querySelectorAll('[data-live] .die.fresh')],
      dice = thrown.filter((el) => el.dataset.n)
    if (!thrown.length) return 0
    if (dice.length && window.throwDice && !calm.matches) return window.throwDice(dice)
    window.tableCue?.('roll')
    if (calm.matches) return 0
    document.querySelectorAll('[data-live] .die.fresh').forEach((el, i) =>
      el.animate(
        [
          {
            opacity: 0.4,
            transform: `translate(${-50 - i * 6}px,-46px) rotate(-${250 + i * 40}deg)`,
          },
          { opacity: 1, transform: 'translate(4px,3px) rotate(14deg)', offset: 0.72 },
          { transform: 'none' },
        ],
        { duration: 430 + i * 45, easing: ease, fill: 'backwards' },
      ),
    )
    return 500
  }
  const api = { paint, hint, toast, nudge, tumble, way: null }
  return api
})()
