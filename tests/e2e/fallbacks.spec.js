import { PROJECTS } from '../../src/utils/constants.js'
import { atStop, expect, open, running, scrollTop, test, visit } from './helpers.js'

const walk = (page) => page.locator('.site.walk')
const simple = (page) => page.locator('.site.flat')
// The menu holds the switch at every stop. It works while the menu is closed, too.
const switchView = (page, name) =>
  page.evaluate((name) => {
    ;[...document.querySelectorAll('.menu button')].find((button) => button.textContent === name).click()
  }, name)
// Takes the graphics context away shortly after the 3D view first asks for it.
const loseContext = (page, delay) =>
  page.addInitScript((delay) => {
    const { getContext } = HTMLCanvasElement.prototype
    HTMLCanvasElement.prototype.getContext = function (...request) {
      const context = getContext.apply(this, request)
      if (request[0] === 'webgl2') {
        HTMLCanvasElement.prototype.getContext = getContext
        setTimeout(() => context.getExtension('WEBGL_lose_context').loseContext(), delay)
      }
      return context
    }
  }, delay)

test('switching views keeps the place and remembers the choice', async ({ page }) => {
  await open(page)
  await visit(page, 'pedestrians')
  await switchView(page, 'Simple view')
  await expect(simple(page)).toBeVisible()
  await expect(page.locator('#pedestrians')).toBeInViewport({ ratio: 0.5 })

  await page.reload()
  await expect(simple(page)).toBeVisible()
  await switchView(page, '3D view')
  await running(page)
  await atStop(page, 'pedestrians')
})

test.describe('in a window where stops start between two pixels', () => {
  // The browser rounds scroll positions, so it rests just before the start of Expertise.
  test.use({ viewport: { width: 1000, height: 677 } })

  test('returning to the 3D view shows the skills that the camera faces', async ({ page }) => {
    await open(page)
    await visit(page, 'expertise')
    await page.getByRole('button', { name: 'Tools' }).click()
    await expect(page.getByRole('button', { name: 'Tools' })).toHaveAttribute('aria-pressed', 'true')
    await switchView(page, 'Simple view')
    await expect(simple(page)).toBeVisible()
    await switchView(page, '3D view')
    await running(page)
    await atStop(page, 'expertise')
    await expect(page.getByRole('button', { name: 'Languages' })).toHaveAttribute('aria-pressed', 'true')
  })
})

test.describe('reduced motion', () => {
  test.use({ contextOptions: { reducedMotion: 'reduce' } })

  test('starts in the simple view without downloading 3D', async ({ page }) => {
    const files = []
    page.on('request', (request) => files.push(request.url()))
    await page.goto('/')
    await expect(simple(page)).toBeVisible()
    await page.mouse.move(700, 450)
    await page.mouse.wheel(0, 1500)
    await expect.poll(() => scrollTop(page)).toBe(1500)
    expect(files.filter((url) => /three|scene|lenis/.test(url))).toEqual([])
    await expect(page.locator('html')).toHaveCSS('scroll-behavior', 'auto')
  })

  test('still offers the 3D view, with no transitions or smoothed wheel', async ({ page }) => {
    await page.goto('/')
    await page.locator('#home').getByRole('button', { name: '3D view' }).click()
    await visit(page, 'about')
    await expect(page.locator('#about .panel').first()).toHaveCSS('transition-duration', '0s')
    await expect(page.locator('html')).not.toHaveClass(/lenis/)
  })
})

test.describe('when 3D is impossible', () => {
  test.use({ expected: /3D view is unavailable|WebGL|CONTEXT_LOST|scene-|ERR_FAILED/ })

  // Every case ends in the complete simple view.
  async function settlesInSimpleView(page) {
    await expect(simple(page)).toBeVisible()
    await expect(page.locator('.exhibit')).toHaveCount(PROJECTS.length)
    await expect(page.getByRole('button', { name: '3D view' })).toHaveCount(0)
  }
  const start = (page) => page.evaluate(() => scrollTo({ top: 5, behavior: 'instant' }))

  test('no WebGL', async ({ page }) => {
    await page.addInitScript(() => {
      HTMLCanvasElement.prototype.getContext = () => null
    })
    await page.goto('/')
    await start(page)
    await settlesInSimpleView(page)
  })

  test('the 3D file does not load', async ({ page }) => {
    await page.route('**/scene-*.js', (route) => route.abort())
    await page.goto('/')
    await start(page)
    await settlesInSimpleView(page)
  })

  test('the graphics context recovers after a first loss, then falls back on a second loss', async ({ page }) => {
    await page.addInitScript(() => {
      const { getContext } = HTMLCanvasElement.prototype
      HTMLCanvasElement.prototype.getContext = function (...request) {
        const context = getContext.apply(this, request)
        if (request[0] === 'webgl2') {
          window.__webglExt = context?.getExtension('WEBGL_lose_context') ?? window.__webglExt
        }
        return context
      }
    })
    await open(page)
    await visit(page, 'expertise')

    // First loss recovers once the browser restores the context.
    await page.evaluate(() => {
      window.__webglExt.loseContext()
      setTimeout(() => window.__webglExt.restoreContext(), 150)
    })
    await expect(page.locator('#scene')).not.toHaveClass('ready')
    await running(page)
    await expect(walk(page)).toBeVisible()
    await atStop(page, 'expertise')

    // A second loss within the session falls back cleanly to the simple view.
    await page.evaluate(() => {
      window.__webglExt.loseContext()
      setTimeout(() => window.__webglExt.restoreContext(), 50)
    })
    await settlesInSimpleView(page)
  })

  test('the graphics context is lost during the walk', async ({ page }) => {
    await open(page)
    await visit(page, 'journey')
    await page.locator('#scene').evaluate((canvas) => {
      canvas.getContext('webgl2').getExtension('WEBGL_lose_context').loseContext()
    })
    await settlesInSimpleView(page)
    await expect(page.locator('#journey h2')).toBeInViewport()
  })

  for (const delay of [0, 80, 200, 350])
    test(`the graphics context is lost ${delay} ms into the start`, async ({ page }) => {
      await loseContext(page, delay)
      await page.goto('/')
      await start(page)
      await settlesInSimpleView(page)
    })
})

test('leaving the 3D view while it starts does no harm', async ({ page }) => {
  await open(page)
  for (const delay of [0, 40, 80, 120, 180, 250, 350]) {
    await page.evaluate(() => scrollTo({ top: 5, behavior: 'instant' }))
    await page.waitForTimeout(delay)
    await switchView(page, 'Simple view')
    await expect(simple(page)).toBeVisible()
    await switchView(page, '3D view')
    await expect(walk(page)).toBeVisible()
  }
  await visit(page, 'about')
})

test.describe('without smooth scrolling', () => {
  test.use({ expected: /Smooth scrolling is unavailable|lenis-|ERR_FAILED/ })

  test('the wheel still works when its file does not load', async ({ page }) => {
    await page.route('**/lenis-*.js', (route) => route.abort())
    await open(page)
    await page.mouse.move(700, 450)
    await running(page)
    await page.mouse.wheel(0, 600)
    await expect.poll(() => scrollTop(page)).toBe(600)
  })
})

test('the page works while browser storage is blocked', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw new DOMException('Access is denied for this document.', 'SecurityError')
      },
    })
  })
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  await switchView(page, 'Simple view')
  await expect(simple(page)).toHaveAttribute('data-tone', 'day')
  await page.evaluate(() => document.querySelector('.menu [aria-label*="dark" i]').click())
  await expect(simple(page)).toHaveAttribute('data-tone', 'night')
})
