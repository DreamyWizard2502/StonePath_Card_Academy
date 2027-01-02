import { test, expect, devices } from '@playwright/test'
import { seeded } from './seeded.js'
// How the tables feel: dragging, undo, double taps, hints and the quiet minute.
async function open(page, i) {
  await page.addInitScript(seeded)
  await page.goto('/')
  await page.evaluate((i) => enter(i), i)
  await page.locator('[data-live]').waitFor()
  await page.evaluate(() => document.getAnimations().forEach((a) => a.finish()))
}
async function drag(page, from, to, touch) {
  const [a, b] = await page.evaluate(
    (pair) =>
      pair.map((q, i) => {
        const el = document.querySelector(q),
          r = el.getBoundingClientRect()
        return i ? [r.x + r.width / 2, r.y + r.height / 2] : [r.x + 9, r.y + 9]
      }),
    [from, to],
  )
  const cdp = touch && (await page.context().newCDPSession(page))
  const send = (type, x, y) =>
    cdp.send('Input.dispatchTouchEvent', {
      type,
      touchPoints: type === 'touchEnd' ? [] : [{ x, y }],
    })
  const at = (i) => [a[0] + ((b[0] - a[0]) * i) / 10, a[1] + ((b[1] - a[1]) * i) / 10]
  if (touch) await send('touchStart', ...a)
  else {
    await page.mouse.move(...a)
    await page.mouse.down()
  }
  for (let i = 1; i <= 10; i++)
    await (touch ? send('touchMove', ...at(i)) : page.mouse.move(...at(i)))
  if (touch) await send('touchEnd')
  else await page.mouse.up()
  await page.waitForTimeout(80)
}
const spots = (page) =>
  page.evaluate(() => {
    while (id === 11 && !freecellThink(20));
    const h = hintFor()
    return [h.from, h.to].map((k) => k && '[onclick="act(' + k + ')"]')
  })
