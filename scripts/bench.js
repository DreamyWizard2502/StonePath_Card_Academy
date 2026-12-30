// Run against any local copy, including an exported Git revision.
import { chromium } from '@playwright/test'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH })
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 850 } })
  await page.goto(pathToFileURL(resolve(process.argv[2] || 'dist', 'index.html')).href)
  await page.waitForSelector('.tile')
  const result = await page.evaluate(() => {
    const elements = document.querySelectorAll('*').length
    const input = document.querySelector('input')
    const search = typeof filterLibrary === 'function' ? filterLibrary : list
    const timings = []
    for (let i = 0; i < 25; i++) {
      const start = performance.now()
      for (const value of ['s', 'sp', 'spa', 'spad', 'spa', 'sp', 's', '']) {
        input.value = value
        query = input.value
        search()
        if (value === 'spad' && document.querySelectorAll('.tile:not([hidden])').length !== 1)
          throw new Error('filter failed')
      }
      timings.push(performance.now() - start)
    }
    return {
      elements,
      filterMedianMs: timings.sort((a, b) => a - b)[12],
      visible: document.querySelectorAll('.tile:not([hidden])').length,
    }
  })
  console.log(result)
} finally {
  await browser.close()
}
