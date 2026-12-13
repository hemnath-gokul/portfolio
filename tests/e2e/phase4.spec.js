import AxeBuilder from '@axe-core/playwright'
import { WITHOUT_RESUME_PDF, expect, open, test, visit } from './helpers.js'

const rules = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice']

async function scan(page, { contrast = true } = {}) {
  const axe = new AxeBuilder({ page }).withTags(rules)
  if (!contrast) axe.disableRules(['color-contrast'])
  const { violations } = await axe.analyze()
  expect(violations.map(({ id, nodes }) => `${id}: ${nodes.map(({ target }) => target).join(', ')}`)).toEqual([])
}

test.describe('mobile HUD separation, touch targets, and 360px dialog fit', () => {
  test.use({ baseURL: WITHOUT_RESUME_PDF })

  for (const [width, height] of [
    [360, 800],
    [390, 844],
    [430, 932],
    [768, 1024],
  ]) {
    test(`keeps readout clear of HUD pills at ${width} × ${height}`, async ({ browser }) => {
      const context = await browser.newContext({
        viewport: { width, height },
        isMobile: true,
        hasTouch: true,
      })
      const page = await context.newPage()
      await open(page)

      for (const stop of ['home', 'about', 'expertise', 'inventory', 'contact']) {
        await visit(page, stop)
        const boxes = await page.evaluate(() => {
          const brand = document.querySelector('.hud .brand').getBoundingClientRect()
          const readout = document.querySelector('.meter .readout').getBoundingClientRect()
          const actions = document.querySelector('.hud .hud-actions').getBoundingClientRect()
          const soundVisible = getComputedStyle(document.querySelector('.hud .hud-sound')).display !== 'none'
          return {
            brandRight: brand.right,
            readoutLeft: readout.left,
            readoutRight: readout.right,
            actionsLeft: actions.left,
            soundVisible,
          }
        })
        expect(boxes.soundVisible, `${width}x${height} ${stop} sound`).toBe(false)
        expect(boxes.readoutLeft, `${width}x${height} ${stop} left clearance`).toBeGreaterThan(boxes.brandRight)
        expect(boxes.readoutRight, `${width}x${height} ${stop} right clearance`).toBeLessThan(boxes.actionsLeft)
      }

      // Expanded SkillMatrix, Menu, and ResumeSheet stay inside the 360-768px viewport cleanly.
      await visit(page, 'expertise')
      await page.locator('#expertise .skill-groups > :not([data-off]) .skill-chip').first().click()
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
      expect(overflow).toBe(0)

      await page.getByRole('button', { name: 'Menu', exact: true }).click()
      await page.waitForTimeout(450)
      const menuTargets = await page.locator('.menu-exhibits a, .menu-side .rows a').evaluateAll((els) =>
        els.map((el) => ({ text: el.textContent.trim(), height: el.getBoundingClientRect().height })),
      )
      for (const item of menuTargets) expect(item.height, item.text).toBeGreaterThanOrEqual(43.5)
      await scan(page)
      await page.keyboard.press('Escape')

      // Zero desktop cursor element on touch devices.
      await expect(page.locator('.cursor-tag')).toHaveCount(0)

      await visit(page, 'contact')
      const contactTargets = await page.locator('#contact .rows a, #contact .actions button').evaluateAll((els) =>
        els.map((el) => ({ text: el.textContent.trim(), height: el.getBoundingClientRect().height })),
      )
      for (const item of contactTargets) expect(item.height, item.text).toBeGreaterThanOrEqual(43.5)

      await page.locator('#contact').getByRole('button', { name: 'Résumé' }).click()
      const resumeHead = await page.locator('dialog.resume-sheet .dialog-head').evaluate((head) => {
        const title = head.querySelector('span').getBoundingClientRect()
        const printBtn = head.querySelector('.button').getBoundingClientRect()
        const closeBtn = head.querySelector('.icon-button').getBoundingClientRect()
        return {
          titleRight: title.right,
          printLeft: printBtn.left,
          printRight: printBtn.right,
          closeLeft: closeBtn.left,
          closeHeight: closeBtn.height,
          dialogOverflow: head.closest('dialog').scrollWidth - head.closest('dialog').clientWidth,
        }
      })
      expect(resumeHead.dialogOverflow).toBe(0)
      expect(resumeHead.titleRight).toBeLessThan(resumeHead.printLeft)
      expect(resumeHead.printRight).toBeLessThan(resumeHead.closeLeft)
      expect(resumeHead.closeHeight).toBeGreaterThanOrEqual(43.5)
      await scan(page)
      await page.keyboard.press('Escape')

      await context.close()
    })
  }
})

