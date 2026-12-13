import * as T from 'three'
import { mix, ramp } from '../../route'
import { BRASS, LIGHT, lambert } from '../materials'

// [side, place along the crossing, direction], then skin, coat and trousers.
const PEOPLE = [
  { x: -4, z: 4.6, way: -1, skin: 0x8d5a3b, coat: 0x3b4753, legs: 0x22282e },
  { x: -6, z: 2, way: 1, skin: 0xc98f67, coat: 0xeae9e4, legs: 0x4c5a68 },
  { x: -3.8, z: 0.1, way: 1, skin: 0x6e4530, coat: 0x7b5b3a, legs: 0x2a3036 },
  { x: -5.8, z: -2.4, way: -1, skin: 0xe0ae86, coat: 0x22282e, legs: 0x87919a },
  { x: -4.3, z: -4.6, way: 1, skin: 0xa56f4b, coat: 0xc9a66b, legs: 0x3b4753 },
]
const FRAME = { wide: 1.15, high: 2.35 }

// Pedestrian detection: people cross a street, and the detector frames them one by one.
export function pedestrians({ scene, cube, add, put, paint, write, sheet, faceAisle }, D) {
  put(0.2, 5.4, 15, 0xd9dad5, -8.6, 2.8, D)
  put(5.6, 0.02, 14, 0x515a62, -5, 0.012, D)
  for (let z = D - 6.3; z < D + 7; z += 1.4) put(5, 0.012, 0.7, LIGHT, -5, 0.026, z)
  const tag = paint(320, 80, (g, w, h) => {
    g.fillStyle = '#c9a66b'
    g.fillRect(0, 0, w, h)
    g.fillStyle = '#14171a'
    write(g, 'person', w / 2, h / 2 + 2, 74, w * 0.9)
  })
  const hot = new T.MeshBasicMaterial({ color: BRASS })
  const ball = new T.SphereGeometry(0.2, 18, 14)
  const torso = new T.CapsuleGeometry(0.25, 0.5, 4, 14)
  const limb = new T.CapsuleGeometry(0.1, 0.62, 3, 10)

  const people = PEOPLE.map(({ x, z, way, skin, coat, legs }, n) => {
    const body = new T.Group()
    body.position.set(x, 0, D + z)
    body.scale.setScalar((0.94 + ((n * 37) % 5) * 0.03) * 1.15)
    scene.add(body)
    function part(shape, color, y, parent = body) {
      const mesh = add(new T.Mesh(shape, lambert(color)), 0, y, 0, parent)
      mesh.castShadow = true
      return mesh
    }
    part(ball, skin, 1.72)
    part(torso, coat, 1.2)
    part(ball, 0x17191b, 1.78).scale.set(1.04, 0.8, 1.04)
    // Limbs swing from the hip or the shoulder.
    function swinging(side, top, color, drop) {
      const joint = add(new T.Group(), side, top, 0, body)
      return { joint, mesh: part(limb, color, drop, joint) }
    }
    const strides = [-0.12, 0.12].map((side) => swinging(side, 0.92, legs, -0.44).joint)
    const arms = [-0.33, 0.33].map((side) => {
      const { joint, mesh } = swinging(side, 1.48, coat, -0.34)
      mesh.scale.set(0.75, 0.8, 0.75)
      return joint
    })

    const frame = new T.Group()
    scene.add(frame)
    const { wide, high } = FRAME
    for (const [w, h, y, along] of [
      [wide, 0.07, high / 2, 0],
      [wide, 0.07, -high / 2, 0],
      [0.07, high, 0, wide / 2],
      [0.07, high, 0, -wide / 2],
    ])
      add(new T.Mesh(cube, hot), 0, y, along, frame).scale.set(0.05, h, w)
    faceAisle(sheet(1.15, 0.29, tag, 0.03, high / 2 + 0.16, 0, frame, true))
    return { body, frame, strides, arms, x, z: D + z, way }
  })

  return {
    view: [[6.4, 3.9], [-5, 1.6, D + 0.2], [6, 3.8], [-5, 1.6, D - 0.2]],
    move(k, near) {
      people.forEach(({ body, frame, strides, arms, x, z, way }, n) => {
        const now = z + way * (near - 0.5) * 2.2
        const swing = Math.sin(now * 4.2) * 0.5
        body.position.z = now
        body.rotation.y = way > 0 ? 0 : Math.PI
        strides[0].rotation.x = swing
        strides[1].rotation.x = -swing
        arms[0].rotation.x = -swing * 0.8
        arms[1].rotation.x = swing * 0.8
        const found = ramp(0.08 + n * 0.12, 0.2 + n * 0.12, k)
        frame.visible = found > 0 && near < 1.4
        frame.scale.setScalar((mix(1.7, 1, found) * body.scale.x) / 1.06)
        frame.position.set(x + 0.55, 1.12 * body.scale.x, now)
      })
    },
  }
}
