import * as T from 'three'
import { SKILLS } from '../../../utils/constants'
import { SHELVES } from '../../config'
import { zAt } from '../../plan'
import { BRASS, CRATES, DARK, FINISH, SLATE } from '../materials'

// Skills hall: one architectural bay for each group of skills. The bay in front of the
// visitor illuminates while inactive bays dim slightly.
export function skills({ scene, cube, plane, track, put, write, packSign, surface, quality }) {
  function rack(x, z, wide, fill, levels = [1, 2.75, 4.5]) {
    for (const s of [-1, 1])
      for (const d of [-0.6, 0.6]) put(0.12, 6, 0.12, DARK, x + d, 3, z + (s * wide) / 2, FINISH.slate)
    for (const y of levels) {
      put(1.4, 0.1, wide, SLATE, x, y, z, FINISH.slate)
      for (const d of [-0.66, 0.66]) put(0.08, 0.2, wide, DARK, x + d, y - 0.05, z, FINISH.slate)
    }
    levels.forEach((y, n) => {
      for (let k = 0; k < fill[n]; k++) {
        const r = Math.abs(Math.sin(z * 7.1 + x * 3.3 + n * 5.7 + k * 2.9))
        const size = (wide / fill[n]) * (0.62 + r * 0.26)
        const h = 0.65 + r * 0.7
        const color = CRATES[(k + n + Math.round(r * 9)) % 4]
        put(1.05, h, size, color, x, y + 0.05 + h / 2, z + ((k + 0.5 - fill[n] / 2) * wide) / fill[n], FINISH.paper)
      }
    })
  }

  const places = SHELVES.map(zAt)
  const boxSpecs = []
  const signSpecs = []
  const boardSpecs = []
  const stripSpecs = []

  SKILLS.forEach(({ category, items }, n) => {
    const z = places[n]
    rack(-4.7, z, 5.8, [0, 0, 0])

    items.forEach((skill, k) => {
      const tint = CRATES[(k + n) % 4]
      const y = 1.7 + Math.floor(k / 2) * 1.75
      const along = z + (k % 2 ? -1.37 : 1.37)
      boxSpecs.push({ bay: n, tint, x: -4.6, y, z: along })

      const uvRect = packSign(640, 320, (g, w, h) => {
        g.fillStyle = '#' + tint.toString(16).padStart(6, '0')
        g.fillRect(0, 0, w, h)
        g.fillStyle = 'rgba(255,255,255,.3)'
        g.fillRect(0, 0, w, 26)
        g.fillStyle = '#14171a'
        const words = skill.split(/(?<=,|and) /)
        if (words.length > 1 && skill.length > 14) {
          write(g, words[0], w / 2, h * 0.36, 118, w * 0.88)
          write(g, words[1], w / 2, h * 0.73, 118, w * 0.88)
        } else write(g, skill, w / 2, h * 0.55, 140, w * 0.88)
      })
      if (uvRect) signSpecs.push({ bay: n, x: -4.02, y, z: along, w: 2.6, h: 1.3, lit: 0, uvRect })
    })

    boardSpecs.push({ bay: n, x: -3.95, y: 6.55, z })
    const titleUv = packSign(1000, 160, (g, w, h) => {
      g.fillStyle = '#fff'
      write(g, category, w / 2, h / 2 + 8, 130, w * 0.94)
    })
    if (titleUv) signSpecs.push({ bay: n, x: -3.86, y: 6.55, z, w: 5, h: 0.8, lit: 0, uvRect: titleUv })
    stripSpecs.push({ bay: n, x: -3.2, y: 0.012, z })
  })

  for (const z of places) rack(6.6, z + 3, 5.8, [4, 3, 4])

  const matrix = new T.Matrix4()
  const quat = new T.Quaternion()
  const faceQuat = new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), Math.PI / 2)
  const color = new T.Color()

  // 1. Skill crates (1 draw call)
  const boxGeom = track(cube.clone())
  const skillBoxes = new T.InstancedMesh(boxGeom, surface.architectural, boxSpecs.length)
  const boxFinishes = new Float32Array(boxSpecs.length * 4)
  boxSpecs.forEach(({ tint, x, y, z }, i) => {
    matrix.compose(new T.Vector3(x, y, z), quat, new T.Vector3(1.15, 1.3, 2.6))
    skillBoxes.setMatrixAt(i, matrix)
    skillBoxes.setColorAt(i, color.set(tint))
    boxFinishes.set(FINISH.paper, i * 4)
  })
  boxGeom.setAttribute('finish', new T.InstancedBufferAttribute(boxFinishes, 4))
  skillBoxes.castShadow = quality.shadows
  skillBoxes.receiveShadow = true
  skillBoxes.frustumCulled = false
  scene.add(skillBoxes)

  // 2. Skill front labels + bay titles (1 draw call)
  const signGeom = track(plane.clone())
  const skillSigns = new T.InstancedMesh(signGeom, surface.sign, signSpecs.length)
  const patches = new Float32Array(signSpecs.length * 4)
  const signFinishes = new Float32Array(signSpecs.length * 4)
  signSpecs.forEach(({ x, y, z, w, h, lit, uvRect }, i) => {
    matrix.compose(new T.Vector3(x, y, z), faceQuat, new T.Vector3(w, h, 1))
    skillSigns.setMatrixAt(i, matrix)
    skillSigns.setColorAt(i, color.setScalar(1))
    patches.set(uvRect, i * 4)
    signFinishes.set([0, 0, lit, 0], i * 4)
  })
  signGeom.setAttribute('patch_', new T.InstancedBufferAttribute(patches, 4))
  signGeom.setAttribute('finish', new T.InstancedBufferAttribute(signFinishes, 4))
  skillSigns.frustumCulled = false
  scene.add(skillSigns)

  // 3. Header backing boards (1 draw call)
  const boardGeom = track(cube.clone())
  const skillBoards = new T.InstancedMesh(boardGeom, surface.architectural, boardSpecs.length)
  const boardFinishes = new Float32Array(boardSpecs.length * 4)
  boardSpecs.forEach(({ x, y, z }, i) => {
    matrix.compose(new T.Vector3(x, y, z), quat, new T.Vector3(0.16, 0.85, 5.2))
    skillBoards.setMatrixAt(i, matrix)
    skillBoards.setColorAt(i, color.set(DARK))
    boardFinishes.set(FINISH.slate, i * 4)
  })
  boardGeom.setAttribute('finish', new T.InstancedBufferAttribute(boardFinishes, 4))
  skillBoards.frustumCulled = false
  scene.add(skillBoards)

  // 4. Floor highlight strips (1 draw call)
  const stripGeom = track(cube.clone())
  const skillStrips = new T.InstancedMesh(stripGeom, surface.architectural, stripSpecs.length)
  const stripFinishes = new Float32Array(stripSpecs.length * 4)
  stripSpecs.forEach(({ x, y, z }, i) => {
    matrix.compose(new T.Vector3(x, y, z), quat, new T.Vector3(0, 0, 0))
    skillStrips.setMatrixAt(i, matrix)
    skillStrips.setColorAt(i, color.set(BRASS))
    stripFinishes.set(FINISH.brass, i * 4)
  })
  stripGeom.setAttribute('finish', new T.InstancedBufferAttribute(stripFinishes, 4))
  skillStrips.frustumCulled = false
  scene.add(skillStrips)

  let lastFacing = -2
  return ({ id, t }) => {
    const facing = id === 'expertise' ? Math.round(t * (SKILLS.length - 1)) : -1
    if (facing === lastFacing) return
    lastFacing = facing

    boxSpecs.forEach(({ bay, tint }, i) => {
      skillBoxes.setColorAt(i, color.set(tint).multiplyScalar(bay === facing ? 1 : 0.78))
    })
    skillBoxes.instanceColor.needsUpdate = true

    signSpecs.forEach(({ bay }, i) => {
      skillSigns.setColorAt(i, color.setScalar(bay === facing ? 1 : 0.78))
    })
    skillSigns.instanceColor.needsUpdate = true

    boardSpecs.forEach((_, i) => {
      skillBoards.setColorAt(i, color.set(i === facing ? 0x7a5c2c : DARK))
    })
    skillBoards.instanceColor.needsUpdate = true

    stripSpecs.forEach(({ x, y, z }, i) => {
      matrix.compose(
        new T.Vector3(x, y, z),
        quat,
        i === facing ? new T.Vector3(0.5, 0.02, 5.6) : new T.Vector3(0, 0, 0),
      )
      skillStrips.setMatrixAt(i, matrix)
    })
    skillStrips.instanceMatrix.needsUpdate = true
  }
}
