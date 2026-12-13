import * as T from 'three'
import { mix, ramp } from '../../route'
import { BRASS, FINISH, LIGHT, lambert } from '../materials'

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
export function pedestrians({ scene, cube, plane, track, add, put, write, packSign, surface, quality }, D) {
  put(0.2, 5.4, 15, 0xd9dad5, -8.6, 2.8, D, FINISH.concrete)
  put(5.6, 0.02, 14, 0x515a62, -5, 0.012, D, FINISH.slate)
  for (let z = D - 6.3; z < D + 7; z += 1.4) put(5, 0.012, 0.7, LIGHT, -5, 0.026, z, FINISH.paper)

  const matCache = new Map()
  const matOf = (hex) => {
    if (!matCache.has(hex)) matCache.set(hex, track(lambert(hex)))
    return matCache.get(hex)
  }

  const segs = quality.tier === 'low' ? 8 : 16
  const ball = track(new T.SphereGeometry(0.2, segs, Math.max(6, segs - 2)))
  const torso = track(new T.CapsuleGeometry(0.25, 0.5, 3, segs))
  const limb = track(new T.CapsuleGeometry(0.1, 0.62, 2, Math.max(6, segs - 4)))
  const hot = track(new T.MeshBasicMaterial({ color: BRASS }))

  const people = PEOPLE.map(({ x, z, way, skin, coat, legs }, n) => {
    const body = new T.Group()
    body.position.set(x, 0, D + z)
    body.scale.setScalar((0.94 + ((n * 37) % 5) * 0.03) * 1.15)
    scene.add(body)
    function part(shape, color, y, parent = body) {
      const mesh = add(new T.Mesh(shape, matOf(color)), 0, y, 0, parent)
      mesh.castShadow = quality.shadows
      return mesh
    }
    part(ball, skin, 1.72)
    part(torso, coat, 1.2)
    part(ball, 0x17191b, 1.78).scale.set(1.04, 0.8, 1.04)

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

    return { body, strides, arms, x, z: D + z, way }
  })

  // Batch all 20 bounding-box bars (5 people x 4 sides) into 1 InstancedMesh.
  const { wide, high } = FRAME
  const barOffsets = [
    [0.05, 0.07, wide, 0, high / 2, 0],
    [0.05, 0.07, wide, 0, -high / 2, 0],
    [0.05, high, 0.07, 0, 0, wide / 2],
    [0.05, high, 0.07, 0, 0, -wide / 2],
  ]
  const bars = new T.InstancedMesh(cube, hot, people.length * 4)
  bars.frustumCulled = false
  scene.add(bars)

  // Batch the 5 "person" tags into 1 InstancedMesh sharing one atlas slot.
  const tagUv = packSign(320, 80, (g, w, h) => {
    g.fillStyle = '#c9a66b'
    g.fillRect(0, 0, w, h)
    g.fillStyle = '#14171a'
    write(g, 'person', w / 2, h / 2 + 2, 74, w * 0.9)
  })
  let tags = null
  if (tagUv) {
    const tagGeom = track(plane.clone())
    tags = new T.InstancedMesh(tagGeom, surface.sign, people.length)
    const patches = new Float32Array(people.length * 4)
    const finishes = new Float32Array(people.length * 4)
    const white = new T.Color(0xffffff)
    for (let i = 0; i < people.length; i++) {
      tags.setColorAt(i, white)
      patches.set(tagUv, i * 4)
      finishes.set([0, 0, 1, 0], i * 4)
    }
    tagGeom.setAttribute('patch_', new T.InstancedBufferAttribute(patches, 4))
    tagGeom.setAttribute('finish', new T.InstancedBufferAttribute(finishes, 4))
    tags.frustumCulled = false
    scene.add(tags)
  }

  const matrix = new T.Matrix4()
  const quat = new T.Quaternion()
  const faceQuat = new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), Math.PI / 2)
  const zero = new T.Vector3(0, 0, 0)

  return {
    view: [[6.4, 3.9], [-5, 1.6, D + 0.2], [6, 3.8], [-5, 1.6, D - 0.2]],
    move(k, near) {
      people.forEach(({ body, strides, arms, x, z, way }, n) => {
        const now = z + way * (near - 0.5) * 2.2
        const swing = Math.sin(now * 4.2) * 0.5
        body.position.z = now
        body.rotation.y = way > 0 ? 0 : Math.PI
        strides[0].rotation.x = swing
        strides[1].rotation.x = -swing
        arms[0].rotation.x = -swing * 0.8
        arms[1].rotation.x = swing * 0.8

        const found = ramp(0.08 + n * 0.12, 0.2 + n * 0.12, k)
        const visible = found > 0 && near < 1.4
        const s = (mix(1.7, 1, found) * body.scale.x) / 1.06
        const fx = x + 0.55
        const fy = 1.12 * body.scale.x

        barOffsets.forEach(([bw, bh, bd, ox, oy, oz], sideIdx) => {
          const idx = n * 4 + sideIdx
          if (!visible) matrix.compose(zero, quat, zero)
          else matrix.compose(new T.Vector3(fx + ox * s, fy + oy * s, now + oz * s), quat, new T.Vector3(bw * s, bh * s, bd * s))
          bars.setMatrixAt(idx, matrix)
        })

        if (tags) {
          if (!visible) matrix.compose(zero, faceQuat, zero)
          else
            matrix.compose(
              new T.Vector3(fx + 0.03 * s, fy + (high / 2 + 0.16) * s, now),
              faceQuat,
              new T.Vector3(1.15 * s, 0.29 * s, 1),
            )
          tags.setMatrixAt(n, matrix)
        }
      })
      bars.instanceMatrix.needsUpdate = true
      if (tags) tags.instanceMatrix.needsUpdate = true
    },
  }
}
