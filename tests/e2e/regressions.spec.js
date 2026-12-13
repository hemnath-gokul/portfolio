import { WITHOUT_RESUME_PDF, expect, open, running, test, visit } from './helpers.js'

test.describe('when the page code cannot load', () => {
  test.use({ expected: /Failed to load resource|Request failed/ })

  for (const path of ['/', '/?view=flat'])
    test(`${path} still shows the profile, projects and contact details`, async ({ page }) => {
      await page.route(/assets\/index-.*\.js/, (route) => route.abort())
      await page.goto(path)
      await expect(page.locator('#loader')).toHaveCount(0)
      const text = page.locator('#root main')
      await expect(text).toContainText('The interactive version did not load')
      await expect(text).toContainText('StockLedger')
      await expect(text.locator('a[href^="mailto:"]').first()).toBeVisible()
    })
})

test('code that arrives late replaces the plain text', async ({ page }) => {
  await page.route(/assets\/index-.*\.js/, async (route) => {
    await new Promise((done) => setTimeout(done, 7500))
    await route.continue()
  })
  await page.goto('/', { waitUntil: 'commit' })
  await expect(page.locator('#root main')).toContainText('The interactive version did not load', { timeout: 9000 })
  await expect(page.locator('.walk #home')).toBeVisible({ timeout: 9000 })
  await expect(page.getByText('The interactive version did not load')).toHaveCount(0)
})

test('the loading screen opens fully before it is removed', async ({ page }) => {
  await page.addInitScript(() => {
    let finished = false
    const note = ({ target, propertyName }) => {
      if (propertyName === 'transform' && target.closest?.('#loader')) finished = true
    }
    addEventListener('transitionend', note, true)
    new MutationObserver((changes) => {
      for (const { removedNodes } of changes)
        for (const node of removedNodes) if (node.id === 'loader') window.openedFully = finished
    }).observe(document, { childList: true, subtree: true })
  })
  await open(page)
  expect(await page.evaluate(() => window.openedFully)).toBe(true)
})

test('slow, stepped scrolling does not lower the picture quality', async ({ page }) => {
  await open(page)
  await visit(page, 'about')
  const quality = () => page.evaluate(() => document.querySelector('#scene')._quality)
  const before = await quality()
  for (let n = 0; n < 60; n++) {
    await page.evaluate(() => scrollBy({ top: 12, behavior: 'instant' }))
    await page.waitForTimeout(60)
  }
  expect(await quality()).toEqual(before)
})

test.describe('printing', () => {
  for (const path of ['/', '/?view=flat'])
    test(`${path} prints its text without the controls`, async ({ page }) => {
      await page.goto(path)
      await expect(page.locator('#loader')).toHaveCount(0)
      await page.emulateMedia({ media: 'print' })
      for (const id of ['home', 'about', 'expertise', 'projects', 'journey', 'contact']) {
        const heading = page.locator(`#${id} :is(h1, h2)`).first()
        await expect(heading).toBeVisible()
        await expect(heading.locator('xpath=ancestor::*[contains(@class, "panel")][last()]')).toHaveCSS('opacity', '1')
      }
      await expect(page.locator('.hud')).toBeHidden()
      // Every skill has its own place on the sheet.
      const places = await page
        .locator('#expertise .skill-chip')
        .evaluateAll((chips) => chips.map((chip) => JSON.stringify(chip.getBoundingClientRect())))
      expect(new Set(places).size).toBe(places.length)
    })

  test('the résumé prints alone on one sheet of A4', async ({ page }) => {
    await page.goto(WITHOUT_RESUME_PDF + '/?view=flat')
    await page.locator('#home').getByRole('button', { name: 'Résumé' }).click()
    await expect(page.getByRole('dialog', { name: /résumé/i })).toBeVisible()
    const pdf = await page.pdf({ format: 'A4' })
    expect(pdf.toString('latin1').match(/\/Type\s*\/Page\b/g)).toHaveLength(1)
    await page.emulateMedia({ media: 'print' })
    await expect(page.locator('main')).toBeHidden()
  })
})

test('sound stops using the audio engine when off, and returns on the next visit if left on', async ({ page }) => {
  await page.addInitScript(() => {
    const Original = window.AudioContext
    window.AudioContext = class extends Original {
      constructor(...options) {
        super(...options)
        window.audio = this
      }
    }
  })
  const state = () => page.evaluate(() => window.audio?.state)
  await open(page)
  await page.getByRole('button', { name: 'Play ambient sound' }).click()
  await expect.poll(state).toBe('running')
  await page.getByRole('button', { name: 'Mute ambient sound' }).click()
  await expect.poll(state).toBe('suspended')

  await page.getByRole('button', { name: 'Play ambient sound' }).click()
  await expect.poll(state).toBe('running')
  await page.reload()
  await expect(page.locator('#loader')).toHaveCount(0)
  expect(await state()).toBeUndefined()
  await page.keyboard.press('ArrowDown')
  await running(page)
  await expect(page.getByRole('button', { name: 'Mute ambient sound' })).toBeVisible()
  await expect.poll(state).toBe('running')
})
