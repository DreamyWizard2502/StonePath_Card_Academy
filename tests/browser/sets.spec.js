import { test, expect } from '@playwright/test'
import { catalog } from '../rules/context.js'
import { seeded } from './seeded.js'
// Every game outside the card box, played to its end by following the hints. A hint must name
// controls that exist, are enabled and change the game.
const { sets } = catalog(),
  sizes = [
    { width: 390, height: 844 },
    { width: 1280, height: 850 },
  ]
delete sets.cards
for (const { ids, games, key } of Object.values(sets))
  ids.forEach((i, n) =>
    test(`${key}: ${games[n].name}`, async ({ page }) => {
      test.setTimeout(90000)
      const errors = []
      page.on('pageerror', (e) => errors.push(e.message))
      await page.setViewportSize(sizes[n % 2])
      await page.emulateMedia({ reducedMotion: 'reduce' })
      await page.addInitScript(seeded)
      await page.addInitScript(() => {
        const delay = window.setTimeout
        window.setTimeout = (f, ms, ...args) => delay(f, (ms || 0) / 40, ...args)
      })
      await page.goto('/')
      await page.evaluate((i) => enter(i), i)
      await page.locator('[data-live]').first().waitFor()
      const played = await page.evaluate(follow)
      expect(errors).toEqual([])
      expect(played.problem).toBe('')
      expect(played.end).toBeTruthy()
      expect(played.moves).toBeGreaterThan(0)
      await expect(page.getByRole('button', { name: /again|new|next/i }).first()).toBeVisible()
    }),
  )
async function follow() {
  const press = (key) => {
      const el = spot(key),
        control = el?.matches('[onclick]')
          ? el
          : el?.querySelector('.land') || el?.querySelector('[onclick]')
      if (!control || control.disabled) return false
      control.click()
      return true
    },
    wait = (ms) => new Promise((done) => setTimeout(done, ms * 40))
  let moves = 0,
    same = 0
  while (!g.end) {
    if (g.auto) {
      await wait(4)
      continue
    }
    while (help().thinking?.());
    const h = help().hint(),
      before = JSON.stringify(g)
    if (!h?.from) return { problem: 'no hint: ' + before.slice(0, 300) }
    for (const key of [h.from].flat())
      if (!press(key)) return { problem: 'cannot press ' + key + ': ' + h.text }
    if (h.to && g.sel?.length && !press(h.to)) return { problem: 'cannot reach ' + h.to }
    same = JSON.stringify(g) === before ? same + 1 : 0
    if (same > 3) return { problem: 'no effect: ' + h.text }
    if (document.documentElement.scrollWidth > innerWidth + 1) return { problem: 'too wide' }
    if (++moves > 3000) return { problem: 'never ends' }
    if (moves % 15 === 0) await wait(1)
  }
  return { problem: '', end: g.end, moves }
}
