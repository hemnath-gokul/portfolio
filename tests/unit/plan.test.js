import assert from 'node:assert/strict'
import test from 'node:test'
import { CHAPTERS, plan, zAt } from '../../src/warehouse/plan.js'
import { locate, metresAt } from '../../src/warehouse/route.js'

const projects = ['inventory', 'sleep', 'pedestrians', 'loan'].map((id) => ({ id, title: id }))
const content = { projects, bays: 6, profiles: 1 }
const walk = plan(content)

test('the walk is the sum of its chapters', () => {
  assert.equal(walk.length, 198)
  assert.equal(walk.zones[0].from, 0)
  assert.equal(walk.zones.at(-1).to, walk.length)
  for (const [n, zone] of walk.zones.entries()) {
    assert.ok(zone.to > zone.from, zone.id)
    if (n) assert.equal(zone.from, walk.zones[n - 1].to)
  }
  assert.equal(zAt(walk.zones[1].from), 0, 'the front of the building stands at the portal')
})

test('more content makes the walk longer', () => {
  const fifth = plan({ ...content, projects: [...projects, { id: 'student', title: 'student' }] })
  assert.equal(fifth.exhibits.length, 5)
  assert.ok(fifth.length > walk.length)
  assert.ok(plan({ ...content, certificates: 2 }).length > walk.length)
  assert.ok(plan({ ...content, profiles: 3 }).length > walk.length)
})

test('exhibits and milestones never overlap', () => {
  const { exhibits } = walk
  for (const [n, { at, size }] of exhibits.entries())
    if (n) assert.ok(at - size / 2 > exhibits[n - 1].at + exhibits[n - 1].size / 2, 'exhibit ' + n)
  const { places } = plan({ ...content, certificates: 1, profiles: 3 })
  assert.ok(places.certificates - places.school >= 7)
  assert.ok(places.profiles - places.certificates >= 3.5 + (3 * 3.5) / 2)
})

for (const [name, variant] of Object.entries({
  'four projects': content,
  'one project and no profiles': { projects: projects.slice(0, 1), bays: 6 },
  'every optional section': { ...content, certificates: 3, profiles: 3 },
})) {
  test('the camera only moves forwards, from the first metre to the last: ' + name, () => {
    const { stops, zones, length } = plan(variant)
    assert.equal(new Set(stops.map(({ id }) => id)).size, stops.length)
    assert.deepEqual([...new Set(stops.map(({ chapter }) => chapter))], CHAPTERS.map(({ id }) => id))
    for (const { id, chapter, from, to } of stops) {
      const zone = zones.find((z) => z.id === chapter)
      assert.ok(from >= zone.from && to <= zone.to, id + ' leaves ' + chapter)
    }
    const route = stops.map((_, n) => ({ start: n * 1200, hold: 400 }))
    let last = 0
    for (let y = 0; y <= stops.length * 1200; y += 3) {
      const metres = metresAt(locate(y, route), stops)
      assert.ok(metres >= last - 1e-9, 'moved back at ' + y)
      last = metres
    }
    assert.equal(last, length)
  })
}