for (const [name, touch, viewport] of [
  ['mouse', false, { width: 1440, height: 900 }],
  ['touch', true, { width: 390, height: 844 }],
]) {
  test.describe(name, () => {
    test.use({ viewport, hasTouch: touch, isMobile: touch })
    test('drag solitaire cards, reject a bad drop and undo by whole moves', async ({ page }) => {
      const errors = []
      page.on('pageerror', (e) => errors.push(e.message))
      for (const i of [3, 11]) {
        await open(page, i)
        const start = await page.evaluate(() => position())
        for (let n = 1; n <= 3; n++) {
          const [from, to] = await spots(page)
          await drag(page, from, to, touch)
          expect(await page.evaluate(() => undo.length)).toBe(n)
        }
        const before = await page.evaluate(() => position())
        await drag(page, '.pile:last-child .card:last-child', '.felt > .cap', touch)
        expect(await page.evaluate(() => position())).toBe(before)
        await expect(page.locator('.lifted, .drop, .lift')).toHaveCount(0)
        for (let n = 0; n < 3; n++) await page.getByRole('button', { name: 'Undo' }).click()
        expect(await page.evaluate(() => position())).toBe(start)
      }
      expect(errors).toEqual([])
    })
    test('drag a card from hand to table', async ({ page }) => {
      for (const i of [6, 23, 24, 25, 26, 27, 29]) {
        await open(page, i)
        const before = await page.evaluate(() => position())
        await drag(page, 'button.card[onclick]', '[data-drop]', touch)
        expect(await page.evaluate(() => position()), 'game ' + i).not.toBe(before)
      }
    })
  })
}
test('a lifted card stays solid under the pointer', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await open(page, 11)
  const box = await page.locator('.pile .card').last().boundingBox()
  await page.mouse.move(box.x + 20, box.y + 20)
  await page.mouse.down()
  await page.mouse.move(box.x - 150, box.y - 90, { steps: 6 })
  const lifted = page.locator('.lifted')
  await expect(lifted).toHaveCount(1)
  expect(await lifted.evaluate((c) => getComputedStyle(c).backgroundColor)).toMatch(/^rgb\(/)
  await page.keyboard.press('Escape')
  await expect(lifted).toHaveCount(0)
  await page.mouse.up()
})
test('a double tap sends a card home', async ({ page }) => {
  await open(page, 3)
  await page.getByRole('button', { name: 'A♠', exact: true }).dblclick()
  await expect(page.getByText('Foundations · 1 / 52')).toBeVisible()
})
test('a quiet minute brings one hint, and activity restarts the wait', async ({ page }) => {
  await page.clock.install()
  await open(page, 3)
  const toast = page.locator('#toast')
  await page.clock.runFor(50000)
  await page.keyboard.press('Shift')
  await page.clock.runFor(50000)
  await expect(toast).not.toHaveClass(/show/)
  await page.clock.runFor(11000)
  await expect(toast).toHaveClass(/show/)
  await expect(toast).toContainText('Need a nudge?')
  await expect(page.locator('.hinted')).toHaveCount(2)
  await page.getByRole('button', { name: 'Draw', exact: true }).click()
  await expect(toast).not.toHaveClass(/show/)
  await expect(page.locator('.hinted')).toHaveCount(0)
})
test('the quiet minute also works at the classic tables', async ({ page }) => {
  await page.addInitScript(seeded)
  await page.clock.install()
  await page.goto('/sets/cards/classics/index.html?game=1&mode=play')
  await page.clock.runFor(4000)
  await page.clock.runFor(61000)
  await expect(page.locator('#toast')).toHaveClass(/show/)
  await expect(page.locator('.hinted').first()).toBeVisible()
})
test('every hint points at something on the table', async ({ page }) => {
  await page.addInitScript(seeded)
  await page.goto('/')
  for (let i = 0; i < 30; i++) {
    if ([1, 4, 5].includes(i)) continue
    await page.evaluate((i) => enter(i), i)
    await page.waitForFunction((i) => id === i && document.querySelector('[data-live]'), i)
    // Follow the hints for a while. Each one must name a control that exists and changes the game.
    const trail = await page.evaluate(async () => {
      for (let n = 0; n < 40 && !g.end; n++) {
        while (id === 11 && !freecellThink(20));
        const h = hintFor()
        if (!h.from) return h.text ? 'ok' : 'silent'
        const from = [h.from].flat().map(spot)
        if (from.some((el) => !el)) return 'missing ' + JSON.stringify(h)
        if (h.to && !spot(h.to)) return 'missing target ' + JSON.stringify(h)
        const before = JSON.stringify(g)
        if (from[0].onclick) from[0].onclick()
        else spot(h.to).onclick()
        if (h.to && !g.end && g.sel.length && spot(h.to)?.onclick) spot(h.to).onclick()
        if (JSON.stringify(g) === before) return 'no effect ' + JSON.stringify(h)
      }
      return 'ok'
    })
    expect(trail, 'game ' + i).toBe('ok')
  }
})
test('a dimmed card explains itself', async ({ page }) => {
  await open(page, 6)
  await page
    .locator('.hand .card[aria-disabled]')
    .first()
    .click({ position: { x: 8, y: 8 }, force: true })
  await expect(page.locator('#toast')).toContainText(
    /so you must play one|always starts the first trick/,
  )
})
test('drag at the classic tables', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.addInitScript(seeded)
  for (const [game, table] of [
    [1, '.table'],
    [2, '.duel'],
  ]) {
    await page.goto('/sets/cards/classics/index.html?game=' + game + '&mode=play')
    if (game === 2) {
      await page.getByRole('button', { name: 'Suggest' }).click()
      await page.getByRole('button', { name: 'Exchange', exact: true }).click()
      await page.getByRole('button', { name: 'Start tricks' }).click()
    }
    await page.locator('[data-live~="drag"]').waitFor()
    await page.waitForTimeout(400)
    const before = await page.evaluate(() => g.h[0].length)
    await drag(page, '.hand button.card[onclick]', table)
    expect(await page.evaluate(() => g.h[0].length)).toBe(before - 1)
  }
})

