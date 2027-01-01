// Card faces and the entrance of cards outside a live table, for the academy and the classics.
;(() => {
  const root = document.querySelector('#app'),
    motion = matchMedia('(prefers-reduced-motion: reduce)')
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
    tableCue('slide')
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
