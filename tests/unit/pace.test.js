import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createPace } from '../../src/warehouse/pace.js'

function run(frames) {
  let steps = 0
  const judge = createPace(() => steps++)
  frames.forEach(judge)
  return steps
}

test('quality drops only after a sustained run of slow frames', () => {
  assert.equal(run(Array(25).fill(45)), 0)
  assert.equal(run(Array(26).fill(45)), 1)
  assert.equal(run(Array(78).fill(45)), 3)
})

test('slow frames scattered through a long visit, or a hidden tab, cost nothing', () => {
  assert.equal(run(Array.from({ length: 2000 }, (_, n) => (n % 4 ? 17 : 60))), 0)
  assert.equal(run(Array(500).fill(16.7)), 0)
  assert.equal(run(Array(200).fill(5000)), 0)
})