test('the FreeCell hint button thinks, then points at a move', async ({ page }) => {
  await open(page, 11)
  await page.getByRole('button', { name: 'Hint', exact: true }).click()
  await expect(page.locator('.hinted')).toHaveCount(2, { timeout: 10000 })
  await expect(page.locator('#toast')).toHaveClass(/show/)
})

test('Finish the game appears when the win is certain and can be undone midway', async ({
  page,
}) => {
  for (const i of [3, 11]) {
    await open(page, i)
    const finish = page.getByRole('button', { name: 'Finish the game' })
    await expect(finish).toHaveCount(0)
    // One move away from order: a jack rests on a ten until it moves to the queen.
    await page.evaluate(() => {
      const columns = id === 3 ? 7 : 8
      g.f = [9, 9, 9, 9]
      g.cells = [null, null, null, null]
      g.d = []
      g.b = []
      g.down = arr(columns).map(() => 0)
      g.a = arr(columns).map(() => [])
      g.a[0] = [12, 24, 10]
      g.a[1] = [38, 50, 36]
      g.a[2] = [25, 11, 23]
      g.a[3] = [51, 37]
      g.a[4] = [9, 49]
      g.a[5] = [22, 35, 48]
      undo = []
      paint()
    })
    await expect(finish).toHaveCount(0)
    await page.getByRole('button', { name: 'J♠', exact: true }).click()
    await page.getByRole('button', { name: 'Q♥', exact: true }).click()
    await expect(finish).toBeVisible()
    await expect(page.locator('#toast')).toContainText('Everything is in order')
    const before = await page.evaluate(() => position())
    await finish.click()
    await page.getByRole('button', { name: 'Undo' }).click()
    await page.waitForTimeout(350)
    expect(await page.evaluate(() => position())).toBe(before)
    // Leaving partway must not pull the player back to the table.
    await finish.click()
    await page.getByRole('button', { name: '← Library' }).click()
    await page.waitForTimeout(350)
    await expect(page.locator('#grid')).toBeVisible()
    await page.evaluate((i) => enter(i), i)
    await finish.click()
    await expect(page.getByText('You win', { exact: true })).toBeVisible()
    await expect(page.getByText('Foundations · 52 / 52')).toBeVisible()
  }
})

for (const [name, touch, viewport] of [
  ['mouse', false, { width: 1280, height: 850 }],
  ['touch', true, { width: 390, height: 844 }],
])
  test.describe(name + ' at the new tables', () => {
    test.use({ viewport, hasTouch: touch, isMobile: touch })
    test('pieces can be dragged where the hint points', async ({ page }) => {
      const errors = []
      page.on('pageerror', (e) => errors.push(e.message))
      // Chess, checkers, dominoes, backgammon, marble solitaire and Chinese checkers.
      for (const i of [400, 403, 100, 300, 1201, 1202]) {
        await open(page, i)
        await expect
          .poll(() => page.evaluate(() => !g.auto && document.getAnimations().length === 0))
          .toBe(true)
        const roll = page.getByRole('button', { name: /^Roll/ })
        if (await roll.count()) await roll.first().click()
        await expect
          .poll(() => page.evaluate(() => !g.auto && document.getAnimations().length === 0))
          .toBe(true)
        const [from, to, before] = await page.evaluate(() => {
          while (help().thinking?.());
          const h = help().hint()
          const mark = (key, name) => {
            const el = spot(key)
            el?.setAttribute('data-test', name)
            return el ? `[data-test="${name}"]` : null
          }
          return [
            mark([h.from].flat()[0], 'from'),
            h.to && mark(h.to, 'to'),
            JSON.stringify([g.s, g.p, g.h, g.b]),
          ]
        })
        expect(to, 'game ' + i).toBeTruthy()
        await drag(page, from, to, touch)
        expect(
          await page.evaluate(() => JSON.stringify([g.s, g.p, g.h, g.b])),
          'game ' + i,
        ).not.toBe(before)
        expect(errors).toEqual([])
      }
    })
  })

