import assert from 'node:assert/strict'
import test from 'node:test'
import { LOADER_TIMEOUT_MS, createLoaderState } from '../../src/loaderState.js'

test('loader progresses monotonically from real milestones and never regresses', () => {
  const events = []
  const loader = createLoaderState((state) => events.push(state))
  assert.equal(loader.progress(), 0)
  assert.equal(loader.isDone(), false)

  loader.reach('mount', 25, 'Mounted')
  loader.reach('mount', 50, 'Duplicate ignored')
  assert.equal(loader.progress(), 25)

  loader.reach('poster', 60, 'Poster ready')
  loader.reach('fonts', 40, 'Lower weight never regresses')
  assert.equal(loader.progress(), 60)

  loader.reach('ready', 100, 'Done')
  assert.equal(loader.progress(), 100)
  assert.equal(loader.isDone(), true)
  assert.equal(events.length, 4)
})

test('loader finish forces completion on timeout or skip and ignores further updates', () => {
  assert.equal(LOADER_TIMEOUT_MS, 6000)
  const loader = createLoaderState()
  loader.reach('mount', 25, 'Mounted')
  loader.finish('timeout')
  assert.equal(loader.isDone(), true)
  assert.equal(loader.progress(), 100)
  loader.reach('fonts', 85, 'Late')
  assert.equal(loader.progress(), 100)
})
