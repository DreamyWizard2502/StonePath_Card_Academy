// Points the shared table at the marble game that is open.
sets.marbles.help = {
  hint: () => (id === 1202 ? duelHelp.hint() : id === 1201 ? hopHint() : ringHint()),
  coach: () =>
    id === 1202
      ? duelHelp.coach()
      : id === 1201
        ? 'Work from the outside in. Clear the four arms and keep a few marbles near the middle.'
        : 'Hit a marble that lies near the edge, or strike the group hard. Hit one full on and your shooter tends to stay.',
  thinking: () => id === 1201 && hopThinking(),
  targets(card) {
    if (id === 1202) return duelHelp.targets(card)
    const from = Number(card.closest('[data-cell]').dataset.cell)
    return jumps33
      .filter((j) => j[0] === from && canJump(g.b, j))
      .map((j) => ({
        el: document.querySelector(`[data-live] [data-cell="${j[2]}"]`),
        run: () => act(from, j[2]),
      }))
  },
}