test('a checker on the bar shows where it comes in, and the board is numbered', async ({
  page,
}) => {
  await open(page, 300)
  await page.evaluate(() => {
    Object.assign(g, { turn: 0, auto: 0, phase: 'move', shown: [3, 5], dice: [3, 5], sel: [] })
    g.p = [
      [25, 16, 13, 13, 13, 9, 9, 8, 8, 8, 6, 6, 2, 2, 2],
      [24, 24, 18, 13, 13, 13, 8, 8, 8, 8, 6, 6, 6, 6, 3],
    ]
    paint()
  })
  const numbers = await page.locator('.rail b').allTextContents()
  expect(numbers.map(Number).sort((a, b) => a - b)).toEqual(
    Array.from({ length: 24 }, (_, i) => i + 1),
  )
  await expect(page.locator('.rail b.on')).toHaveText(['20', '22'])
  await page.locator('[data-point="22"] .land').click()
  expect(await page.evaluate(() => [g.p[0].includes(25), g.p[1].includes(25)])).toEqual([
    false,
    true,
  ])
})

test('the checkers board is labeled and marks a jump that must be taken', async ({ page }) => {
  await open(page, 403)
  await expect(page.locator('.files').last()).toHaveText('abcdefgh')
  await expect(page.locator('.ranks').first()).toHaveText('87654321')
  await page.evaluate(() => {
    g.s = duels[403].read('1r1r1r1r/r1r1r1r1/5r1r/2r5/3m4/8/1m1m1m1m/m1m1m1m1')
    g.auto = 0
    g.sel = []
    paint()
  })
  await expect(page.getByRole('heading', { name: 'You must jump' })).toBeVisible()
  await expect(page.locator('.must')).toHaveCount(1)
  await expect(page.locator('.shelf12 b')).toHaveText(['3', '1'])
  await page.locator('.must').click()
  await page.locator('[data-cell="17"] .land').click()
  await expect(page.locator('.shelf12 b').last()).toHaveText('2')
})

test('a picked piece can be put down again without moving it', async ({ page }) => {
  await open(page, 300)
  await page.evaluate(() => {
    Object.assign(g, { turn: 0, phase: 'move', dice: [5, 3], shown: [5, 3], sel: [], auto: 0 })
    paint()
  })
  const before = await page.evaluate(() => JSON.stringify(g.p)),
    picked = page.locator('.felt .pick'),
    same = () => page.evaluate(() => JSON.stringify(g.p))
  await page.locator('[data-point="13"] .card').last().click()
  await expect(picked).toHaveCount(1)
  await page.getByRole('button', { name: 'Unselect' }).click()
  await expect(picked).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Undo' })).toBeVisible()
  // Your own checkers on a lit point are picked up instead of played onto.
  await page.locator('[data-point="13"] .card').last().click()
  await page.locator('[data-point="8"] .card').first().click()
  await expect(page.locator('[data-point="8"] .pick')).toHaveCount(1)
  // A tap on the empty board puts it down, and so does Escape.
  await page.locator('[data-point="2"]').click()
  await expect(picked).toHaveCount(0)
  await page.locator('[data-point="13"] .card').last().click()
  await page.keyboard.press('Escape')
  await expect(picked).toHaveCount(0)
  expect(await same()).toBe(before)
})

