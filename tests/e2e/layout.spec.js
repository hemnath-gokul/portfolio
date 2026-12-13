import { atStop, expect, open, test } from './helpers.js'

const sizes = [
  [360, 800],
  [390, 844],
  [430, 932],
  [768, 1024],
  [1024, 768],
  [1440, 900],
  [1920, 1080],
]

for (const [width, height] of sizes)
  test(`all text fits at ${width} × ${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height })
    const overflow = () =>
      page.evaluate(async () => {
        await document.fonts.ready
        return document.documentElement.scrollWidth - document.documentElement.clientWidth
      })

    await page.goto('/?view=flat')
    expect(await overflow()).toBe(0)

    await open(page, '/?view=3d')
    expect(await overflow()).toBe(0)
    const beats = page.locator('[data-scene]')
    for (const beat of await beats.all()) {
      await beat.evaluate((node) => {
        const spare = node.offsetHeight - node.querySelector('.panel').offsetHeight
        scrollTo({ top: node.getBoundingClientRect().top + scrollY + spare / 2, behavior: 'instant' })
      })
      const stop = await beat.getAttribute('data-scene')
      await atStop(page, stop)
      const text = await beat.locator('.panel-body').evaluate((body) => {
        const { left, right, top, bottom } = body.getBoundingClientRect()
        return {
          hidden: body.scrollHeight - body.clientHeight,
          inside: left >= 0 && right <= innerWidth && bottom <= innerHeight,
          belowControls: top >= document.querySelector('.hud').getBoundingClientRect().bottom,
        }
      })
      expect(text, stop).toEqual({ hidden: 0, inside: true, belowControls: true })
    }
  })
