import * as T from 'three'
import { LENGTH, ZONES } from '../config'
import { zAt } from '../plan'
import { BRASS, CONCRETE, LIGHT, SLATE, lambert } from './materials'

// The back wall of the building.
export const END = zAt(LENGTH) - 10

// The rooms, from the front door to the back wall. Returns the material of the light strips.
export function building({ scene, box, put, shell }) {
  const ground = new T.Mesh(new T.PlaneGeometry(240, 490), lambert(0x8b9194))
  ground.rotation.x = -Math.PI / 2
  ground.position.set(0, -0.03, -60)
  ground.receiveShadow = true
  scene.add(ground)

  // Rooms are pale, except the gallery, which is dark so that the lit exhibits stand out.
  for (const { night, from, to } of ZONES.slice(1)) {
    const [walls, roof, floor] = night === 1 ? [0x2d3740, 0x1d242b, 0x757d83] : [LIGHT, 0xdfe0dc, CONCRETE]
    const start = zAt(from)
    const end = to === LENGTH ? END : zAt(to)
    const middle = (start + end) / 2
    for (const s of [-1, 1]) shell(0.3, 9, start - end, walls, s * 9.4, 4.5, middle)
    shell(19, 0.2, start - end, roof, 0, 9, middle)
    shell(19, 0.2, start - end, floor, 0, -0.1, middle)
  }
  const glow = new T.MeshBasicMaterial({ color: 0xffffff })
  for (const x of [-5, 0, 5]) {
    const strip = box(1, 0.08, -END - 4, glow, x, 8.84, END / 2)
    strip.castShadow = strip.receiveShadow = false
  }
  for (let z = -6; z > END; z -= 6) {
    put(18.6, 0.3, 0.18, SLATE, 0, 8.55, z)
    for (const x of [-9.15, 9.15]) put(0.22, 8.6, 0.3, SLATE, x, 4.3, z)
  }
  for (const x of [-1.55, 1.55]) put(0.1, 0.012, -END - 16, BRASS, x, 0.006, END / 2)
  return glow
}