test('on an iPhone every tap flips one unseen switch and still counts once', async ({
  browser,
}) => {
  const context = await browser.newContext({
      ...devices['iPhone 14'],
      defaultBrowserType: undefined,
    }),
    page = await context.newPage()
  await page.addInitScript(() => {
    Object.defineProperty(HTMLInputElement.prototype, 'switch', { value: true })
    window.flips = 0
    addEventListener('click', (e) => (flips += e.target.matches?.('.tick input') ? 1 : 0), true)
  })
  await open(page, 403)
  const flips = () => page.evaluate(() => window.flips)
  const start = await flips()
  await page.locator('[data-live] .mine').last().tap()
  expect(await flips()).toBe(start + 1)
  await page.evaluate(() => enter(1000))
  await page.locator('.match').first().tap()
  await expect(page.locator('.match.pick')).toHaveCount(1)
  expect(await flips()).toBe(start + 2)
  await page.getByRole('button', { name: 'Vibration' }).tap()
  const off = await flips()
  await page.getByRole('button', { name: 'Unselect' }).tap()
  expect(await flips()).toBe(off)
  await context.close()
})

test('the recordings load and every set has a sound of its own', async ({ page }) => {
  await page.goto('/')
  const levels = await page.evaluate(async () => {
    const { createEffects } = await import('./app/audio.js'),
      peaks = {}
    for (const kit of Object.keys(sets))
      for (const type of ['place', 'slide', 'pick', 'deal', 'roll']) {
        const context = new OfflineAudioContext(1, 44100, 44100)
        ;(await createEffects(context))(type, kit)
        const sound = (await context.startRendering()).getChannelData(0)
        peaks[kit + ' ' + type] = sound.reduce((top, v) => Math.max(top, Math.abs(v)), 0)
      }
    return peaks
  })
  for (const [name, peak] of Object.entries(levels)) {
    expect(peak, name).toBeGreaterThan(0.02)
    expect(peak, name).toBeLessThan(1)
  }
})

test('dice lie still with their number, a double shows two dice and every roll is counted', async ({
  page,
}) => {
  await open(page, 300)
  await page.evaluate(() => {
    clearTimeout(turn)
    delete g.plan
    data.dice = {}
    Object.assign(g, { turn: 0, phase: 'roll', dice: [], auto: 0 })
    paint()
    const draw = below
    const next = [3, 3]
    window.below = (n) => (next.length ? next.shift() : draw(n))
    act(-1)
  })
  const dice = page.locator('.middle .die')
  expect(
    await dice.evaluateAll(
      (all) => all.flatMap((el) => el.getAnimations({ subtree: true })).length,
    ),
  ).toBe(0)
  await expect(dice).toHaveCount(2)
  await expect(dice.first()).toBeVisible()
  await expect(page.locator('.middle small')).toHaveText(['×2', '×2'])
  await page.getByRole('button', { name: 'Check the dice' }).click()
  await expect(page.locator('.dicelog tr').nth(1)).toContainText('10')
  await expect(page.locator('.dicelog tr').nth(2)).toContainText('1 · 100%')
})

test('mancala drops one stone at a time and never clears the board for you', async ({ page }) => {
  await open(page, 500)
  const counts = () =>
    page.locator('.mancala small').evaluateAll((all) => all.map((el) => +el.textContent))
  await page.evaluate(() => {
    clearTimeout(turn)
    window.seenCounts = []
    new MutationObserver(() =>
      seenCounts.push(
        [...document.querySelectorAll('.mancala small')].map((el) => +el.textContent),
      ),
    ).observe(document.querySelector('.mancala'), {
      subtree: true,
      childList: true,
      characterData: true,
    })
  })
  await page.locator('.mancala [data-cell="2"] .land').click()
  await expect(page.locator('.sowing')).toHaveCount(1)
  await expect(page.locator('.sowing')).toHaveCount(0, { timeout: 4000 })
  // Your store filled last, after each pit on the way had its stone.
  const steps = await page.evaluate(() =>
    [...new Set(seenCounts.map((c) => c.slice(-6).join() + '|' + c[7]))].slice(-5),
  )
  expect(steps).toEqual([
    '4,4,0,4,4,4|0',
    '4,4,0,5,4,4|0',
    '4,4,0,5,5,4|0',
    '4,4,0,5,5,5|0',
    '4,4,0,5,5,5|1',
  ])
  // The rival is about to run out. Your stones stay where they are until you collect them.
  await page.evaluate(() => {
    g.s = { ...duels[500].read('3,2,0,0,0,1,20,0,0,0,0,0,0,22'), t: 0 }
    g.last = []
    paint()
  })
  await page.locator('.mancala [data-cell="5"] .land').click()
  await expect(page.locator('.aside h2')).toHaveText('Collect your stones')
  await expect(page.locator('.sowing')).toHaveCount(0, { timeout: 4000 })
  expect((await counts()).slice(-6)).toEqual([3, 2, 0, 0, 0, 0])
  await page.locator('.mancala [data-cell="0"] .land').click()
  await expect(page.locator('.sowing')).toHaveCount(0, { timeout: 4000 })
  expect((await counts())[7]).toBe(24)
  await page.getByRole('button', { name: 'Collect the rest' }).click()
  await expect(page.locator('.aside h2')).toHaveText('You win')
  await expect(page.locator('.aside p')).toHaveText('You have 26 and your rival has 22.')
})

