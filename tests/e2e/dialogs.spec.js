import { atStop, expect, open, scrollTop, smoothed, test, visit } from './helpers.js'

const focusIn = (page, selector) =>
  page.evaluate((selector) => {
    const { activeElement, body } = document
    // Between the last and the first control, focus visits the browser's own buttons.
    return activeElement === body || !!activeElement.closest(selector)
  }, selector)

test('the menu keeps the focus and the place', async ({ page }) => {
  await open(page)
  await visit(page, 'sleep')
  const before = await scrollTop(page)
  const opener = page.getByRole('button', { name: 'Menu', exact: true })
  const menu = page.getByRole('dialog', { name: 'Menu' })

  await opener.press('Enter')
  await expect(menu).toBeVisible()
  await expect(menu.locator('[aria-current]')).toHaveText([/Projects/, 'SleepSense AI'])
  await expect(menu.locator('[aria-current]').first()).toBeFocused()
  for (let n = 0; n < 25; n++) {
    await page.keyboard.press('Tab')
    expect(await focusIn(page, '.menu')).toBe(true)
  }

  await page.keyboard.press('Escape')
  await expect(menu).toBeHidden()
  await expect(opener).toBeFocused()
  expect(await scrollTop(page)).toBe(before)

  await opener.click()
  await menu.getByRole('button', { name: 'Close menu' }).click()
  await expect(menu).toBeHidden()
  expect(await scrollTop(page)).toBe(before)
})

test('menu links close the menu and go to their stop', async ({ page }) => {
  await open(page)
  for (const [name, stop] of [
    ['Pedestrian Detection', 'pedestrians'],
    ['Expertise', 'expertise'],
  ]) {
    await page.getByRole('button', { name: 'Menu', exact: true }).click()
    await page.getByRole('dialog').getByRole('link', { name }).click()
    await expect(page.getByRole('dialog')).toBeHidden()
    await atStop(page, stop)
  }
})

test('the wheel stays inside an open menu', async ({ page }) => {
  await open(page)
  await visit(page, 'about')
  await smoothed(page)
  const before = await scrollTop(page)
  await page.getByRole('button', { name: 'Menu', exact: true }).click()
  await page.mouse.move(500, 200)
  await page.mouse.wheel(0, 3000)
  await page.waitForTimeout(500)
  expect(await scrollTop(page)).toBe(before)

  // On a short screen there is more menu to see.
  await page.setViewportSize({ width: 1000, height: 430 })
  await page.mouse.wheel(0, 3000)
  const menu = page.getByRole('dialog', { name: 'Menu' })
  await expect.poll(() => menu.evaluate((node) => node.scrollTop)).toBeGreaterThan(50)
})

test('a project picture opens on request', async ({ page }) => {
  await open(page)
  await visit(page, 'inventory')
  const before = await scrollTop(page)
  const opener = page.getByRole('button', { name: 'Preview StockLedger' })
  const dialog = page.getByRole('dialog', { name: 'StockLedger' })

  await opener.press('Enter')
  await expect(dialog.getByRole('button', { name: 'Close preview' })).toBeFocused()
  await expect.poll(() => dialog.locator('img').evaluate((img) => img.naturalWidth)).toBeGreaterThan(0)
  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()
  await expect(opener).toBeFocused()
  expect(await scrollTop(page)).toBe(before)
})
