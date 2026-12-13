import assert from 'node:assert/strict'
import test from 'node:test'
import { locate, metresAt, nightAt, settle, zoneAt } from '../../src/warehouse/route.js'

const route = [
  { start: 0, hold: 100 },
  { start: 300, hold: 50 },
  { start: 500, hold: 20 },
]

test('locate reports progress through a pinned interval, then the transition after it', () => {
  assert.deepEqual(locate(0, route), { i: 0, t: 0, u: 0 })
  assert.deepEqual(locate(50, route), { i: 0, t: 0.5, u: 0 })
  assert.deepEqual(locate(100, route), { i: 0, t: 1, u: 0 })
  assert.deepEqual(locate(200, route), { i: 0, t: 1, u: 0.5 })
  assert.deepEqual(locate(300, route), { i: 1, t: 0, u: 0 })
})

test('locate stays inside the route when the page overscrolls', () => {
  assert.deepEqual(locate(-80, route), { i: 0, t: 0, u: 0 })
  assert.deepEqual(locate(9999, route), { i: 2, t: 1, u: 0 })
})

test('locate counts a page that rests a fraction of a pixel short of a stop as there', () => {
  assert.deepEqual(locate(299.7, route), { i: 1, t: 0, u: 0 })
  assert.deepEqual(locate(499.5, route), { i: 2, t: 0, u: 0 })
})

test('settle keeps both ends, rests on each subject and never goes back', () => {
  assert.equal(settle(0, 6), 0)
  assert.equal(settle(1, 6), 1)
  assert.equal(settle(0.2, 6), 0.2)
  assert.equal(settle(0.24, 6), 0.2, 'rests in front of the second subject')
  assert.equal(settle(0.4, 1), 0.4, 'a single subject moves evenly')
  let last = 0
  for (let t = 0; t <= 1; t += 0.001) {
    const now = settle(t, 6)
    assert.ok(now >= last, `moved back at ${t}`)
    last = now
  }
})

test('metresAt is continuous from one stop to the next', () => {
  const stops = [
    { from: 0, to: 10 },
    { from: 30, to: 40, pauses: 3 },
    { from: 60, to: 70 },
  ]
  assert.equal(metresAt({ i: 0, t: 0, u: 0 }, stops), 0)
  assert.equal(metresAt({ i: 0, t: 1, u: 0 }, stops), 10)
  assert.equal(metresAt({ i: 0, t: 1, u: 0.5 }, stops), 20)
  assert.ok(Math.abs(metresAt({ i: 0, t: 1, u: 0.9999 }, stops) - 30) < 0.01)
  assert.equal(metresAt({ i: 1, t: 0, u: 0 }, stops), 30)
  assert.equal(metresAt({ i: 2, t: 1, u: 0 }, stops), 70)
})

test('zoneAt and nightAt change at the threshold between zones', () => {
  const zones = [
    { id: 'a', from: 0, night: 1 },
    { id: 'b', from: 20, night: 0 },
    { id: 'c', from: 40, night: 0.5 },
  ]
  assert.equal(zoneAt(-1, zones).id, 'a')
  assert.equal(zoneAt(19.9, zones).id, 'a')
  assert.equal(zoneAt(20, zones).id, 'b')
  assert.equal(zoneAt(99, zones).id, 'c')
  assert.equal(nightAt(0, zones), 1)
  assert.equal(nightAt(20, zones), 0.5)
  assert.equal(nightAt(30, zones), 0)
  assert.equal(nightAt(60, zones), 0.5)
})