test('mancala has a normal and an impossible rival', async ({ page }) => {
  await open(page, 500)
  const choice = (name) => page.locator('.either').getByRole('button', { name })
  await expect(choice('Normal')).toHaveAttribute('aria-pressed', 'true')
  await expect(page.locator('.aside h2')).toHaveText('Your turn')
  // The impossible rival starts. Its first move ends in its store, so it goes again.
  await choice('Impossible').click()
  await expect(choice('Impossible')).toHaveAttribute('aria-pressed', 'true')
  await expect(page.locator('.aside h2')).toHaveText('Your turn', { timeout: 15000 })
  expect(await page.evaluate(() => [g.hard, g.s.p[13].length > 0, undo.length])).toEqual([
    true,
    true,
    0,
  ])
  // You may take the first turn instead, and its answer comes from the worker.
  await page.getByRole('button', { name: 'Start yourself' }).click()
  await expect(page.locator('.aside h2')).toHaveText('Your turn')
  await page.evaluate(() => (window.think = () => null))
  await page.locator('.mancala [data-cell="0"] .land').click()
  await expect
    .poll(() => page.evaluate(() => !g.auto && !g.s.t && g.s.p[13].length), { timeout: 20000 })
    .toBeTruthy()
  // A new game keeps the rival. Changing it in the middle of a game asks first.
  await choice('Normal').click()
  await page.locator('#modal').getByRole('button', { name: 'New game' }).click()
  await expect(choice('Normal')).toHaveAttribute('aria-pressed', 'true')
  expect(await page.evaluate(() => [g.hard, g.s.t])).toEqual([false, 0])
})

test('night mode follows the phone until you choose, and stays readable', async ({ page }) => {
  const night = () => page.evaluate(() => document.documentElement.classList.contains('night')),
    button = page.getByRole('button', { name: 'Night mode' })
  await page.goto('/')
  expect(await night()).toBe(false)
  await page.emulateMedia({ colorScheme: 'dark' })
  await page.reload()
  expect(await night()).toBe(true)
  // Writing against whatever lies behind it, in both modes and in every kind of view.
  const faint = () =>
    page.evaluate(() => {
      const numbers = (c) => c.match(/[\d.]+/g).map(Number),
        light = (c) => {
          const [r, g, b] = c.map((v) =>
            v > 10.3 ? ((v / 255 + 0.055) / 1.055) ** 2.4 : v / 255 / 12.92,
          )
          return 0.2126 * r + 0.7152 * g + 0.0722 * b
        },
        list = []
      for (const el of document.querySelectorAll('header *, main *, dialog[open] *')) {
        const own = [...el.childNodes].some((n) => n.nodeType === 3 && n.data.trim())
        if (!own || !el.offsetParent || el.closest('.felt, .hero, .cover, :disabled, svg')) continue
        let behind = el
        while (behind && numbers(getComputedStyle(behind).backgroundColor)[3] === 0)
          behind = behind.parentElement
        const at = [el, behind || document.body].map((e, k) =>
          light(numbers(getComputedStyle(e)[k ? 'backgroundColor' : 'color']).slice(0, 3)),
        )
        const ratio = (Math.max(...at) + 0.05) / (Math.min(...at) + 0.05)
        if (ratio < 4.5) list.push(el.textContent.trim().slice(0, 30) + ' ' + ratio.toFixed(1))
      }
      return [...new Set(list)]
    })
  for (const dark of [true, false]) {
    if (!dark) await button.click()
    expect(await night()).toBe(dark)
    for (const view of ['library()', 'records()', 'labs()', 'learn(500)', 'enter(500)']) {
      await page.evaluate((code) => window.eval(code), view)
      await page.waitForTimeout(250)
      expect(await faint(), view + (dark ? ' at night' : ' by day')).toEqual([])
    }
    await page.evaluate(() => showRules())
    expect(await faint()).toEqual([])
    await page.evaluate(() => pop.close())
  }
  // Your choice wins over the phone's.
  await page.reload()
  expect(await night()).toBe(false)
  await expect(button).toHaveAttribute('aria-pressed', 'false')
})

