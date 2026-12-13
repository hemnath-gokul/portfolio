import assert from 'node:assert/strict'
import { afterEach, test } from 'node:test'
import { load, save } from '../../src/utils/storage.js'

const original = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')
const replace = (property) =>
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, ...property })

afterEach(() => {
  if (original) Object.defineProperty(globalThis, 'localStorage', original)
  else delete globalThis.localStorage
})

test('a saved choice can be read back', () => {
  const items = new Map()
  replace({
    value: { getItem: (key) => items.get(key) ?? null, setItem: (key, value) => items.set(key, value) },
  })
  assert.equal(load('view'), null)
  save('view', 'flat')
  assert.equal(load('view'), 'flat')
})

test('blocked storage does not stop the page', () => {
  replace({
    get() {
      throw new DOMException('Access is denied for this document.', 'SecurityError')
    },
  })
  assert.equal(load('view'), null)
  assert.doesNotThrow(() => save('view', 'flat'))
})
