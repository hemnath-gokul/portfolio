import assert from 'node:assert/strict'
import test from 'node:test'
import { loadCaseStudy, hasCaseStudy } from '../../src/content/case-studies/index.js'
import { PROJECTS, SKILLS } from '../../src/utils/constants.js'
import {
  formatSelectionStatus,
  normalizeTech,
  projectsForCategory,
  projectsForTech,
  relatedTechs,
  technologiesOf,
} from '../../src/utils/relations.js'

test('every technology in SKILLS links to at least one published project', () => {
  for (const { category, items } of SKILLS) {
    for (const item of items) {
      const matches = projectsForTech(item)
      assert.ok(matches.length >= 1, `${category} -> ${item} has no matching published project`)
    }
  }
})

test('normalizeTech unifies stack aliases across projects', () => {
  assert.equal(normalizeTech('Node.js'), 'Node/Express')
  assert.equal(normalizeTech('Docker Compose'), 'Docker')
  assert.ok(projectsForTech('Docker').some((p) => p.id === 'sleep'))
  assert.ok(projectsForTech('Node/Express').some((p) => p.id === 'sleep'))
})

test('projectsForCategory and relatedTechs derive accurately from centralized project metadata', () => {
  const ai = projectsForCategory('AI/ML')
  assert.deepEqual(
    ai.map((p) => p.id),
    ['sleep', 'pedestrians'],
  )

  const relatedToJava = relatedTechs('Java')
  assert.ok(relatedToJava.includes('Spring Boot'))
  assert.ok(relatedToJava.includes('MySQL'))
  assert.ok(!relatedToJava.includes('Java'))
  assert.ok(technologiesOf(PROJECTS[0]).includes('Testcontainers'))

  assert.equal(formatSelectionStatus({ tech: 'React', projects: projectsForTech('React') }), '3 projects use React')
  assert.equal(formatSelectionStatus({ tech: 'Java', projects: projectsForTech('Java') }), '1 project uses Java')
})

test('every published project has a valid lazy-loaded case study with consistent SVG diagram references', async () => {
  for (const project of PROJECTS) {
    assert.equal(hasCaseStudy(project.id), true, project.id)
    const study = await loadCaseStudy(project.id)
    assert.equal(study.id, project.id)
    assert.ok(study.overview.length > 20, project.id)
    assert.ok(study.architecture?.nodes.length >= 3, project.id)
    const nodeIds = new Set(study.architecture.nodes.map((n) => n.id))
    for (const [from, to] of study.architecture.edges) {
      assert.ok(nodeIds.has(from) && nodeIds.has(to), `${project.id}: edge ${from}->${to}`)
    }
  }
})
