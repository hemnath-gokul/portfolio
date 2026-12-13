import { test as base, expect } from '@playwright/test'

// Every test also fails on console warnings, uncaught errors and failed requests. A test that
// causes some on purpose lists them: test.use({ expected: /pattern/ }).
export const test = base.extend({
  expected: [/^$/, { option: true }],
  page: async ({ page, expected }, provide) => {
    const problems = []
    const note = (text) => expected.test(text) || problems.push(text)
    page.on('console', (message) => {
      if (['error', 'warning'].includes(message.type())) note(message.text())
    })
    page.on('pageerror', ({ message }) => note(message))
    page.on('requestfailed', (request) => note('Request failed: ' + request.url()))
    await provide(page)
    expect(problems).toEqual([])
  },
})
export { expect }

// The same site, built without the résumé PDF.
export const WITHOUT_RESUME_PDF = 'http://127.0.0.1:4175'

export const PHONE = {
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 2,
  isMobile: true,
  hasTouch: true,
}

// Opens the walk, and waits until the preloader splits and the walk follows the visitor.
export async function open(page, path = '/') {
  await page.goto(path)
  await expect(page.locator('#loader')).toHaveCount(0)
  await expect(page.locator('.walk')).toHaveAttribute('data-light')
}

export const scrollTop = (page) => page.evaluate(() => Math.round(scrollY))

// The text of this stop is on screen.
export async function atStop(page, id) {
  await expect(page.locator('[data-active]')).toHaveAttribute('data-scene', id)
  await expect(page.locator('[data-active] .panel')).toHaveCSS('opacity', '1')
}

// The 3D view is drawing.
export const running = (page) => expect(page.locator('#scene')).toHaveClass('ready')

// Lenis is handling the wheel.
export const smoothed = (page) => expect(page.locator('html')).toHaveClass(/\blenis\b/)

// Goes straight to the middle of a stop.
export async function visit(page, id) {
  await page.evaluate((id) => {
    const beat = document.querySelector(`[data-scene="${id}"]`)
    const hold = beat.offsetHeight - beat.querySelector('.panel').offsetHeight
    scrollTo({ top: beat.getBoundingClientRect().top + scrollY + hold / 2, behavior: 'instant' })
  }, id)
  await running(page)
  await atStop(page, id)
}
