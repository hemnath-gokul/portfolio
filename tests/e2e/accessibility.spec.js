import AxeBuilder from '@axe-core/playwright'
import { PHONE, atStop, expect, open, test, visit } from './helpers.js'

const rules = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice']

async function scan(page, { contrast = true } = {}) {
  const axe = new AxeBuilder({ page }).withTags(rules)
  // Text in the walk stands on a pseudo-element, which axe can't see through.
  // tests/unit/contrast.test.js covers those colors.
  if (!contrast) axe.disableRules(['color-contrast'])
  const { violations } = await axe.analyze()
  expect(violations.map(({ id, nodes }) => `${id}: ${nodes.map(({ target }) => target).join(', ')}`)).toEqual([])
}

for (const [device, options] of Object.entries({ desktop: {}, phone: PHONE }))
  test.describe(device, () => {
    test.use(options)

    test('the walk and its dialogs', async ({ page }) => {
      await open(page)
      for (const stop of ['home', 'expertise', 'inventory', 'journey', 'contact']) {
        await visit(page, stop)
        await scan(page, { contrast: false })
      }
      await page.getByRole('button', { name: 'Menu', exact: true }).click()
      await page.waitForTimeout(800)
      await scan(page)
      await page.keyboard.press('Escape')
      await visit(page, 'inventory')
      await page.getByRole('button', { name: 'Preview StockLedger' }).click()
      await scan(page)
    })

    for (const colorScheme of ['light', 'dark'])
      test(`the simple view, ${colorScheme}`, async ({ page }) => {
        await page.emulateMedia({ colorScheme })
        await page.goto('/?view=flat')
        await expect(page.locator('.flat')).toHaveAttribute('data-tone', colorScheme === 'dark' ? 'night' : 'day')
        await scan(page)
      })
  })

test('every control can be reached by Tab, and is seen when it has the focus', async ({ page }) => {
  await open(page)
  const controls = new Set()
  for (let n = 0; n < 150; n++) {
    await page.keyboard.press('Tab')
    const name = await page.evaluate(() => {
      const { activeElement, body } = document
      return activeElement === body ? null : activeElement.getAttribute('aria-label') || activeElement.textContent
    })
    if (!name) break
    controls.add(name.trim())
    await expect
      .poll(
        () =>
          page.evaluate(() => {
            const control = document.activeElement
            const { x, y, width, height } = control.getBoundingClientRect()
            const top = document.elementFromPoint(x + width / 2, y + height / 2)
            const panel = control.closest('.panel')
            return {
              onTop: !!top && (control.contains(top) || top.contains(control)),
              lit: !panel || getComputedStyle(panel).opacity === '1',
              ring: getComputedStyle(control).outlineStyle !== 'none',
            }
          }),
        { message: name },
      )
      .toEqual({ onTop: true, lit: true, ring: true })
  }
  for (const name of ['Skip to content', 'View Projects', 'Tools', 'Preview StockLedger', 'linkedin.com/in/hemnathcs', 'Back to top'])
    expect([...controls]).toContain(name)
  await atStop(page, 'contact')
})
