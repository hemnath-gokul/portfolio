import { expect, open, running, test, visit } from './helpers.js'

const MODEL = /hemnath-[\w-]+\.glb$/

test('the statue loads only after the 3D view starts', async ({ page }) => {
  const asked = []
  page.on('request', (request) => MODEL.test(request.url()) && asked.push(request.url()))
  await open(page)
  expect(asked).toEqual([])
  const arrived = page.waitForResponse(MODEL)
  await visit(page, 'about')
  expect((await arrived).status()).toBe(200)
})

test.describe('when the statue cannot load', () => {
  test.use({ expected: /Failed to load resource|Request failed/ })

  test('the photo takes its place and the walk goes on', async ({ page }) => {
    await page.route(MODEL, (route) => route.abort())
    await open(page)
    const photo = page.waitForResponse(/hemnath-800-[\w-]+\.webp$/)
    await visit(page, 'about')
    expect((await photo).status()).toBe(200)
    await visit(page, 'approach')
    await running(page)
  })
})

test('leaving the walk while the statue is on its way causes no errors', async ({ page }) => {
  let release
  await page.route(MODEL, async (route) => {
    await new Promise((done) => (release = done))
    await route.continue()
  })
  await open(page)
  await visit(page, 'about')
  await expect.poll(() => Boolean(release)).toBe(true)
  await page.getByRole('button', { name: 'Menu' }).click()
  await page.getByRole('dialog', { name: 'Menu' }).getByRole('button', { name: 'Simple view' }).click()
  await expect(page.locator('.flat')).toBeVisible()
  const arrived = page.waitForResponse(MODEL)
  release()
  await arrived
  await page.waitForTimeout(500)
})

test('leaving the walk while the statue is being prepared causes no errors', async ({ page }) => {
  // Slow graphics drivers take a while to build a shader. Report every shader as unfinished for
  // a moment after the model arrives, so that leaving always falls inside that time.
  await page.addInitScript(() => {
    const { getProgramParameter } = WebGL2RenderingContext.prototype
    const COMPLETION_STATUS = 0x91b1
    WebGL2RenderingContext.prototype.getProgramParameter = function (program, name) {
      const answer = getProgramParameter.call(this, program, name)
      if (name !== COMPLETION_STATUS || !window.slowShaders) return answer
      window.waitedForShader = true
      return false
    }
  })
  let release
  await page.route(MODEL, async (route) => {
    await new Promise((done) => (release = done))
    await route.continue()
  })
  await open(page)
  await visit(page, 'about')
  await expect.poll(() => Boolean(release)).toBe(true)
  await page.evaluate(() => (window.slowShaders = true))
  release()
  await page.waitForFunction(() => window.waitedForShader)
  await page.getByRole('button', { name: 'Menu' }).click()
  await page.getByRole('dialog', { name: 'Menu' }).getByRole('button', { name: 'Simple view' }).click()
  await expect(page.locator('.flat')).toBeVisible()
  await page.waitForTimeout(300)
  await page.evaluate(() => (window.slowShaders = false))
  await page.waitForTimeout(500)
})
