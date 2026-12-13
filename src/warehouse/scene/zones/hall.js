import * as T from 'three'
import { PLACES, ZONES } from '../../config'
import { zAt } from '../../plan'
import { ramp } from '../../route'
import { BRASS, CRATES, DARK, LIGHT } from '../materials'

// Entrance hall: a press stamps the label on the parcel.
export function hall({ scene, box, put, paint, write, sheet }) {
  const P = zAt(PLACES.press)
  for (const x of [-1.5, 1.5]) put(0.35, 4, 0.9, DARK, x, 2, P)
  put(3.35, 0.5, 1, DARK, 0, 4.1, P)
  const press = new T.Group()
  press.position.set(0, 0, P)
  scene.add(press)
  box(1.3, 0.3, 1.1, BRASS, 0, 0, 0, press)
  box(0.3, 2.2, 0.3, 0x87919a, 0, 1.2, 0, press)

  put(5, 1.1, 0.2, DARK, -4.4, 6.4, P - 2.5)
  const sign = paint(960, 200, (g, w, h) => {
    g.fillStyle = '#fff'
    write(g, ZONES[1].zone.toUpperCase(), w / 2, h / 2 + 8, 170, w * 0.94)
  })
  sheet(4.8, 1, sign, -4.4, 6.4, P - 2.5 + 0.11)

  put(3.2, 0.1, 1.3, 0x8f8672, -5, 1, P)
  for (const x of [-6.4, -3.6]) put(0.12, 1, 1.1, DARK, x, 0.5, P)
  put(1.1, 0.7, 0.06, DARK, -5.2, 1.55, P - 0.2)
  put(0.1, 0.3, 0.1, DARK, -5.2, 1.15, P - 0.2)
  put(0.8, 0.04, 0.3, LIGHT, -5.1, 1.07, P + 0.3)
  for (const [x, y, z, s] of [
    [-7.6, 0.5, -10, 1],
    [-7.4, 1.4, -10, 0.8],
    [-6.4, 0.45, -9.4, 0.9],
    [-7.7, 0.55, -16, 1.1],
    [4.6, 0.5, -15, 1],
    [5.8, 0.6, -15.2, 1.2],
    [5.3, 1.5, -15.1, 0.8],
  ])
    put(s, s, s, CRATES[Math.round(s * 10) % 4], x, y, z + P + 13)

  return ({ at }) => {
    const t = at('about')
    const hit = ramp(0.45, 0.55, t) - ramp(0.62, 0.75, t)
    press.position.y = 3.1 - hit * 1.2
  }
}
