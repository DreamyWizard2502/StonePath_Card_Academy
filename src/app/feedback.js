// What a move sounds like and feels like. Tables call tableCue(type, delay). audio.js has the sounds.
;(() => {
  const bar = document.querySelector('.bar,body>header:not(:has(.bar))'),
    here = document.currentScript.src
  function recall(key) {
    try {
      return localStorage.getItem('stonepath.' + key)
    } catch {}
  }
  function toggle(name, label, icon, on, change) {
    const button = document.createElement('button')
    button.id = name
    button.className = 'fx'
    button.setAttribute('aria-label', label)
    button.innerHTML = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true">${icon}<path d="M3 3l18 18"/></svg>`
    const sync = () => {
      button.setAttribute('aria-pressed', String(on))
      button.title = (on ? 'Turn off ' : 'Turn on ') + label.toLowerCase()
    }
    button.onclick = () => {
      on = !on
      sync()
      try {
        localStorage.setItem('stonepath.' + name, on ? 'on' : 'off')
      } catch {}
      change(on)
    }
    sync()
    bar.append(button)
  }

  // --- Night. The page starts with the phone's own choice (index.html). The classics are always dark.
  const look = document.documentElement.classList,
    dusk = () =>
      (document.querySelector('[name=theme-color]').content = look.contains('night')
        ? '#0f1714'
        : '#154c40')
  if (document.querySelector('.bar')) {
    dusk()
    toggle(
      'night',
      'Night mode',
      '<path d="M20 14.500A8.500 8.500 0 1 1 10.500 4a7 7 0 0 0 9.500 10.500Z"/>',
      look.contains('night'),
      (on) => {
        look.toggle('night', on)
        dusk()
      },
    )
  }

  // --- Touch. Only your own moves are felt, so note when a finger was last on the page.
  let touched = -1e4,
    tapped = -1e4
  const now = () => performance.now()
  for (const type of ['pointerdown', 'pointerup', 'keydown'])
    addEventListener(type, () => (touched = now()), true)

  // Android can vibrate in patterns, in milliseconds on and off.
  const patterns = {
      tap: 8,
      pick: 6,
      place: 13,
      slide: 10,
      no: [16, 45, 16],
      roll: [12, 50, 9, 70, 7, 90, 5],
      success: [12, 60, 20],
      win: [12, 70, 12, 70, 12, 70, 35],
    },
    apple =
      /iP(hone|ad|od)/.test(navigator.userAgent) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1),
    // Safari cannot vibrate, but it ticks when a real tap flips a switch.
    ticks = apple && 'switch' in HTMLInputElement.prototype,
    buzzes = !apple && !!navigator.vibrate && matchMedia('(pointer: coarse)').matches
  let feel = recall('vibration') !== 'off'
  let pulse = () => {}
  function touch(type, pattern) {
    if (!feel || !(pattern || patterns[type])) return
    if (buzzes) navigator.vibrate(pattern || patterns[type])
    // A tap has ticked already. Before iOS 26.5 a script may tick for a drop as well.
    else if (ticks && now() - tapped > 200) pulse()
  }
  // So every button carries an unseen label with a switch in it. The label passes the tap on to
  // the switch, and the button still gets its own click.
  function prepareTicks() {
    const tick = document.createElement('label'),
      spare = document.createElement('div')
    tick.className = 'tick'
    tick.setAttribute('aria-hidden', 'true')
    tick.innerHTML = '<input type="checkbox" switch tabindex="-1" />'
    spare.className = 'spare'
    spare.append(tick.cloneNode(true))
    document.body.append(spare)
    const own = spare.firstChild
    pulse = () => own.click()
    const show = () => document.documentElement.classList.toggle('ticks', feel)
    show()
    const cover = () => {
      for (const b of document.querySelectorAll('button:not(:has(> .tick))'))
        b.append(tick.cloneNode(true))
    }
    cover()
    new MutationObserver(cover).observe(document.body, { childList: true, subtree: true })
    // The switch's own click is not a second tap. Nobody else should see it.
    addEventListener(
      'click',
      (e) => {
        if (e.target === own || e.target.parentNode?.className === 'tick')
          e.stopImmediatePropagation()
      },
      true,
    )
    // A move often redraws the button it came from. Keep the label on the page until it has ticked.
    addEventListener('click', (e) => {
      if (e.target.className === 'tick' && !e.target.isConnected)
        spare.replaceChildren(own, e.target)
    })
    return show
  }
  if (ticks || buzzes) {
    const show = ticks ? prepareTicks() : () => {}
    toggle(
      'vibration',
      'Vibration',
      '<rect x="8" y="4" width="8" height="16" rx="2"/><path d="M4.500 9v6M1.500 10.500v3M19.500 9v6M22.500 10.500v3"/>',
      feel,
      (on) => {
        feel = on
        show()
        touch('place')
      },
    )
  }

  // --- Sound. Nothing is downloaded until somebody turns it on.
  let enabled = recall('audio') === 'on',
    audio,
    effects
  function wake() {
    if (!enabled) return
    try {
      if (!audio) {
        // Play along with music and respect the silent switch.
        if (navigator.audioSession) navigator.audioSession.type = 'ambient'
        audio = new AudioContext()
      }
      if (audio.state !== 'running') audio.resume().catch(() => {})
      effects ??= import(new URL('audio.js' + new URL(here).search, here).href)
        .then((m) => m.createEffects(audio))
        .catch(() => {
          effects = null
        })
    } catch {
      enabled = false
    }
  }
  // Turn moments into the vibrate format: on, off, on, off.
  function beats(knocks) {
    const list = [0]
    let at = 0
    for (const [seconds, force] of knocks) {
      const wait = Math.round(seconds * 1000) - at,
        buzz = Math.round(4 + force * 12)
      if (wait < 12) continue
      list.push(wait, buzz)
      at += wait + buzz
    }
    return list
  }
  const kit = () => (typeof catalog === 'undefined' ? '' : catalog[id]?.set)
  function cue(type, delay = 0) {
    const asked = now(),
      mine = asked - touched < (type === 'win' || type === 'success' ? 4000 : 400)
    // Sown stones are felt as they land. delay then lists [seconds, force].
    if (mine) touch(type, type === 'drops' && beats(delay))
    if (!enabled || !effects) return
    effects.then((play) => {
      // A sound that arrives late is worse than none.
      if (enabled && (now() - asked < 200 || type === 'hint'))
        play?.(type, kit(), delay, mine ? 1 : 0.6)
    })
  }
  window.tableCue = cue
  toggle(
    'audio',
    'Sound effects',
    '<path d="M3 9h4l5-4v14l-5-4H3Z"/><path d="M16 8q4 4 0 8M19 5q7 7 0 14"/>',
    enabled,
    (on) => {
      enabled = on
      wake()
      if (on) cue('hint')
      else audio?.suspend().catch(() => {})
    },
  )
  // Browsers allow sound only after a touch. A drag counts too.
  addEventListener('pointerup', wake, true)
  addEventListener(
    'click',
    (e) => {
      const button = e.target.closest?.('button')
      if (!button || !e.isTrusted) return
      wake()
      tapped = now()
      touch('tap')
      // Buttons are felt but not heard. Pieces are both.
      if (button.matches('.card') && !button.closest('[data-live]')) cue('pick')
    },
    true,
  )
})()
