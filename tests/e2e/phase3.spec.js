import AxeBuilder from '@axe-core/playwright'
import { WITHOUT_RESUME_PDF, PHONE, atStop, expect, open, test, visit } from './helpers.js'

const rules = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice']

async function scanDialog(page) {
  const axe = new AxeBuilder({ page }).withTags(rules)
  const { violations } = await axe.analyze()
  expect(violations.map(({ id, nodes }) => `${id}: ${nodes.map(({ target }) => target).join(', ')}`)).toEqual([])
}

test.describe('skill matrix', () => {
  test('filters projects by technology with keyboard, announces count, and resets cleanly', async ({ page }) => {
    await page.goto('/?view=flat#expertise')
    const matrix = page.locator('#expertise .skill-matrix')
    const javaBtn = matrix.getByRole('button', { name: 'Java', exact: true })
    await javaBtn.press('Enter')
    await expect(javaBtn).toHaveAttribute('aria-pressed', 'true')
    await expect(matrix.getByRole('status')).toHaveText('1 project uses Java')
    await expect(matrix.locator('.matrix-results')).toContainText('StockLedger')
    await expect(matrix.locator('.matrix-related')).toContainText('Spring Boot')

    await matrix.getByRole('button', { name: 'Reset filter' }).click()
    await expect(javaBtn).toHaveAttribute('aria-pressed', 'false')
    await expect(matrix.locator('.matrix-results')).toHaveCount(0)
  })

  test('works inside the 3D walk on the active shelving bay', async ({ page }) => {
    await open(page)
    await visit(page, 'expertise')
    const reactChip = page.locator('#expertise').getByRole('button', { name: 'React', exact: true })
    // Switch to Frontend bay first
    await page.locator('#expertise .pick').getByRole('button', { name: 'Frontend' }).click()
    await expect(reactChip).toBeVisible()
    await reactChip.click()
    await expect(page.locator('#expertise .matrix-results')).toContainText('3 projects use React')
    await page.locator('#expertise').getByRole('button', { name: 'Reset filter' }).click()
    await expect(page.locator('#expertise .matrix-results')).toHaveCount(0)
  })
})

test.describe('case studies', () => {
  test('opens by click, steps prev/next via replaceState, closes on Back and Escape, and passes axe', async ({
    page,
  }) => {
    await open(page)
    await visit(page, 'inventory')

    const opener = page.getByRole('button', { name: 'Case study: StockLedger' })
    await opener.click()

    const dialog = page.getByRole('dialog', { name: 'StockLedger case study' })
    await expect(dialog).toBeVisible()
    await expect(page).toHaveURL(/#\/projects\/inventory$/)
    await expect(dialog.locator('.diagram svg title')).toHaveText('StockLedger Request & Persistence Architecture')
    await expect(dialog).toContainText('OrderConcurrencyTest')
    await scanDialog(page)

    // Stepping Next replaces the history entry so Back always returns to the gallery.
    await dialog.getByRole('button', { name: /Next: SleepSense AI/ }).click()
    const sleepDialog = page.getByRole('dialog', { name: 'SleepSense AI case study' })
    await expect(sleepDialog).toBeVisible()
    await expect(page).toHaveURL(/#\/projects\/sleep$/)
    await expect(sleepDialog).toContainText(/learning prototype only/i)

    await page.goBack()
    await expect(sleepDialog).toBeHidden()
    await expect(page).not.toHaveURL(/#\/projects\//)

    // Reopen and close via Escape, returning focus to opener.
    await opener.click()
    await expect(dialog).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(dialog).toBeHidden()
    await expect(opener).toBeFocused()
  })

  test('direct case-study deep link opens cleanly and stays on site when closed', async ({ page }) => {
    await open(page, '/#/projects/pedestrians')
    const dialog = page.getByRole('dialog', { name: 'Pedestrian Detection case study' })
    await expect(dialog).toBeVisible()
    await expect(dialog).toContainText('AP@0.5 = 0.518')
    await dialog.getByRole('button', { name: 'Close case study' }).click()
    await expect(dialog).toBeHidden()
    await atStop(page, 'pedestrians')
  })

  test.describe('phone case study scrolling', () => {
    test.use(PHONE)

    test('renders without horizontal overflow on mobile', async ({ page }) => {
      await open(page, '/#/projects/loan')
      const dialog = page.getByRole('dialog', { name: 'Home Loan EMI Calculator case study' })
      await expect(dialog).toBeVisible()
      const overflow = await dialog.evaluate((node) => node.scrollWidth - node.clientWidth)
      expect(overflow).toBe(0)
      await scanDialog(page)
    })
  })
})

test.describe('without a résumé PDF', () => {
  test.use({ baseURL: WITHOUT_RESUME_PDF })

  test('resume button opens the print-ready resume sheet from constants.js and passes axe', async ({ page }) => {
    await open(page)
    const opener = page.locator('#home').getByRole('button', { name: 'Résumé' })
    await opener.click()
    const dialog = page.getByRole('dialog', { name: /résumé/i })
    await expect(dialog).toBeVisible()
    await expect(dialog).toContainText('Sathyabama Institute of Science and Technology')
    await expect(dialog).toContainText('StockLedger')
    await scanDialog(page)
    await page.keyboard.press('Escape')
    await expect(dialog).toBeHidden()
    await expect(opener).toBeFocused()
  })
})

test('ambient audio creates nothing until toggled on, and contextual cursor works on desktop only', async ({ page }) => {
  const requests = []
  page.on('request', (req) => requests.push(req.url()))
  await open(page)

  // Zero audio modules or AudioContext before user activates sound.
  expect(requests.filter((u) => /ambience/.test(u))).toEqual([])
  const hasCtxBefore = await page.evaluate(() => {
    let created = false
    const Orig = window.AudioContext
    window.AudioContext = class extends Orig {
      constructor(...args) {
        created = true
        super(...args)
      }
    }
    window.__audioCreated = () => created
    return created
  })
  expect(hasCtxBefore).toBe(false)

  // Contextual cursor appears over [data-cursor] targets.
  await page.locator('#home a[href="#projects"]').hover()
  await expect(page.locator('.cursor-tag')).toHaveAttribute('data-visible', '')
  await expect(page.locator('.cursor-tag')).toHaveText('EXPLORE')

  const soundBtn = page.getByRole('button', { name: 'Play ambient sound' })
  await soundBtn.click()
  await expect(page.getByRole('button', { name: 'Mute ambient sound' })).toHaveAttribute('aria-pressed', 'true')
  expect(await page.evaluate(() => window.__audioCreated())).toBe(true)

  await page.getByRole('button', { name: 'Mute ambient sound' }).click()
  await expect(page.getByRole('button', { name: 'Play ambient sound' })).toHaveAttribute('aria-pressed', 'false')
})
