// Pure maths for the walkthrough. Nothing here touches the page or WebGL, so the route
// can be tested on its own.

export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))
export const mix = (a, b, t) => a + (b - a) * t
export function ramp(a, b, t) {
  const x = clamp((t - a) / (b - a))
  return x * x * (3 - 2 * x)
}

// Each stop has a pinned interval and a transition into the next exhibit.
// `t` is progress through the pinned part, `u` through the transition.
export function locate(y, route) {
  for (const [i, { start, hold }] of route.entries()) {
    if (y <= start + hold || i === route.length - 1) return { i, t: clamp((y - start) / hold), u: 0 }
    const next = route[i + 1].start
    // Browsers round scroll positions, so a page can rest up to a pixel short of a stop.
    if (y < next - 1) return { i, t: 1, u: (y - start - hold) / (next - start - hold) }
  }
}

// Pause in front of each of `count` subjects before moving on to the next one.
export function settle(t, count = 1) {
  if (count < 2) return t
  const slot = t * (count - 1)
  const start = Math.floor(slot)
  return (start + ramp(0.25, 0.75, slot - start)) / (count - 1)
}

// How far the camera has travelled, in metres.
export function metresAt({ i, t, u }, stops) {
  const { from, to, pauses } = stops[i]
  const here = mix(from, to, settle(t, pauses))
  return u > 0 ? mix(here, stops[i + 1].from, ramp(0, 1, u)) : here
}

export function zoneAt(metres, zones) {
  return zones.findLast(({ from }) => metres >= from) ?? zones[0]
}

// 0 is full daylight and 1 is night. The change happens while passing between zones.
export function nightAt(metres, zones, threshold = 3) {
  return zones
    .slice(1)
    .reduce(
      (night, zone) => mix(night, zone.night, ramp(zone.from - threshold, zone.from + threshold, metres)),
      zones[0].night,
    )
}
