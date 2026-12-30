import { test, expect } from '@playwright/test'
// Resume a legal late deal. Each foundation is complete except for its king.
for (const [width, height, touch] of [
  [390, 844, true],
  [820, 1180, true],
  [1440, 900, false],
]) {
  test.describe('Endgames at ' + width, () => {
    test.use({ viewport: { width, height }, hasTouch: touch, isMobile: touch })
    test('resume and finish Klondike and FreeCell', async ({ page }) => {
      await page.goto('/')
      await page.evaluate(() => {
        const sessions = {}
        for (const id of [3, 11]) {
          const count = id === 3 ? 7 : 8
          sessions[id] = {
            f: [12, 12, 12, 12],
            cells: [null, null, null, null],
            sel: [],
            d: [],
            b: [],
            t: [],
            msg: '',
            n: 0,
            score: 0,
            down: Array(count).fill(0),
            a: Array.from({ length: count }, (_, i) => (i < 4 ? [i * 13 + 12] : [])),
          }
        }
        localStorage.setItem('academy4', JSON.stringify({ sessions }))
      })
      const press = async (el) => (touch ? el.tap() : el.click())
      for (const i of [3, 11]) {
        await page.reload()
        await press(page.locator('.tile').nth(i).getByRole('button', { name: 'Resume' }))
        for (const suit of '♣♦♥♠') {
          await press(page.getByRole('button', { name: 'K' + suit, exact: true }))
          await press(page.getByRole('button', { name: 'Q' + suit, exact: true }))
        }
        await expect(page.getByText('You win', { exact: true })).toBeVisible()
        await expect(page.getByText('Foundations · 52 / 52')).toBeVisible()
      }
    })
  })
}