test('your own dice decide every roll in the dice and backgammon games', async ({ page }) => {
  test.setTimeout(90000)
  await open(page, 200)
  const pad = page.locator('#pad'),
    face = (n) => pad.locator('.faces').getByRole('button', { name: new RegExp('^' + n) })
  await page.getByRole('button', { name: 'My own dice' }).click()
  await page.getByRole('button', { name: 'Roll', exact: true }).click()
  await face(5).click()
  expect(await page.evaluate(() => [g.die, g.pot, g.turn])).toEqual([5, 5, 0])
  // A wrong tap can be undone, and a pad that is closed rolls nothing.
  await page.getByRole('button', { name: 'Undo' }).click()
  expect(await page.evaluate(() => g.pot)).toBe(0)
  await page.getByRole('button', { name: 'Roll', exact: true }).click()
  await page.locator('#modal').getByRole('button', { name: 'Close' }).click()
  expect(await page.evaluate(() => [g.pot, g.die])).toEqual([0, 0])
  await page.getByRole('button', { name: 'Roll', exact: true }).click()
  await page.getByRole('button', { name: 'Roll for me' }).click()
  expect(await page.evaluate(() => g.die)).toBeGreaterThan(0)
  // Every game asks for the right dice and uses exactly those. Play on by following the hints.
  const wrong = await page.evaluate(async () => {
    const wrong = [],
      ids = [...sets.dice.ids, ...sets.backgammon.ids],
      loaded = (i) =>
        new Promise((done) => {
          enter(i)
          const look = () =>
            id === i && typeof g === 'object' && g ? done() : setTimeout(look, 20)
          look()
        })
    for (const i of ids) {
      await loaded(i)
      fresh()
      let asked = 0
      if (catalog[i].set === 'backgammon') {
        clearTimeout(turn)
        Object.assign(g, { turn: 0, phase: 'roll', dice: [], auto: 0, plan: undefined })
        paint()
        clearTimeout(turn)
        document.querySelector('.actions .primary').click()
        for (const v of [4, 2]) document.querySelectorAll('#pad .faces button')[v - 1].click()
        document.querySelector('#pad > .primary').click()
        if (pop.open || g.shown.join() !== '4,2') wrong.push(catalog[i].name + ' ' + g.shown)
        continue
      }
      for (let k = 0; k < 150 && asked < 5 && !g.end; k++) {
        clearTimeout(turn)
        if (g.auto) {
          engine()('step')
          paint()
          continue
        }
        const h = help().hint(),
          key = [h.from].flat()[0],
          el = spot(key),
          said = /^Roll (\d) /.exec(el.textContent)?.[1]
        ;(el.matches('[onclick]') ? el : el.querySelector('.land, [onclick]')).click()
        if (h.to && g.sel?.length) spot(h.to)?.querySelector('.land, [onclick]')?.click()
        if (!pop.open) continue
        asked++
        if (said && +said !== realDice.pad.n)
          wrong.push(`${catalog[i].name} says ${said} dice and asks for ${realDice.pad.n}`)
        const typed = arr(realDice.pad.n).map((n) => ((n * 5 + asked * 3) % 6) + 1)
        typed.forEach((v) => document.querySelectorAll('#pad .faces button')[v - 1].click())
        if (pop.open) document.querySelector('#pad > .primary').click()
        // Kept dice and sorted cups aside, all of them have to be on the table now.
        const table = JSON.stringify([g.die, g.dice, g.pair, g.hands, g.kept, g.found])
        if (pop.open || realDice.given.length || !typed.every((v) => table.includes(v) || g.found))
          wrong.push(`${catalog[i].name}: ${typed} became ${table}`)
      }
      if (asked < 2) wrong.push(`${catalog[i].name} asked only ${asked} times`)
    }
    return wrong
  })
  expect(wrong).toEqual([])
})

