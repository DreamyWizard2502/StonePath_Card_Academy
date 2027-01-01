// The entrance of cards outside a live table, for the academy and the classics.
;(() => {
  const root = document.querySelector('#app'),
    motion = matchMedia('(prefers-reduced-motion: reduce)')
  // Tables animate themselves in motion.js. This covers labs and lessons drawn in one go.
  function update() {
    if (root.querySelector('[data-live]')) return
    const cards = Array.from(root.querySelectorAll('.card'))
    if (!cards.length) return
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
})()
