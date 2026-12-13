import { PROJECTS, SKILLS } from './constants.js'

// Normalizes stack names used across project badges and skill categories so
// relationships derive cleanly from centralized metadata without duplicating mappings.
const ALIASES = {
  'Node.js': 'Node/Express',
  'Docker Compose': 'Docker',
}

export function normalizeTech(name) {
  return ALIASES[name] ?? name
}

export function technologiesOf(project) {
  const seen = new Set()
  const list = []
  for (const raw of [...(project.stack ?? []), ...(project.tools ?? [])]) {
    const tech = normalizeTech(raw)
    if (!seen.has(tech)) {
      seen.add(tech)
      list.push(tech)
    }
  }
  return list
}

// Returns all published projects using a given technology.
export function projectsForTech(tech, projects = PROJECTS) {
  const target = normalizeTech(tech)
  return projects.filter((project) => technologiesOf(project).includes(target))
}

// Returns all published projects using at least one technology from a skill category.
export function projectsForCategory(categoryName, skills = SKILLS, projects = PROJECTS) {
  const group = skills.find(({ category }) => category === categoryName)
  if (!group) return []
  const groupTechs = new Set(group.items.map(normalizeTech))
  return projects.filter((project) => technologiesOf(project).some((tech) => groupTechs.has(tech)))
}

// Returns technologies co-occurring with `tech` in the same projects, sorted by frequency then skill order.
export function relatedTechs(tech, skills = SKILLS, projects = PROJECTS) {
  const target = normalizeTech(tech)
  const matching = projectsForTech(target, projects)
  if (!matching.length) return []

  const knownOrder = new Map(skills.flatMap((g) => g.items).map((item, idx) => [normalizeTech(item), idx]))
  const counts = new Map()
  for (const project of matching) {
    for (const other of technologiesOf(project)) {
      if (other === target || !knownOrder.has(other)) continue
      counts.set(other, (counts.get(other) ?? 0) + 1)
    }
  }

  return [...counts.keys()].sort((a, b) => {
    const diff = counts.get(b) - counts.get(a)
    return diff !== 0 ? diff : knownOrder.get(a) - knownOrder.get(b)
  })
}

export function formatSelectionStatus({ tech, category, projects }) {
  const noun = projects.length === 1 ? 'project' : 'projects'
  const verb = projects.length === 1 ? 'uses' : 'use'
  if (tech) {
    if (!projects.length) return `No published projects list ${tech}`
    return `${projects.length} ${noun} ${verb} ${tech}`
  }
  if (category) {
    if (!projects.length) return `No published projects use ${category}`
    return `${projects.length} ${noun} ${verb} ${category}`
  }
  return ''
}