test('the picture on every card matches its corner', async ({ page }) => {
  await open(page, 0)
  const wrong = await page.evaluate(() => {
    const order = '2 3 4 5 6 7 8 9 10 J Q K A'.split(' ')
    return arr(52).filter((x) => {
      const box = document.createElement('div')
      box.innerHTML = card(x)
      const [rank, suit] = box.querySelector('span').innerHTML.split('<br>'),
        look = box.querySelector('i').style
      return (
        order[look.getPropertyValue('--r')] !== rank ||
        '♣♦♥♠'[look.getPropertyValue('--s')] !== suit ||
        box.firstChild.getAttribute('aria-label') !== rank + suit
      )
    })
  })
  expect(wrong).toEqual([])
  const art = await page
    .locator('.felt .card i')
    .first()
    .evaluate((el) => {
      const image = new Image()
      image.src = getComputedStyle(el).backgroundImage.slice(5, -2)
      return image.decode().then(() => image.naturalWidth / image.naturalHeight)
    })
  expect(art).toBeCloseTo((14 * 250) / (4 * 355), 1)
})

test('every table has the color of its cover', async ({ page }) => {
  for (const id of [3, 200, 500, 502]) {
    await open(page, id)
    const [cover, table] = await page.evaluate((id) => {
      const box = document.createElement('div')
      box.innerHTML = tile(id)
      document.body.append(box)
      const colors = (el) =>
        getComputedStyle(el)
          .backgroundImage.match(/rgb\([^)]+\)/g)
          .slice(-2)
          .join()
      const found = [colors(box.querySelector('.cover')), colors(document.querySelector('.felt'))]
      box.remove()
      return found
    }, id)
    expect(table, String(id)).toBe(cover)
  }
})

test('pig leaves your one on the table until you pass the die', async ({ page }) => {
  await open(page, 200)
  await page.evaluate(() => {
    clearTimeout(turn)
    Object.assign(g, { turn: 0, pot: 12, auto: 0, score: [30, 20] })
    paint()
    window.below = () => 0
    act(1)
  })
  const die = page.locator('.felt .die')
  await expect(die).toHaveAttribute('data-n', '1')
  await expect(die).not.toHaveClass(/theirs/)
  await expect(page.locator('h2')).toHaveText('You rolled a one')
  await page.waitForTimeout(1200)
  await expect(die).toHaveAttribute('data-n', '1')
  await page.getByRole('button', { name: 'Pass the die' }).click()
  expect(await page.evaluate(() => [g.turn, g.pot, ...g.score])).toEqual([1, 0, 30, 20])
})

test('every mahjong tile shows its drawing', async ({ page }) => {
  await open(page, 1101)
  const sizes = await page
    .locator('.felt .mj > i')
    .evaluateAll((all) => all.map((el) => Math.min(el.offsetWidth, el.offsetHeight)))
  expect(Math.min(...sizes)).toBeGreaterThan(10)
})
