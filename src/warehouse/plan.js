// The floor plan of the pavilion. All distances are metres walked from the first
// viewpoint on the plaza. This file has no imports, so it can be tested on its own.

// `zone` is the name of the space each chapter occupies. `night` sets its light:
// 0 is full daylight and 1 is night.
export const CHAPTERS = [
  { id: 'home', label: 'Home', zone: 'Plaza', night: 0.72 },
  { id: 'about', label: 'About', zone: 'Entrance hall', night: 0 },
  { id: 'expertise', label: 'Expertise', zone: 'Skills hall', night: 0 },
  { id: 'projects', label: 'Projects', zone: 'Gallery', night: 1 },
  { id: 'journey', label: 'Journey', zone: 'Corridor', night: 0 },
  { id: 'contact', label: 'Contact', zone: 'Terrace', night: 0.66 },
]

// Addresses from earlier versions of the site.
export const OLD_LINKS = {
  top: 'home',
  skills: 'expertise',
  coding: 'journey',
  education: 'journey',
  certifications: 'journey',
}

const PORTAL = 26
const BAY = 6
// The length of wall each exhibit needs.
const EXHIBIT = { inventory: 9, sleep: 13, pedestrians: 15, loan: 11, student: 8.5 }
export const MONITOR = 3.5

// The front of the building stands at z = 0.
export const zAt = (metres) => PORTAL - metres

// Sets items along a wall with the same gap before, between and after them.
function row(from, items, gap) {
  let edge = from
  const placed = items.map((item) => {
    const at = edge + gap + item.size / 2
    edge = at + item.size / 2
    return { ...item, at }
  })
  return { placed, length: edge + gap - from }
}

// Lays the chapters end to end. The total is their sum, so another exhibit makes the
// gallery, and the whole walk, longer.
export function plan({ projects, bays, certificates = 0, profiles = 0 }) {
  const hall = PORTAL + 26
  const gallery = hall + (bays - 1) * BAY + 10
  const exhibits = row(
    gallery,
    projects.map(({ id, title }) => ({ id, label: title, size: EXHIBIT[id] })),
    3.2,
  )
  const corridor = gallery + exhibits.length
  const milestones = row(
    corridor,
    [
      { id: 'school', size: 7 },
      certificates && { id: 'certificates', size: 7 },
      profiles && { id: 'profiles', size: profiles * MONITOR },
    ].filter(Boolean),
    4.5,
  )
  const terrace = corridor + milestones.length
  const length = terrace + 18

  const edges = [0, PORTAL, hall, gallery, corridor, terrace, length]
  const zones = CHAPTERS.map((chapter, n) => ({ ...chapter, from: edges[n], to: edges[n + 1] }))
  const shelves = Array.from({ length: bays }, (_, n) => hall + 5 + n * BAY)
  const press = PORTAL + 15
  const places = Object.fromEntries(milestones.placed.map(({ id, at }) => [id, at]))

  // Where the camera stands at the start and end of each pinned interval.
  const stops = [
    { id: 'home', label: 'Home', from: 0, to: 17 },
    { id: 'about', label: 'About me', from: press - 6.8, to: press - 5.6 },
    { id: 'approach', label: 'How I build', from: press + 2, to: press + 4 },
    { id: 'expertise', label: 'Expertise', from: shelves[0], to: shelves.at(-1), pauses: bays },
    { id: 'projects', label: 'Projects', from: gallery + 1, to: gallery + 2.5 },
    ...exhibits.placed.map(({ id, label, at }) => ({ id, label, from: at - 1, to: at + 1 })),
    {
      id: 'journey',
      label: 'Journey',
      from: milestones.placed[0].at - 1,
      to: milestones.placed.at(-1).at + 1,
      pauses: milestones.placed.length,
    },
    { id: 'contact', label: 'Contact', from: length - 1.6, to: length },
  ].map((stop) => ({ ...stop, chapter: zones.findLast(({ from }) => stop.from >= from).id }))

  return { length, zones, shelves, exhibits: exhibits.placed, places: { ...places, press }, stops }
}
