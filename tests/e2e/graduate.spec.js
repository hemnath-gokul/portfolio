import { expect, open, test, visit } from './helpers.js'

// The walk notes its draw calls on the canvas after each frame, so counting those counts frames.
async function countFrames(page) {
  await page.evaluate(() => {
    window.frames3d = 0
    Object.defineProperty(document.querySelector('#scene'), '_drawCalls', {
      configurable: true,
      get: () => 1,
      set() {
        window.frames3d += 1
      },
    })
  })
}
const frames = (page) => page.evaluate(() => window.frames3d)

// The model may arrive late and ask for a frame of its own.
async function arrive(page) {
  const model = page.waitForResponse(/hemnath-[\w-]+\.glb$/)
  // Visitors who prefer reduced motion get the simple view unless they ask for this one.
  await open(page, '/?view=3d')
  await visit(page, 'loan')
  await model
  await page.waitForTimeout(1500)
  await countFrames(page)
  await visit(page, 'journey')
}

test('the cap spins on its own and comes to rest within five seconds', async ({ page }) => {
  await arrive(page)
  const first = await frames(page)
  await page.waitForTimeout(500)
  expect(await frames(page)).toBeGreaterThan(first)
  await page.waitForTimeout(4500)
  const rested = await frames(page)
  await page.waitForTimeout(700)
  expect(await frames(page)).toBe(rested)
})

test.describe('with reduced motion', () => {
  test.use({ contextOptions: { reducedMotion: 'reduce' } })

  test('the cap moves only with the scroll', async ({ page }) => {
    await arrive(page)
    await page.waitForTimeout(500)
    const first = await frames(page)
    await page.waitForTimeout(700)
    expect(await frames(page)).toBe(first)
  })
})
