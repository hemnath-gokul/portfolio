import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { PROJECTS, SITE_URL } from '../../src/utils/constants.js'
import {
  buildHeadTags,
  buildNoscriptHtml,
  buildRobotsTxt,
  buildSitemapXml,
  buildStructuredData,
} from '../../src/utils/seo.js'

test('SEO metadata and structured data derive accurately from constants.js', () => {
  const head = buildHeadTags()
  assert.ok(head.includes(`<link rel="canonical" href="${SITE_URL}" />`))
  assert.ok(head.includes('property="og:image" content="' + SITE_URL + 'preview.jpg"'))
  assert.ok(head.includes('name="twitter:card" content="summary_large_image"'))

  const json = buildStructuredData()
  assert.equal(json['@context'], 'https://schema.org')
  const [person, website, projectList] = json['@graph']
  assert.equal(person['@type'], 'Person')
  assert.equal(person.url, SITE_URL)
  assert.equal(website['@type'], 'WebSite')
  assert.equal(projectList.itemListElement.length, PROJECTS.length)
  for (const item of projectList.itemListElement) {
    assert.ok(item.item.url.startsWith('https://'))
  }
})

test('noscript fallback exposes essential verified portfolio details cleanly', () => {
  const html = buildNoscriptHtml()
  assert.ok(html.startsWith('<noscript>'))
  assert.ok(html.includes('Hemnath Gokul'))
  for (const project of PROJECTS) {
    assert.ok(html.includes(project.title))
  }
  assert.ok(!html.includes('Student Management System'))
})

test('public sitemap.xml and robots.txt match SITE_URL helpers', () => {
  const sitemap = readFileSync(new URL('../../public/sitemap.xml', import.meta.url), 'utf8').replaceAll('\r\n', '\n')
  const robots = readFileSync(new URL('../../public/robots.txt', import.meta.url), 'utf8').replaceAll('\r\n', '\n')
  assert.equal(sitemap, buildSitemapXml())
  assert.equal(robots, buildRobotsTxt())
})
