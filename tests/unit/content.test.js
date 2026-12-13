import assert from 'node:assert/strict'
import { readdirSync } from 'node:fs'
import { test } from 'node:test'
import {
  ALL_PROFILES,
  ALL_PROJECTS,
  CERTIFICATIONS,
  PROFILE,
  PROFILES,
  PROJECTS,
  SKILLS,
  SOCIALS,
  isWebLink,
} from '../../src/utils/constants.js'
import { STOPS } from '../../src/warehouse/config.js'
import { CHAPTERS, OLD_LINKS } from '../../src/warehouse/plan.js'

test('only complete http links count as web links', () => {
  for (const link of ['https://example.org', 'http://example.org/a?b=c']) assert.ok(isWebLink(link), link)
  for (const link of ['', undefined, 'example.org', 'https://', 'javascript:alert(1)', 'mailto:a@b.c'])
    assert.ok(!isWebLink(link), String(link))
})

test('a project or profile is shown only when it has a public link', () => {
  const linked = ({ github, live, url }) => [github, live, url].some(isWebLink)
  assert.deepEqual(PROJECTS, ALL_PROJECTS.filter(linked))
  assert.deepEqual(PROFILES, ALL_PROFILES.filter(linked))
  for (const { title, url } of CERTIFICATIONS) assert.ok(title && (!url || isWebLink(url)), title)
})

test('links are secure and nothing unfinished is published', () => {
  for (const { href } of SOCIALS) assert.match(href, /^(https:\/\/|mailto:)\S+$/)
  for (const { github, live } of PROJECTS)
    for (const link of [github, live].filter(Boolean)) assert.match(link, /^https:\/\//)
  assert.doesNotMatch(
    JSON.stringify([PROFILE, PROJECTS, PROFILES, SKILLS, SOCIALS]),
    /todo|lorem|example\.(com|org)/i,
  )
})

test('every project has a picture named after its id, with a description', () => {
  const pictures = readdirSync(new URL('../../src/assets/projects', import.meta.url))
  for (const { id, alt } of ALL_PROJECTS) {
    assert.equal(pictures.filter((file) => file.split('.')[0] === id).length, 1, id)
    assert.ok(alt.length > 10, id)
  }
})

test('ids are unique, and old links lead to a chapter that exists', () => {
  const ids = STOPS.map(({ id }) => id)
  assert.equal(new Set(ids).size, ids.length)
  for (const [old, id] of Object.entries(OLD_LINKS)) {
    assert.ok(CHAPTERS.some((chapter) => chapter.id === id), old)
    assert.ok(!ids.includes(old), old + ' is still a stop')
  }
})

test('every shelving bay has room for its skills', () => {
  for (const { category, items } of SKILLS) {
    assert.ok(items.length <= 6, category)
    assert.equal(new Set(items).size, items.length, category)
  }
})
