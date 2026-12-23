import { CERTIFICATIONS, PROFILES } from '../../../utils/constants'
import { PLACES } from '../../config'
import { MONITOR, zAt } from '../../plan'
import { ramp } from '../../route'
import { graduate } from '../graduate'
import { DARK, FINISH, LIGHT } from '../materials'

// Corridor: the graduate, then any certificates and the public profiles.
export function corridor(kit) {
  const { scene, put, paint, write, sheet, faceAisle, plaque } = kit
  const wearCap = graduate(kit)

  if (CERTIFICATIONS.length) {
    const z = zAt(PLACES.certificates)
    put(0.25, 5, 7, DARK, -5.3, 3, z, FINISH.slate)
    put(0.2, 4.6, 6.6, LIGHT, -5.1, 3, z, FINISH.concrete)
    plaque(z, 'CERTIFICATIONS', 3, 5.6, '#3b4753')
  }

  const monitors = PROFILES.map(({ name }, index) => {
    const z = zAt(PLACES.profiles) + ((PROFILES.length - 1) / 2 - index) * MONITOR
    put(0.5, 2.35, 3.14, DARK, -5, 3.15, z, FINISH.slate)
    put(0.5, 1.5, 0.36, DARK, -5, 1.3, z, FINISH.slate)
    put(2, 0.15, 2.3, DARK, -5, 0.65, z, FINISH.slate)
    put(3, 0.4, 3.3, 0xaeb1ad, -5, 0.38, z, FINISH.concrete)
    const screen = paint(512, 332, (g, w, h) => {
      g.fillStyle = '#111820'
      g.fillRect(0, 0, w, h)
      g.fillStyle = '#c9a66b'
      write(g, '</>', w / 2, 110, 150, 400)
      g.fillStyle = '#fff'
      write(g, name, w / 2, 248, 88, 450)
    })
    return faceAisle(sheet(2.96, 2.12, screen, -4.72, 3.15, z, scene, true))
  })

  return ({ id, next, u, at, now }) => {
    const near = next === 'journey' ? u : id === 'journey' ? 1 - u : 0
    const lively = wearCap(at('journey'), near, now)
    const m = ramp(0.55, 1, at('journey')) * (monitors.length - 1)
    monitors.forEach((screen, n) =>
      screen.material.color.setScalar(0.48 + 0.52 * ramp(0.8, 0, Math.abs(n - m))),
    )
    return lively
  }
}
