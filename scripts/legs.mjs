// The scan of the site's owner ends at the knees. This carries each trouser leg on from its own
// outline down to a hem, as in a full-length photo, and adds a plain black shoe.

const CUT = -0.476 // Scan triangles below this height are ragged, so they are dropped.
const TOP = -0.47
const HEM = -0.838
const FLOOR = -0.885
const AROUND = 48
const DOWN = 34
// Plain spots in the 4096-pixel color picture of the scan: [x, y, size].
const CLOTH = [3872, 2240, 96]
const LEATHER = [1420, 3988, 40]

const mix = (a, b, t) => a + (b - a) * t
const smooth = (a, b, v) => {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)))
  return t * t * (3 - 2 * t)
}
// Runs forth and back over a spot, so the texture has no seam.
const inSpot = ([x, y, size], u, v) => [(x + size * Math.abs(1 - 2 * u)) / 4096, (y + size * v) / 4096]

// A tube through `rows` rings of `columns` points. `at` answers with a place and a texture spot.
function tube(rows, columns, at) {
  const places = []
  const spots = []
  const corners = []
  for (let r = 0; r <= rows; r++)
    for (let c = 0; c <= columns; c++) {
      const { place, spot } = at(r / rows, (c % columns) / columns, c / columns)
      places.push(...place)
      spots.push(...spot)
      if (r === rows || c === columns) continue
      const a = r * (columns + 1) + c
      const b = a + columns + 1
      corners.push(a, b, a + 1, a + 1, b, b + 1)
    }
  // Turn the triangles to face outwards.
  const p = (n) => places.slice(n * 3, n * 3 + 3)
  let volume = 0
  for (let n = 0; n < corners.length; n += 3) {
    const [a, b, c] = [p(corners[n]), p(corners[n + 1]), p(corners[n + 2])]
    volume += a[0] * (b[1] * c[2] - b[2] * c[1]) + a[1] * (b[2] * c[0] - b[0] * c[2]) + a[2] * (b[0] * c[1] - b[1] * c[0])
  }
  if (volume < 0) for (let n = 0; n < corners.length; n += 3) [corners[n], corners[n + 1]] = [corners[n + 1], corners[n]]
  return { places, spots, corners }
}

// The distance from the middle of a leg to its cloth, for each direction, where the scan is cut.
function outline(places, side) {
  const slab = []
  for (let n = 0; n < places.length; n += 3)
    if (Math.sign(places[n + 2]) === side && places[n + 1] > CUT - 0.004 && places[n + 1] < TOP + 0.012)
      slab.push([places[n], places[n + 2]])
  const middle = [0, 1].map((k) => {
    const values = slab.map((point) => point[k])
    return (Math.min(...values) + Math.max(...values)) / 2
  })
  const reach = Array.from({ length: AROUND }, (_, n) => {
    const angle = (n / AROUND) * 2 * Math.PI
    let sum = 0
    let weight = 0
    for (const [x, z] of slab) {
      const off = Math.atan2(z - middle[1], x - middle[0]) - angle
      const near = Math.exp(-((Math.atan2(Math.sin(off), Math.cos(off)) / 0.09) ** 2))
      sum += near * Math.hypot(x - middle[0], z - middle[1])
      weight += near
    }
    return sum / weight
  })
  return { middle, reach }
}

function trouser({ middle, reach }, side) {
  return tube(DOWN, AROUND, (down, around, u) => {
    const angle = around * 2 * Math.PI
    const [cos, sin] = [Math.cos(angle), Math.sin(angle)]
    const y = mix(TOP, HEM, down)
    const hem = 1 / Math.hypot(cos / 0.074, sin / 0.05)
    const narrow = 1 - 0.05 * Math.sin(Math.PI * Math.min(1, down * 1.25))
    let r = (mix(reach[Math.round(around * AROUND) % AROUND], hem, smooth(0, 0.85, down)) + 0.0004) * narrow
    // The pressed crease, front and back.
    r += 0.0045 * smooth(0, 0.3, down) * (Math.max(0, cos) ** 40 + Math.max(0, -cos) ** 40)
    // Cloth gathers where it rests on the shoe, and a little behind the knee.
    const gather = smooth(0.62, 0.86, down) * (1 - smooth(0.95, 1, down))
    r += 0.0024 * gather * (0.6 + 0.4 * cos) * Math.sin(down * 44 + sin * 3.4 * side + cos * 2)
    r += 0.0012 * (1 - smooth(0.1, 0.55, down)) * smooth(0, 0.08, down) * Math.sin(down * 34 + sin * 3)
    // The hem dips at the heel.
    const dip = -0.012 * smooth(0.9, 1, down) * Math.max(0, -cos)
    return { place: [middle[0] + r * cos, y + dip, middle[1] + r * sin], spot: inSpot(CLOTH, u, down) }
  })
}

function shoe({ middle }, side) {
  const turn = 0.14 * side
  const stand = ([along, y, across]) => [
    middle[0] + along * Math.cos(turn) - across * Math.sin(turn),
    FLOOR + y,
    middle[1] + along * Math.sin(turn) + across * Math.cos(turn),
  ]
  const wide = (s) => 0.041 * Math.sqrt(Math.max(0, 1 - Math.abs(2 * s - 1) ** 5)) * mix(0.82, 1, smooth(0.25, 0.62, s))
  const along = (s) => mix(-0.074, 0.152, s)
  const upper = tube(28, 24, (s, around, u) => {
    const angle = around * 2 * Math.PI
    const w = wide(s) * 0.95
    const tall = mix(0.078, 0.03, smooth(0.3, 0.8, s)) * Math.sqrt(Math.max(0, 1 - Math.abs(2 * s - 1) ** 7))
    const up = Math.sin(angle)
    const y = 0.009 + (up > 0 ? tall * up ** 0.8 : 0)
    return { place: stand([along(s), y, w * Math.cos(angle)]), spot: inSpot(LEATHER, u, s) }
  })
  const sole = tube(28, 24, (s, around, u) => {
    const angle = around * 2 * Math.PI
    const soft = (v) => Math.sign(v) * Math.abs(v) ** 0.35
    return {
      place: stand([along(s) * 1.03, 0.0065 + 0.0065 * soft(Math.sin(angle)), wide(s) * 1.04 * soft(Math.cos(angle))]),
      spot: inSpot(LEATHER, u, s),
    }
  })
  return [upper, sole]
}

// Takes and answers with plain arrays: three numbers a place, two a texture spot.
export function addLegs({ places, spots, corners }) {
  const kept = []
  for (let n = 0; n < corners.length; n += 3) {
    const triangle = [corners[n], corners[n + 1], corners[n + 2]]
    if (triangle.some((corner) => places[corner * 3 + 1] > CUT)) kept.push(...triangle)
  }
  const all = { places: [...places], spots: [...spots], corners: kept }
  for (const side of [-1, 1]) {
    const leg = outline(places, side)
    for (const part of [trouser(leg, side), ...shoe(leg, side)]) {
      const first = all.places.length / 3
      all.places.push(...part.places)
      all.spots.push(...part.spots)
      for (const corner of part.corners) all.corners.push(first + corner)
    }
  }
  return all
}
