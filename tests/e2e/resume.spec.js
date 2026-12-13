import { readFile } from 'node:fs/promises'
import { PHONE, expect, open, test, visit } from './helpers.js'

const FILE = 'Hemnath_Gokul_Resume.pdf'

test('the résumé downloads as the PDF in public/, from every place that offers it', async ({ page }) => {
  await open(page)
  const original = await readFile(new URL('../../public/' + FILE, import.meta.url))
  const download = async (area) => {
    const arrived = page.waitForEvent('download')
    await area.getByRole('link', { name: 'Download Résumé' }).click()
    const file = await arrived
    expect(file.suggestedFilename()).toBe(FILE)
    expect((await readFile(await file.path())).equals(original)).toBe(true)
  }
  await download(page.locator('#home'))
  await visit(page, 'contact')
  await download(page.locator('#contact'))
  await page.getByRole('button', { name: 'Menu', exact: true }).click()
  await download(page.getByRole('dialog', { name: 'Menu' }))
})

test.describe('on a small phone', () => {
  test.use({ ...PHONE, viewport: { width: 360, height: 800 } })

  test('the download link fits and is easy to tap', async ({ page }) => {
    await open(page)
    for (const stop of ['home', 'contact']) {
      await visit(page, stop)
      const box = await page.locator('#' + stop).getByRole('link', { name: 'Download Résumé' }).boundingBox()
      expect(box.height, stop).toBeGreaterThanOrEqual(43.5)
      expect(box.x, stop).toBeGreaterThanOrEqual(0)
      expect(box.x + box.width, stop).toBeLessThanOrEqual(360)
    }
  })
})
