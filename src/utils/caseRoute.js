import { PROJECTS } from './constants.js'

// Parses `#/projects/<id>` deep links against published projects.
export function parseCaseHash(hash = '', projects = PROJECTS) {
  const match = /^#\/projects\/([a-z0-9-]+)$/i.exec(hash)
  if (!match) return null
  const id = match[1]
  return projects.some((project) => project.id === id) ? id : null
}

export function caseHash(id) {
  return `#/projects/${id}`
}

export function adjacentCaseIds(id, projects = PROJECTS) {
  const index = projects.findIndex((project) => project.id === id)
  if (index < 0 || projects.length < 2) return { prev: null, next: null }
  const prev = projects[(index - 1 + projects.length) % projects.length]
  const next = projects[(index + 1) % projects.length]
  return { prev, next }
}
