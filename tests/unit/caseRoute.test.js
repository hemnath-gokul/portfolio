import assert from 'node:assert/strict'
import test from 'node:test'
import { adjacentCaseIds, caseHash, parseCaseHash } from '../../src/utils/caseRoute.js'
import { PROJECTS } from '../../src/utils/constants.js'

test('parseCaseHash matches published case-study deep links only', () => {
  assert.equal(parseCaseHash('#/projects/inventory'), 'inventory')
  assert.equal(parseCaseHash('#/projects/sleep'), 'sleep')
  assert.equal(parseCaseHash('#/projects/student'), null, 'hidden project must not open')
  assert.equal(parseCaseHash('#/projects/unknown'), null)
  assert.equal(parseCaseHash('#projects'), null)
  assert.equal(caseHash('loan'), '#/projects/loan')
})

test('adjacentCaseIds wraps around published projects', () => {
  const first = adjacentCaseIds(PROJECTS[0].id)
  assert.equal(first.prev.id, PROJECTS.at(-1).id)
  assert.equal(first.next.id, PROJECTS[1].id)

  const last = adjacentCaseIds(PROJECTS.at(-1).id)
  assert.equal(last.next.id, PROJECTS[0].id)
})
