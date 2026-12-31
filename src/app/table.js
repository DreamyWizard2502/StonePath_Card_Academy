// Shared by the academy and classic tables. Keep effects out of the rules.
;(() => {
  const root = document.querySelector('#app'),
    motion = matchMedia('(prefers-reduced-motion: reduce)')
  const toggle = document.createElement('button')
  toggle.id = 'sound'
  toggle.setAttribute('aria-label', 'Sound effects')
  toggle.innerHTML =
    '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M3 9h4l5-4v14l-5-4H3Z"/><path d="M16 8q4 4 0 8M19 5q7 7 0 14"/><path d="M3 3l18 18"/></svg>'
  document.querySelector('.bar,body>header:not(:has(.bar))').append(toggle)
  let enabled = false,
    audio,
    effects
  try {
    enabled = localStorage.getItem('stonepath.audio') === 'on'
  } catch {}
  function sync() {
    toggle.setAttribute('aria-pressed', String(enabled))
    toggle.title = enabled ? 'Mute sound effects' : 'Enable sound effects'
  }
  sync()
  const url = new URL('audio.js', document.currentScript.src)
  function cue(type) {
    if (!enabled || !audio) return
    effects ??= import(url.href).then((m) => m.createEffects(audio)).catch(() => null)
    effects.then((play) => {
      if (enabled) play?.(type)
    })
  }
  window.tableCue = cue
  document.addEventListener(
    'click',
    (event) => {
      const target = event.target.closest('button')
      if (!target) return
      if (target === toggle) {
        enabled = !enabled
        sync()
        try {
          localStorage.setItem('stonepath.audio', enabled ? 'on' : 'off')
        } catch {}
        if (!enabled) audio?.suspend().catch(() => {})
      }
      if (!enabled) return
      try {
        audio ??= new AudioContext()
        if (audio.state !== 'running') audio.resume().catch(() => {})
        if (!target.matches('.card')) cue('tap')
        else if (!target.closest('[data-live]')) cue('slide')
        else effects ??= import(url.href).then((m) => m.createEffects(audio)).catch(() => null)
      } catch {
        enabled = false
        sync()
        toggle.title = 'Audio unavailable'
      }
    },
    true,
  )

  // Print pips on roomy cards. Overlapping cards keep the simple face.
  window.printCards = (scope) => {
    for (const card of scope.querySelectorAll('.card:not(.mj, .bone, .man)')) {
      const roomy = !card.matches('.back,.inside .hand *,.sol *,.fan *,.pile *')
      if (roomy === card.classList.contains('printed')) continue
      const icon = card.querySelector('i'),
        name = card.getAttribute('aria-label')
      if (roomy && icon && name) decorate(card, name)
      else if (!roomy && icon) {
        card.classList.remove('printed')
        icon.className = ''
        icon.textContent = name.slice(-1)
      }
    }
  }
  // Tables animate themselves in motion.js. This covers labs and lessons drawn in one go.
  function update() {
    if (root.querySelector('[data-live]')) return
    const cards = Array.from(root.querySelectorAll('.card'))
    if (!cards.length) return
    window.printCards(root)
    cue('deal')
    if (motion.matches) return
    cards.slice(0, 14).forEach((card, i) =>
      card.animate(
        [
          { opacity: 0, transform: 'translate(12px,-20px) rotate(5deg)' },
          { opacity: 1, transform: 'none' },
        ],
        { duration: 220, delay: i * 18, easing: 'cubic-bezier(.2,.7,.25,1)', fill: 'backwards' },
      ),
    )
  }
  new MutationObserver(update).observe(root, { childList: true })
  update()
  function decorate(card, face) {
    const rank = face.slice(0, -1),
      suit = face.slice(-1)
    const icon = card.querySelector('i')
    icon.setAttribute('aria-hidden', 'true')
    card.classList.add('printed')
    if (!Number(rank)) {
      icon.textContent = rank === 'A' ? suit : '♛'
      icon.classList.add('seal')
      return
    }
    const pos = [
      '',
      '',
      '17',
      '147',
      '0268',
      '02468',
      '023568',
      '0235698',
      '0235698a',
      '0b2c68de4',
      '0b2c68defg',
    ][rank]
    icon.textContent = ''
    for (const key of pos) {
      const pip = document.createElement('b')
      const [x, y] = [
        [0, 0],
        [1, 0],
        [2, 0],
        [0, 50],
        [1, 50],
        [2, 50],
        [0, 100],
        [1, 100],
        [2, 100],
        [1, 25],
        [1, 75],
        [0, 33],
        [2, 33],
        [0, 67],
        [2, 67],
        [1, 17],
        [1, 83],
      ][parseInt(key, 17)]
      pip.style.left = x * 50 + '%'
      pip.style.top = y + '%'
      pip.textContent = suit
      if (y > 50) pip.style.rotate = '180deg'
      icon.append(pip)
    }
  }
})()