test('desktop touch-target sizing and multi-viewport axe audits pass', async ({ page }) => {
  for (const [width, height] of [
    [360, 800],
    [1920, 1080],
  ]) {
    await page.setViewportSize({ width, height })
    await page.goto('/?view=flat')
    await scan(page)
  }

  await page.setViewportSize({ width: 1440, height: 900 })
  await open(page)
  const scaleHeights = await page.locator('.scale a').evaluateAll((els) =>
    els.map((el) => el.getBoundingClientRect().height),
  )
  for (const h of scaleHeights) expect(h).toBeGreaterThanOrEqual(43.5)
})

test('keyboard workflow from Expertise skill matrix to Case Study restores opener focus', async ({ page }) => {
  await open(page)
  await visit(page, 'expertise')

  const frontendTab = page.locator('#expertise .pick').getByRole('button', { name: 'Frontend' })
  await frontendTab.focus()
  await page.keyboard.press('Enter')

  const reactChip = page.locator('#expertise').getByRole('button', { name: 'React', exact: true })
  await reactChip.focus()
  await page.keyboard.press('Enter')
  await expect(page.locator('#expertise .matrix-results')).toContainText('3 projects use React')

  const opener = page.locator('#expertise .matrix-results').getByRole('button', { name: 'Case study: StockLedger' })
  await opener.focus()
  await page.keyboard.press('Enter')

  const dialog = page.getByRole('dialog', { name: 'StockLedger case study' })
  await expect(dialog).toBeVisible()
  await expect(dialog.getByRole('button', { name: 'Close case study' })).toBeFocused()

  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()
  await expect(opener).toBeFocused()
})

test.describe('responsive short-screen and lazy chunk error recovery', () => {
  test('short landscape screen falls back to complete simple view without 3D', async ({ page }) => {
    const files = []
    page.on('request', (req) => files.push(req.url()))
    await page.setViewportSize({ width: 844, height: 390 })
    await page.goto('/')
    await expect(page.locator('.site.flat')).toBeVisible()
    expect(files.filter((u) => /three|scene|lenis/.test(u))).toEqual([])
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
    expect(overflow).toBe(0)
  })

  test.describe('blocked case-study module stays recoverable', () => {
    test.use({ expected: /Request failed: .*inventory-|Failed to fetch dynamically imported module|ERR_FAILED/ })

    test('blocked case-study chunk renders alert and recovers on close', async ({ page }) => {
      await page.route('**/inventory-*.js', (route) => route.abort())
      await open(page)
      await visit(page, 'inventory')

      const opener = page.locator('#inventory').getByRole('button', { name: 'Case study: StockLedger' })
      await opener.click()
      const dialog = page.getByRole('dialog', { name: 'Technical case study' })
      await expect(dialog).toBeVisible()
      await expect(dialog.getByRole('alert')).toHaveText('This case study could not be loaded.')

      await page.keyboard.press('Escape')
      await expect(dialog).toBeHidden()
      await expect(opener).toBeFocused()
    })
  })

  test.describe('blocked optional cursor module isolates failure via ErrorBoundary', () => {
    test.use({ expected: /Portfolio boundary caught an error|Request failed: .*Cursor-|Failed to fetch dynamically imported module|ERR_FAILED/ })

    test('blocked Cursor lazy chunk does not crash the app', async ({ page }) => {
      await page.route('**/Cursor-*.js', (route) => route.abort())
      await open(page)
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
      await visit(page, 'inventory')
      await expect(page.locator('#inventory h3')).toHaveText('StockLedger')
    })
  })
})
