import { LENGTH } from '../../src/warehouse/config.js'
import { CHAPTERS } from '../../src/warehouse/plan.js'
import { PHONE, atStop, expect, open, running, scrollTop, smoothed, test, visit } from './helpers.js'

const chapters = CHAPTERS.map(({ id }) => id)
const total = Math.round(LENGTH)

test('the page, the links, the meter and the menu share one order', async ({ page }) => {
  await open(page)
  const targets = (links) => page.locator(links).evaluateAll((all) => all.map((a) => a.hash.slice(1)))
  expect(await page.locator('main > section').evaluateAll((all) => all.map(({ id }) => id))).toEqual(chapters)
  for (const links of ['.chapters a', '.scale a', '.menu-chapters > li > a'])
    expect(await targets(links)).toEqual(chapters)
})

test('keys walk the whole distance and back', async ({ page }) => {
  await open(page)
  // Any key starts the 3D view.
  await page.keyboard.press('Shift')
  await running(page)
  const readout = page.locator('.readout')
  for (const key of ['Space', 'PageDown', 'ArrowDown']) {
    const before = await scrollTop(page)
    await page.keyboard.press(key)
    await expect.poll(() => scrollTop(page)).toBeGreaterThan(before)
    // On any page, Chrome can drop a key pressed just as the scroll of the last one ends.
    await page.waitForTimeout(500)
  }
  await page.keyboard.press('End')
  await atStop(page, 'contact')
  await expect(readout).toHaveText(`Terrace — ${total} / ${total} M`)
  await page.keyboard.press('Home')
  await atStop(page, 'home')
  await expect(readout).toHaveText(`Plaza — 000 / ${total} M`)
})

test('every mark on the meter works by keyboard', async ({ page }) => {
  await open(page)
  for (const id of [...chapters.slice(1), 'home']) {
    await page.locator(`.scale a[href="#${id}"]`).press('Enter')
    await atStop(page, id)
  }
})

test('the scrollbar moves the walk', async ({ page }) => {
  await open(page)
  await page.mouse.move(1433, 20)
  await page.mouse.down()
  await page.mouse.move(1433, 895, { steps: 12 })
  await page.mouse.up()
  await atStop(page, 'contact')
})

test.describe('mouse wheel', () => {
  test('the page moves exactly as far as the wheel', async ({ page }) => {
    await open(page)
    await page.mouse.move(700, 450)
    await smoothed(page)
    for (let n = 0; n < 8; n++) await page.mouse.wheel(0, 200)
    await expect.poll(() => scrollTop(page)).toBe(1600)
    await running(page)
  })

  test('keys, links and Back take over from a wheel that is still turning', async ({ page }) => {
    await open(page)
    await page.mouse.move(700, 450)
    await smoothed(page)
    await running(page)
    await page.mouse.wheel(0, 900)
    await page.keyboard.press('End')
    await atStop(page, 'contact')
    await expect(page).toHaveURL(/#contact$/)
    await page.mouse.wheel(0, -900)
    await page.locator('.brand').click()
    await atStop(page, 'home')
    await page.mouse.wheel(0, 900)
    await page.goBack()
    await atStop(page, 'contact')
  })

  test('text that does not fit scrolls before the page', async ({ page }) => {
    await page.setViewportSize({ width: 1000, height: 430 })
    await open(page)
    await visit(page, 'journey')
    const before = await scrollTop(page)
    const text = page.locator('[data-scene="journey"] .panel-body')
    await text.hover()
    await smoothed(page)
    await page.mouse.wheel(0, 60)
    await expect.poll(() => text.evaluate((node) => node.scrollTop)).toBeGreaterThan(30)
    expect(await scrollTop(page)).toBe(before)
  })
})

test.describe('on a phone', () => {
  test.use(PHONE)

  test('the first touch starts the 3D view, and scrolling stays native', async ({ page }) => {
    const files = []
    page.on('request', (request) => files.push(request.url()))
    await page.goto('/', { waitUntil: 'networkidle' })
    expect(files.filter((url) => /three|scene|lenis/.test(url))).toEqual([])

    const browser = await page.context().newCDPSession(page)
    const touch = (type, ...touchPoints) => browser.send('Input.dispatchTouchEvent', { type, touchPoints })
    await touch('touchStart', { x: 195, y: 760 })
    for (let y = 740; y > 160; y -= 20) await touch('touchMove', { x: 195, y })
    await touch('touchEnd')
    await running(page)
    expect(await scrollTop(page)).toBeGreaterThan(500)
    expect(files.filter((url) => url.includes('lenis'))).toEqual([])
  })
})

test.describe('address', () => {
  test('shared links and links to earlier versions open the right stop', async ({ page }) => {
    for (const [link, stop] of [
      ['loan', 'loan'],
      ['skills', 'expertise'],
      ['coding', 'journey'],
      ['education', 'journey'],
      ['certifications', 'journey'],
    ]) {
      await page.goto('about:blank')
      await page.goto('/#' + link)
      await running(page)
      await atStop(page, stop)
    }
  })

  test('Back and Forward retrace the links', async ({ page }) => {
    await open(page)
    await page.locator('.chapters a[href="#projects"]').click()
    await atStop(page, 'projects')
    await page.goBack()
    await atStop(page, 'home')
    await page.goForward()
    await atStop(page, 'projects')
  })

  test('it follows the walk, and a reload returns to the same stop', async ({ page }) => {
    await open(page)
    await visit(page, 'inventory')
    await expect(page).toHaveURL(/#inventory$/)
    await page.reload()
    await atStop(page, 'inventory')
  })

  test('it names only the destination of a link, not the stops on the way', async ({ page }) => {
    await open(page)
    await visit(page, 'sleep')
    await expect(page).toHaveURL(/#sleep$/)
    await page.evaluate(() => {
      window.seen = []
      const look = () => {
        if (window.seen.at(-1) !== location.hash) window.seen.push(location.hash)
        requestAnimationFrame(look)
      }
      document.querySelector('.menu a[href="#contact"]').click()
      look()
    })
    await atStop(page, 'contact')
    await page.waitForTimeout(500)
    expect(await page.evaluate(() => window.seen)).toEqual(['#contact'])
  })
})
