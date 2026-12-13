import { PHONE, expect, open, running, test, visit } from './helpers.js'

test.describe('preloader', () => {
  test.describe('skip to simple view', () => {
    test.use({ expected: /Request failed: .*\.(js|webp)/ })

    test('allows switching straight to the simple view from first paint', async ({ page }) => {
      await page.route('**/*.webp', (route) => setTimeout(() => route.continue(), 2000))
      await page.goto('/', { waitUntil: 'domcontentloaded' })
      const skip = page.locator('#loader .loader-skip')
      await expect(skip).toBeVisible()
      await skip.click()
      await expect(page.locator('.site.flat')).toBeVisible()
      await expect(page.locator('#loader')).toHaveCount(0)
    })
  })

  test.describe('timeout fallback', () => {
    test.use({ expected: /Request failed: .*pavilion/ })

    test('opens after the 6-second timeout if initial assets stall', async ({ page }) => {
      await page.route('**/pavilion*.webp', () => {})
      await page.clock.install()
      await page.goto('/', { waitUntil: 'domcontentloaded' })
      await expect(page.locator('#loader')).toBeVisible()
      await page.clock.runFor(6100)
      await expect(page.locator('#loader')).toHaveCount(0)
    })
  })
})

test.describe('about portrait', () => {
  test('renders in both the 3D walk and the simple view', async ({ page }) => {
    await open(page)
    await visit(page, 'about')
    const insetImg = page.locator('#about .portrait-inset img')
    await expect(insetImg).toBeVisible()
    await expect.poll(() => insetImg.evaluate((img) => img.naturalWidth)).toBeGreaterThan(0)

    await page.goto('/?view=flat')
    const fullImg = page.locator('#about .portrait-full img')
    await expect(fullImg).toBeVisible()
    await expect.poll(() => fullImg.evaluate((img) => img.naturalWidth)).toBeGreaterThan(0)
  })

  test.describe('monogram fallback', () => {
    test.use({ expected: /Request failed: .*hemnath|ERR_FAILED/ })

    test('falls back to monogram when portrait image fails to load', async ({ page }) => {
      await page.route('**/hemnath-*.webp', (route) => route.abort())
      await page.goto('/?view=flat')
      await expect(page.locator('#about .portrait-monogram')).toHaveText('HG')
    })
  })
})

test.describe('draw-call budget and chapter light transitions', () => {
  test('desktop stays within <= 150 draw calls across every stop and transitions lighting in both directions', async ({
    page,
  }) => {
    await open(page)
    const stops = ['home', 'about', 'approach', 'expertise', 'inventory', 'sleep', 'pedestrians', 'loan', 'journey', 'contact']
    const expectedLights = ['night', 'day', 'day', 'day', 'night', 'night', 'night', 'night', 'day', 'night']

    for (let i = 0; i < stops.length; i++) {
      await visit(page, stops[i])
      await expect(page.locator('.walk')).toHaveAttribute('data-light', expectedLights[i])
      const count = await page.locator('#scene').evaluate((c) => c._drawCalls ?? 0)
      expect(count, stops[i]).toBeGreaterThan(0)
      expect(count, stops[i]).toBeLessThanOrEqual(150)
    }

    // Reverse walk restores daylight and plaza dusk properly.
    await visit(page, 'about')
    await expect(page.locator('.walk')).toHaveAttribute('data-light', 'day')
    await visit(page, 'home')
    await expect(page.locator('.walk')).toHaveAttribute('data-light', 'night')
  })

  test.describe('phone', () => {
    test.use(PHONE)

    test('phone stays within <= 90 draw calls across stops', async ({ page }) => {
      await open(page)
      await page.evaluate(() => scrollTo({ top: 10, behavior: 'instant' }))
      await running(page)

      for (const stop of ['home', 'about', 'expertise', 'inventory', 'pedestrians', 'journey', 'contact']) {
        await visit(page, stop)
        const count = await page.locator('#scene').evaluate((c) => c._drawCalls ?? 0)
        expect(count, stop).toBeGreaterThan(0)
        expect(count, stop).toBeLessThanOrEqual(90)
      }
    })
  })
})
