import { test, expect } from '@playwright/test'
test.describe.configure({ mode: 'parallel' })
// Select a legal control. Read the deal to plan moves, then use screen coordinates for input.
function target({ i, n }) {
  const classic = [1, 4, 5].includes(i)
  if (typeof g === 'undefined') return { wait: true }
  if (g.end || g.phase === 'over') return { done: true }
  const choices = [...document.querySelectorAll('main button[onclick]:enabled')]
  const by = (fn) => choices.find((b) => b.getAttribute('onclick').startsWith(fn))
  const named = (t) => choices.find((b) => b.textContent.trim() === t)
  const move = (x, y = 0) => by('act(' + x + ',' + y + ')')
  let b
  if (classic) {
    b =
      by('collect(') ||
      named('Exchange') ||
      by('playCard(') ||
      named('Pass') ||
      named('Start tricks')
    if (!b) return { wait: true }
  } else {
    const a = g.a,
      s = g.sel
    b = by('act(')
    if (i === 0) b = named('Stand')
    if (i === 2) b = named('Knock') || named('Stock') || b
    if (i === 3) {
      const top = g.b.at(-1)
      const suit = top == null ? null : S(top)
      b = s.length
        ? move(20 + suit) || by('act(' + (20 + suit) + ')')
        : top != null && R(top) === g.f[suit] + 1
          ? move(9)
          : named('Draw') || named('Recycle')
    }
    if (i === 11) {
      const cell = Math.floor(n / 2) % 4
      if (n < 8) b = s.length ? move(10 + cell) : move(0, a[0].length - 1)
      else b = move(10 + cell) // Pick up, then tap again to put down.
    }
    if (i === 15) {
      let x = a.findIndex((c, j) =>
        [1, 3].some((d) => j >= d && (R(c) === R(a[j - d]) || S(c) === S(a[j - d]))),
      )
      const d = [1, 3].find((d) => x >= d && (R(a[x]) === R(a[x - d]) || S(a[x]) === S(a[x - d])))
      b = move(s.length ? x - d : x)
    }
    if (i === 12 || i === 16 || i === 13) {
      let open = i === 13 ? a.map((h) => h.at(-1)) : g.t.map((c, j) => (openP(j) ? c : null))
      if (i === 12) {
        open.push(g.b.at(-1))
        const j = open.findIndex(
          (c, k) =>
            c != null &&
            (s.length
              ? k !== s[0] && R(c) + R(open[s[0]]) === 13
              : R(c) === 13 || open.some((v, m) => v != null && m !== k && R(v) + R(c) === 13)),
        )
        b = j === open.length - 1 ? move(9) : j >= 0 ? move(j, 1) : named('Draw')
      } else {
        let j = open.findIndex(
          (c) => c != null && [1, i === 16 ? 12 : 1].includes(Math.abs(R(c) - R(g.b.at(-1)))),
        )
        b = j >= 0 ? move(j, i === 13 ? 0 : 1) : named('Draw')
      }
    }
    if (i === 14) {
      let j = a.findIndex(
        (h) =>
          h.length &&
          a.some((z) => z.length && S(z.at(-1)) === S(h.at(-1)) && H(z.at(-1)) > H(h.at(-1))),
      )
      const gap = a.findIndex((h) => !h.length)
      if (j >= 0) b = s.length ? named('Discard') : move(j)
      else if (gap >= 0 && a.some((h) => h.length > 1))
        b = s.length ? move(gap) : move(a.findIndex((h) => h.length > 1))
      else b = named('Deal four')
    }
    if (i === 19 && n) b = by('act(-1)')
    if (i === 22)
      b = move(
        g.t.findIndex((v, j) => v != null && (!s.length || (j !== s[0] && R(v) === R(g.t[s[0]])))),
      )
    if (i === 28) b = n === 0 ? named('Stock') : named('Knock') || b
  }
  if (!b) throw Error('No action ' + i + ' ' + choices.map((x) => x.textContent).join('|'))
  document.getAnimations().forEach((a) => a.finish())
  b.scrollIntoView({ block: 'center', inline: 'center', behavior: 'instant' })
  const r = b.getBoundingClientRect()
  for (const u of [0.5, 0.15, 0.85])
    for (const v of [0.5, 0.12, 0.88]) {
      const x = Math.floor(r.left + u * r.width),
        y = Math.floor(r.top + v * r.height)
      if (b.contains(document.elementFromPoint(x, y)))
        return { x, y, action: b.getAttribute('onclick'), state: JSON.stringify(g) }
    }
  throw Error('Unreachable ' + b.outerHTML.slice(0, 110) + ' ' + JSON.stringify(r))
}
for (const [width, height, touch] of [
  [390, 844, true],
  [820, 1180, true],
  [1440, 900, false],
]) {
  test.describe(width + 'px', () => {
    test.use({ viewport: { width, height }, hasTouch: touch, isMobile: touch })
    test('play every table', async ({ page }) => {
      test.setTimeout(480000)
      const errors = [],
        timings = []
      page.on('pageerror', (e) => errors.push(e.message))
      await page.addInitScript(() => {
        document.addEventListener(
          'click',
          () => {
            const start = performance.now()
            window.turnStart = start
          },
          true,
        )
        window.addEventListener('click', () => {
          document.documentElement.getBoundingClientRect()
          window.updateMs = performance.now() - window.turnStart
        })
        let seed = 819
        Math.random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
        const delay = window.setTimeout
        window.setTimeout = (f, t, ...args) => delay(f, t === 680 ? 10 : t, ...args)
      })
      for (let i = 0; i < 30; i++) {
        await page.goto('/')
        let tile = page.locator('.tile').nth(i)
        const name = await tile.locator('h3').textContent()
        await test.step(name, async () => {
          let play = tile.getByRole('button', { name: 'Play', exact: true })
          if (touch) await play.tap()
          else await play.click()
          await page.locator('.felt').first().waitFor({ timeout: 4000 })
          let n = 0,
            wait = 0,
            done = false
          let limit = { 3: 32, 11: 16 }[i] || 110
          while (n < limit) {
            const p = await page.evaluate(target, { i, n })
            if (p.done) {
              done = true
              break
            }
            if (p.wait) {
              if (++wait > 80)
                throw Error(
                  'Stalled ' +
                    name +
                    ' at ' +
                    (await page.locator('main').innerText()).slice(0, 160),
                )
              await page.waitForTimeout(20)
              continue
            }
            wait = 0
            if (touch) await page.touchscreen.tap(p.x, p.y)
            else await page.mouse.click(p.x, p.y)
            let result = await page.evaluate(() => [
              JSON.stringify(g),
              document.documentElement.scrollWidth,
              window.updateMs,
            ])
            if (result[0] === p.state) throw Error(name + ' unchanged at ' + n + ' ' + p.action)
            if (Number.isFinite(result[2])) timings.push(result[2])
            expect(result[1], name).toBeLessThanOrEqual(width + 1)
            expect(errors, name).toEqual([])
            n++
          }
          console.log(width, name, n, done ? 'scored' : 'moves')
          if (limit === 110) expect(done, name).toBe(true)
        })
      }
      timings.sort((x, y) => x - y)
      console.log(
        width,
        'turn ms median / p95',
        timings[Math.floor(timings.length * 0.5)],
        timings[Math.floor(timings.length * 0.95)],
      )
    })
  })
}
