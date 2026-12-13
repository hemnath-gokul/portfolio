import * as T from 'three'
import { CERTIFICATIONS, EDUCATION, PROFILES } from '../../../utils/constants'
import { PLACES } from '../../config'
import { MONITOR, zAt } from '../../plan'
import { clamp, ramp } from '../../route'
import { BRASS, DARK, FINISH, LIGHT } from '../materials'

// Corridor: the graduation cap, then any certificates and the public profiles.
export function corridor({ scene, add, box, put, paint, write, sheet, faceAisle, plaque }) {
  const school = zAt(PLACES.school)
  const cap = new T.Group()
  scene.add(cap)
  cap.position.set(-4.8, 3.8, school)
  add(new T.Mesh(new T.CylinderGeometry(1.45, 1.3, 1.1, 32), new T.MeshLambertMaterial({ color: DARK })), 0, -0.6, 0, cap)
  const tile = box(4, 0.18, 4, 0x2a333b, 0, 0, 0, cap)
  tile.rotation.y = Math.PI / 4
  box(0.065, 0.065, 2.4, BRASS, 0, 0.16, 1.2, cap)
  box(0.065, 1.6, 0.065, BRASS, 0, -0.63, 2.4, cap)
  box(0.2, 0.56, 0.2, BRASS, 0, -1.5, 2.4, cap)
  plaque(school, 'CLASS OF ' + EDUCATION.year, 1.2, 6)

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

  return ({ at }) => {
    const turn = clamp(at('journey') / 0.45)
    cap.position.y = 3.5 + Math.sin(turn * Math.PI) * 1.4
    cap.rotation.y = turn * Math.PI * 2
    cap.rotation.z = 0.16
    const m = ramp(0.55, 1, at('journey')) * (monitors.length - 1)
    monitors.forEach((screen, n) =>
      screen.material.color.setScalar(0.48 + 0.52 * ramp(0.8, 0, Math.abs(n - m))),
    )
  }
}
