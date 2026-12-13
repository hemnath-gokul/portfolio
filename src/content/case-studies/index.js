// Lazy-loads each case study on demand so initial page weight stays unaffected.
const LOADERS = {
  inventory: () => import('./inventory.js'),
  sleep: () => import('./sleep.js'),
  pedestrians: () => import('./pedestrians.js'),
  loan: () => import('./loan.js'),
}

export function hasCaseStudy(id) {
  return Object.hasOwn(LOADERS, id)
}

export async function loadCaseStudy(id) {
  const loader = LOADERS[id]
  if (!loader) throw new Error(`Unknown case study: ${id}`)
  const mod = await loader()
  return mod.default
}
