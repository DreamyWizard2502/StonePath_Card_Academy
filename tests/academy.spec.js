import { test, expect } from '@playwright/test'
const button = (scope, name) => scope.getByRole('button', { name, exact: true })
test.beforeEach(async ({ page }) => {
  page.setDefaultTimeout(4000)
  await page.goto('/')
})
test('search, filters, bookmarks and keyboard navigation', async ({ page }) => {
  const tiles = page.locator('.tile:visible')
  await expect(tiles).toHaveCount(30)
  await page.getByRole('searchbox').fill('spad')
  await expect(tiles).toHaveCount(1)
  await button(page, 'Save Spades').press('Enter')
  await page.reload()
  await button(page, 'Saved').click()
  await expect(tiles).toHaveCount(1)
  await expect(tiles).toContainText('Spades')
  await button(page, 'Unsave Spades').click()
  await expect(tiles).toHaveCount(0)
  await button(page, 'Solitaire').click()
  await expect(tiles).toHaveCount(8)
})
test('all four labs show feedback', async ({ page }) => {
  for (let i = 0; i < 4; i++) {
    await button(page, 'Skill lab').click()
    await page.locator('.labgrid button').nth(i).click()
    await page.locator('#choices button').first().click()
    await expect(button(page, 'New problem →')).toBeVisible()
  }
})
test('guided blackjack records a result', async ({ page }) => {
  await button(page, 'Start lesson').click()
  await button(page, 'You bust').click()
  await button(page, 'Guided play →').click()
  await expect(page.locator('.stage')).toBeVisible()
  if (await button(page, 'Stand').count()) await button(page, 'Stand').click()
  await button(page, 'Progress').click()
  await expect(page.locator('.statusline')).toContainText('1 finished')
})
test('stock draw and undo survive entering a game', async ({ page }) => {
  const tile = page.locator('.tile').filter({ hasText: 'Klondike' })
  await button(tile, 'Play').click()
  await button(page, 'Draw').click()
  await expect(page.locator('.felt')).toContainText('23 left')
  await button(page, 'Undo').click()
  await expect(page.locator('.felt')).toContainText('24 left')
  await page.reload()
  await button(tile, 'Resume').click()
  await expect(page.locator('.felt')).toContainText('24 left')
})
for (const width of [390, 820, 1440]) {
  test('all 30 tables and tutorials open at ' + width + 'px', async ({ page }) => {
    test.setTimeout(240000)
    const errors = []
    page.on('pageerror', (error) => errors.push(error.message))
    await page.setViewportSize({ width, height: 850 })
    const names = await page.locator('.tile h3').allTextContents()
    expect(names).toHaveLength(30)
    for (const name of names) {
      for (const mode of ['Learn', 'Play']) {
        const tile = page
          .locator('.tile')
          .filter({ has: page.getByRole('heading', { name, exact: true }) })
        await tile
          .getByRole('button', { name: mode === 'Play' ? /^(Play|Resume)$/ : /^Learn$/ })
          .click()
        await expect(page.locator('.felt').first(), name).toBeVisible()
        expect(
          await page.evaluate(() => document.documentElement.scrollWidth),
          name,
        ).toBeLessThanOrEqual(width + 1)
        if (mode === 'Learn') {
          await button(page, 'Step-by-step walkthrough').click()
          const dialog = page.locator('dialog[open]')
          await expect(dialog).toBeVisible()
          const frames = await dialog.evaluate((d) => {
            const result = []
            for (let i = 0; i < 4; i++) {
              result.push([
                d.querySelector('.eyebrow').textContent,
                d.scrollWidth <= d.clientWidth + 1,
                d.querySelector('p').textContent.length > 30,
              ])
              d.querySelector('#next').click()
            }
            return result
          })
          expect(frames, name).toEqual(
            [1, 2, 3, 4].map((i) => ['Worked example · Step ' + i + ' of 4', true, true]),
          )
          await expect(dialog).toHaveCount(0)
        }
        expect(errors, name).toEqual([])
        await page.goto('/')
      }
    }
  })
}
test('opt-in effects load once, mute persists and movement can be reduced', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const sound = button(page, 'Sound effects')
  await expect(sound).toHaveAttribute('aria-pressed', 'false')
  const audio = page.waitForResponse((r) => r.url().endsWith('/audio.js'), { timeout: 4000 })
  await sound.click()
  expect((await audio).ok()).toBeTruthy()
  await button(page, 'Start lesson').click()
  expect(
    await page
      .locator('.card')
      .evaluateAll((cards) => cards.flatMap((c) => c.getAnimations()).length),
  ).toBe(0)
  await page.reload()
  await expect(sound).toHaveAttribute('aria-pressed', 'true')
  await sound.click()
  await page.reload()
  await expect(sound).toHaveAttribute('aria-pressed', 'false')
})
