import * as T from 'three'
import { PLACES, ZONES } from '../../config'
import { zAt } from '../../plan'
import { ramp } from '../../route'
import { figure } from '../figure'
import { BRASS, CONCRETE, DARK, FINISH, LIGHT, SLATE } from '../materials'

// Entrance hall: an architectural press stamps the parcel beside a statue of the site's owner.
export function hall(kit) {
  const { scene, box, put, write, atlasSign } = kit
  const P = zAt(PLACES.press)

  // Press portal frame and moving stamper.
  for (const x of [-1.5, 1.5]) put(0.35, 4, 0.9, DARK, x, 2, P, FINISH.slate)
  put(3.35, 0.5, 1, DARK, 0, 4.1, P, FINISH.slate)
  const press = new T.Group()
  press.position.set(0, 0, P)
  scene.add(press)
  box(1.3, 0.3, 1.1, BRASS, 0, 0, 0, press)
  box(0.3, 2.2, 0.3, 0x87919a, 0, 1.2, 0, press)

  // Entrance Hall frieze sign packed into the shared atlas.
  put(5, 1.1, 0.2, DARK, -4.4, 6.4, P - 2.5, FINISH.slate)
  atlasSign(
    4.8,
    1,
    960,
    200,
    (g, w, h) => {
      g.fillStyle = '#fff'
      write(g, ZONES[1].zone.toUpperCase(), w / 2, h / 2 + 8, 170, w * 0.94)
    },
    -4.4,
    6.4,
    P - 2.5 + 0.11,
    { lit: false },
  )

  const face = figure(kit)

  // Architectural bench & monitor vignette plus cast-concrete specimen plinths.
  put(3.2, 0.1, 1.3, 0x8f8672, -5, 1, P - 2.6, FINISH.concrete)
  for (const x of [-6.4, -3.6]) put(0.12, 1, 1.1, DARK, x, 0.5, P - 2.6, FINISH.slate)
  put(1.1, 0.7, 0.06, DARK, -5.2, 1.55, P - 2.8, FINISH.slate)
  put(0.1, 0.3, 0.1, DARK, -5.2, 1.15, P - 2.8, FINISH.slate)
  put(0.8, 0.04, 0.3, LIGHT, -5.1, 1.07, P - 2.3, FINISH.paper)

  for (const [x, h, z, color] of [
    [-7.4, 1.2, P - 7.5, CONCRETE],
    [-7.4, 0.75, P - 9.2, SLATE],
    [5.4, 1.35, P - 10.5, CONCRETE],
    [5.4, 0.9, P - 12.2, SLATE],
  ])
    put(1.1, h, 1.1, color, x, h / 2, z, color === SLATE ? FINISH.slate : FINISH.concrete)

  return ({ id, u, at }) => {
    const t = at('about')
    const hit = ramp(0.45, 0.55, t) - ramp(0.62, 0.75, t)
    press.position.y = 3.1 - hit * 1.2
    face(id === 'home' ? u : 1, t)
  }
}
