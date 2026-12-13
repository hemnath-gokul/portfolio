import assert from 'node:assert/strict'
import test from 'node:test'
import { selectQuality, stepDown } from '../../src/warehouse/scene/quality.js'

test('selectQuality chooses high tier for capable desktop and low tier for phones', () => {
  const desktop = selectQuality({ width: 1440, coarse: false, memory: 8 })
  assert.equal(desktop.tier, 'high')
  assert.equal(desktop.dprCap, 1.5)
  assert.equal(desktop.shadows, true)
  assert.equal(desktop.reflections, true)

  const phone = selectQuality({ width: 390, coarse: true, memory: 4 })
  assert.equal(phone.tier, 'low')
  assert.equal(phone.dprCap, 1.2)
  assert.equal(phone.shadows, false)
  assert.equal(phone.reflections, false)

  const lowRamDesktop = selectQuality({ width: 1280, coarse: false, memory: 2 })
  assert.equal(lowRamDesktop.tier, 'low')

  const landscapeShort = selectQuality({ width: 920, height: 410, coarse: false, memory: 8 })
  assert.equal(landscapeShort.tier, 'low')
  assert.equal(landscapeShort.shadows, false)
  assert.equal(landscapeShort.reflections, false)

  const dualCore = selectQuality({ width: 1440, height: 900, coarse: false, memory: 8, cores: 2 })
  assert.equal(dualCore.tier, 'low')
})

test('stepDown lowers ratio to minDpr, then disables reflections, then shadows', () => {
  const state = { ...selectQuality({ width: 1440, coarse: false, memory: 8 }), ratio: 1.5 }
  assert.equal(stepDown(state), 'ratio')
  assert.equal(state.ratio, 1.2)
  assert.equal(stepDown(state), 'ratio')
  assert.ok(state.ratio >= state.minDpr)
  assert.equal(stepDown(state), 'ratio')
  assert.equal(stepDown(state), 'ratio')
  assert.equal(state.ratio, 0.75)
  assert.equal(stepDown(state), 'reflections')
  assert.equal(state.reflections, false)
  assert.equal(stepDown(state), 'shadows')
  assert.equal(state.shadows, false)
  assert.equal(stepDown(state), null)
})
