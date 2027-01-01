import { test, expect } from '@playwright/test'
import { catalog } from '../rules/context.js'
const button = (scope, name) => scope.getByRole('button', { name, exact: true })
test.beforeEach(async ({ page }) => {
  page.setDefaultTimeout(4000)
  await page.goto('/')
})
test('search, filters, bookmarks and keyboard navigation', async ({ page }) => {
  const tiles = page.locator('.tile:visible')
  // Opening a set shows its games. Searching looks through every set.
  await expect(tiles).toHaveCount(30)
  await page.locator('[data-set="dice"]').click()
  await expect(tiles).toHaveCount(sets.dice.ids.length)
  await expect(page.locator('[data-set="dice"]')).toHaveAttribute('aria-pressed', 'true')
  await page.reload()
  await expect(tiles).toHaveCount(sets.dice.ids.length)
  await page.locator('[data-set="cards"]').click()
  await page.getByRole('searchbox').fill('backgam')
  await expect(tiles.first()).toContainText('Backgammon')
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
  await expect(page.getByRole('heading', { name: 'Meet the deck' })).toBeVisible()
  await button(page, 'I know this, skip to Blackjack').click()
  const next = page.getByRole('button', { name: /^(Next →|Skip)$/ })
  while (await next.count()) await next.click()
  await button(page, 'You bust').click()
  await button(page, 'Play with coaching →').click()
  // The lesson stays on screen until the game has loaded.
  await expect(page.locator('.felt:not(.lesson)')).toBeVisible()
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
const { sets } = catalog()
// The thirty card games are split so that the tests can share the work.
const shelves = Object.values(sets).flatMap(({ key, ids }) =>
  [0, 10, 20].filter((n) => n < ids.length).map((n) => ({ key, ids: ids.slice(n, n + 10) })),
)
for (const width of [390, 820, 1440]) {
  for (const { key, ids } of shelves) {
    test(`${key} ${ids[0]}: tables and tutorials open at ${width}px`, async ({ page }) => {
      test.setTimeout(120000)
      const errors = []
      page.on('pageerror', (error) => errors.push(error.message))
      await page.emulateMedia({ reducedMotion: 'reduce' })
      await page.setViewportSize({ width, height: 850 })
      const fits = async (name) =>
        expect(
          await page.evaluate(() => document.documentElement.scrollWidth),
          name,
        ).toBeLessThanOrEqual(width + 1)
      for (const i of ids) {
        const tile = page.locator(`[data-game="${i}"]`),
          name = sets[key].games[i - sets[key].first].name
        await page.locator(`[data-set="${key}"]`).click()
        await button(tile, 'Learn').click()
        await expect(page.locator('.felt.lesson'), name).toBeVisible()
        await fits(name)
        const steps = await page.evaluate(walk)
        expect(steps.length, name).toBeGreaterThan(9)
        for (const step of steps)
          expect(step, name + ': ' + step.title).toMatchObject({
            words: true,
            inside: true,
            wide: false,
            solved: true,
          })
        await expect(button(page, 'Play with coaching →')).toBeVisible()
        await page.goto('/')
        await tile.getByRole('button', { name: /^(Play|Resume)$/ }).click()
        await expect(page.locator('[data-live]').first(), name).toBeVisible()
        await fits(name)
        expect(errors, name).toEqual([])
        await page.goto('/')
      }
    })
  }
}
// Walk every step: words, a table that fits, and practice taps with a right and a wrong answer.
function walk() {
  const result = []
  showLesson(id, true)
  for (let i = 0; i < course.length; i++) {
    goStep(i)
    const felt = document.querySelector('.felt').getBoundingClientRect()
    const inside = [
      ...document.querySelectorAll('.felt :is(.card, .cell, .die, .sign, svg)'),
    ].every((piece) => {
      const r = piece.getBoundingClientRect()
      return !r.width || (r.left >= felt.left - 2 && r.right <= felt.right + 2)
    })
    const step = course[i].s,
      asks = step && asksTap(step[2]),
      find = (right) => document.querySelector(`.felt [onclick^="lessonTap(${right}"]`)
    let solved = !asks || step.length === 4
    if (asks) {
      solved &&= !!find(false) && !!find(true)
      find(true)?.onclick()
      solved &&= !!document.querySelector('#feedback .note')
    }
    if (!step) document.querySelector('#choices [onclick*="true"]').onclick()
    result.push({
      title: document.querySelector('.aside h2').textContent,
      words: document.querySelector('.say').textContent.length > 9,
      inside,
      wide: document.documentElement.scrollWidth > innerWidth + 1,
      solved,
    })
  }
  return result
}
test('opt-in effects load once, mute persists and movement can be reduced', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const sound = button(page, 'Sound effects')
  await expect(sound).toHaveAttribute('aria-pressed', 'false')
  const audio = page.waitForResponse((r) => r.url().includes('/audio.js?v='), { timeout: 4000 })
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

test('an open page moves to a new version by itself, once, and never in the middle of a game', async ({
  page,
}) => {
  const loads = []
  page.on('request', (r) => r.isNavigationRequest() && loads.push(r.url()))
  const scripts = () =>
    page.evaluate(() =>
      [...document.scripts].filter((s) => s.src).map((s) => new URL(s.src).search),
    )
  expect(new Set(await scripts()).size).toBe(1)
  expect((await scripts())[0]).toMatch(/^\?v=\w{10}$/)
  await page.route('**/version.txt', (route) => route.fulfill({ body: 'abcdef1234' }))
  // While a game is open nothing happens.
  await page.evaluate(() => {
    enter(2)
    checked = 0
  })
  await page.locator('[data-live]').waitFor()
  await page.evaluate(() => freshen())
  await page.waitForTimeout(200)
  expect(loads).toHaveLength(0)
  // Back on the shelf it reloads, and does not keep trying.
  await page.evaluate(() => library())
  await expect.poll(() => loads.length).toBe(1)
  await page.locator('#grid').waitFor()
  await page.evaluate(() => {
    checked = 0
    return freshen()
  })
  await page.waitForTimeout(300)
  expect(loads).toHaveLength(1)
})
