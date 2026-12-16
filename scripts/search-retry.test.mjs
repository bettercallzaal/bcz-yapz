// Run against a local production server with Playwright available on NODE_PATH.
// BASE_URL=http://127.0.0.1:3000 node --test scripts/search-retry.test.mjs
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { test } from 'node:test'

const { chromium, webkit } = createRequire(import.meta.url)('playwright')
const browserType = process.env.BROWSER === 'webkit' ? webkit : chromium
const base = process.env.BASE_URL ?? 'http://127.0.0.1:3000'

for (const activation of ['pointer', 'keyboard']) {
  test('Retry keeps the query and focus after ' + activation + ' activation', async (t) => {
    const browser = await browserType.launch({ executablePath: process.env.BROWSER_PATH })
    t.after(() => browser.close())
    const page = await browser.newPage()
    let requests = 0
    await page.route('**/search-index-v2.json', async (route) => {
      if (++requests === 1) return route.fulfill({ status: 503 })
      await route.continue()
    })
    await page.goto(base, { waitUntil: 'networkidle' })
    const input = page.locator('#search')
    await input.fill('pizza')
    const retry = page.getByRole('button', { name: 'Retry' })
    await retry.waitFor()
    if (activation === 'pointer') {
      // Emulate Safari's null relatedTarget if mousedown is allowed to blur the input.
      await page.evaluate(() => {
        document.addEventListener('mousedown', (event) => {
          if (!event.defaultPrevented) document.activeElement.blur()
        }, { once: true })
      })
      await retry.click()
    } else {
      await input.press('Tab')
      assert.ok(await retry.evaluate((button) => button === document.activeElement))
      await page.keyboard.press('Enter')
    }
    await page.locator('a[href*="#t-"]').first().waitFor()
    assert.equal(requests, 2)
    assert.equal(await input.inputValue(), 'pizza')
    assert.ok(await input.evaluate((field) => field === document.activeElement))
  })
}
