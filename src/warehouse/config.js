// Full file names, so that Node can load this file in tests.
import { CERTIFICATIONS, PROFILES, PROJECTS, SKILLS } from '../utils/constants.js'
import { plan } from './plan.js'

// The floor plan for the content the site has today. The page has one beat for each stop,
// in the same order.
export const {
  length: LENGTH,
  zones: ZONES,
  shelves: SHELVES,
  exhibits: EXHIBITS,
  places: PLACES,
  stops: STOPS,
} = plan({
  projects: PROJECTS,
  bays: SKILLS.length,
  certificates: CERTIFICATIONS.length,
  profiles: PROFILES.length,
})
