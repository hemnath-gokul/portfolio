import { expect, open, test } from './helpers.js'
import { PROJECTS, SITE_URL } from '../../src/utils/constants.js'
import { SITEMAP_URL } from '../../src/utils/seo.js'

test('SEO metadata, canonical URL, sharing assets, sitemap, and JSON-LD validate', async ({ page, request }) => {
  await page.goto('/?view=flat')

  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', SITE_URL)
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', `${SITE_URL}preview.jpg`)
  await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute('content', 'summary_large_image')

  const ldText = await page.locator('script[type="application/ld+json"]').textContent()
  const schema = JSON.parse(ldText)
  expect(schema['@context']).toBe('https://schema.org')
  expect(schema['@graph'].map((item) => item['@type'])).toEqual(['Person', 'WebSite', 'ItemList'])
  expect(schema['@graph'][2].itemListElement).toHaveLength(PROJECTS.length)

  for (const [asset, type] of [
    ['/favicon.svg', /svg/],
    ['/preview.jpg', /jpeg/],
    ['/robots.txt', /text\/plain/],
    ['/sitemap.xml', /xml/],
  ]) {
    const res = await request.get(asset)
    expect(res.status(), asset).toBe(200)
    expect(res.headers()['content-type'], asset).toMatch(type)
  }

  const robots = await (await request.get('/robots.txt')).text()
  expect(robots).toContain(`Sitemap: ${SITEMAP_URL}`)
  const sitemap = await (await request.get('/sitemap.xml')).text()
  expect(sitemap).toContain(`<loc>${SITE_URL}</loc>`)
})

test.describe('no-JavaScript fallback', () => {
  test.use({ javaScriptEnabled: false })

  test('renders complete recruiter summary and projects with JavaScript disabled', async ({ page }) => {
    await page.goto('/')
    await expect(page.locator('#loader')).toBeHidden()
    const main = page.locator('main.nojs')
    await expect(main).toBeVisible()
    await expect(main).toContainText('Hemnath Gokul')
    await expect(main).toContainText('Java Full-Stack Developer')
    for (const project of PROJECTS) await expect(main).toContainText(project.title)
    await expect(main).not.toContainText('Student Management System')
    await expect(main).toHaveScreenshot('noscript-fallback.png', { maxDiffPixelRatio: 0.02 })
  })
})

test('visual regression baselines stay consistent across deterministic views', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' })
  await page.goto('/?view=flat')
  await page.evaluate(() => document.fonts.ready)
  await expect(page).toHaveScreenshot('simple-view-light-hero.png', { maxDiffPixelRatio: 0.02 })

  await page.emulateMedia({ colorScheme: 'dark' })
  await page.goto('/?view=flat#projects')
  await page.evaluate(() => document.fonts.ready)
  await expect(page).toHaveScreenshot('simple-view-dark-projects.png', { maxDiffPixelRatio: 0.02 })

  await open(page, '/#/projects/inventory')
  const diagram = page.locator('dialog.case-study .diagram')
  await diagram.scrollIntoViewIfNeeded()
  await expect(diagram).toHaveScreenshot('case-study-inventory-diagram.png', { maxDiffPixelRatio: 0.02 })
})
