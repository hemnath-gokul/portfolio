import * as T from 'three'
import { PROFILE } from '../../utils/constants'
import { LIGHT } from './materials'

// Clean architectural geometric block glyphs in normalized [0..w, 0..1] space.
const S = 0.21
const GLYPHS = {
  H: {
    w: 0.78,
    pts: [[0, 0], [S, 0], [S, 0.41], [0.78 - S, 0.41], [0.78 - S, 0], [0.78, 0], [0.78, 1], [0.78 - S, 1], [0.78 - S, 0.59], [S, 0.59], [S, 1], [0, 1]],
  },
  E: {
    w: 0.72,
    pts: [[0, 0], [0.72, 0], [0.72, S], [S, S], [S, 0.41], [0.62, 0.41], [0.62, 0.59], [S, 0.59], [S, 1 - S], [0.72, 1 - S], [0.72, 1], [0, 1]],
  },
  M: {
    w: 0.96,
    pts: [[0, 0], [S, 0], [S, 0.66], [0.48, 0.16], [0.96 - S, 0.66], [0.96 - S, 0], [0.96, 0], [0.96, 1], [0.96 - S, 1], [0.48, 0.44], [S, 1], [0, 1]],
  },
  N: {
    w: 0.78,
    pts: [[0, 0], [S, 0], [S, 0.65], [0.78 - S, 0], [0.78, 0], [0.78, 1], [0.78 - S, 1], [0.78 - S, 0.35], [S, 1], [0, 1]],
  },
  A: {
    w: 0.84,
    pts: [[0, 0], [S + 0.02, 0], [S + 0.07, 0.25], [0.84 - S - 0.07, 0.25], [0.84 - S - 0.02, 0], [0.84, 0], [0.54, 1], [0.3, 1]],
    hole: [[0.3, 0.42], [0.54, 0.42], [0.42, 0.76]],
  },
  T: {
    w: 0.76,
    pts: [[0.38 - S / 2, 0], [0.38 + S / 2, 0], [0.38 + S / 2, 1 - S], [0.76, 1 - S], [0.76, 1], [0, 1], [0, 1 - S], [0.38 - S / 2, 1 - S]],
  },
}

// Builds extruded 3D BufferGeometry directly from straight-edged polygon contours + holes,
// avoiding Three's curve/ExtrudeGeometry hierarchy to keep the bundle within budget.
function extrudeLetters(word, height, gap, depth) {
  const letters = [...word].map((ch) => GLYPHS[ch] ?? GLYPHS.H)
  const totalWidth = letters.reduce((acc, g) => acc + g.w * height, 0) + Math.max(0, letters.length - 1) * gap
  let cursor = -totalWidth / 2

  const positions = []
  const normals = []
  const pushTri = (a, b, c, nx, ny, nz) => {
    positions.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2])
    normals.push(nx, ny, nz, nx, ny, nz, nx, ny, nz)
  }

  for (const { w, pts, hole } of letters) {
    const outer = pts.map(([x, y]) => new T.Vector2(cursor + x * height, y * height))
    if (T.ShapeUtils.isClockWise(outer)) outer.reverse()
    const holes = []
    if (hole) {
      const h = hole.map(([x, y]) => new T.Vector2(cursor + x * height, y * height))
      if (!T.ShapeUtils.isClockWise(h)) h.reverse()
      holes.push(h)
    }

    const combined = [...outer, ...holes.flat()]
    const faces = T.ShapeUtils.triangulateShape(outer, holes)
    for (const [i0, i1, i2] of faces) {
      const p0 = combined[i0]
      const p1 = combined[i1]
      const p2 = combined[i2]
      pushTri([p0.x, p0.y, depth], [p1.x, p1.y, depth], [p2.x, p2.y, depth], 0, 0, 1)
      pushTri([p0.x, p0.y, 0], [p2.x, p2.y, 0], [p1.x, p1.y, 0], 0, 0, -1)
    }

    for (const ring of [outer, ...holes]) {
      for (let i = 0; i < ring.length; i++) {
        const a = ring[i]
        const b = ring[(i + 1) % ring.length]
        const dx = b.x - a.x
        const dy = b.y - a.y
        const len = Math.hypot(dx, dy) || 1
        // Outer is CCW so outward normal is (dy, -dx); hole is CW so outward-into-hole is also (dy, -dx).
        const nx = dy / len
        const ny = -dx / len
        pushTri([a.x, a.y, 0], [b.x, b.y, 0], [b.x, b.y, depth], nx, ny, 0)
        pushTri([a.x, a.y, 0], [b.x, b.y, depth], [a.x, a.y, depth], nx, ny, 0)
      }
    }

    cursor += w * height + gap
  }

  const geom = new T.BufferGeometry()
  geom.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  geom.setAttribute('normal', new T.Float32BufferAttribute(normals, 3))
  return geom
}

// Extruded roofline HEMNATH lettering + planar mirrored reflection copy for wet plaza puddles.
export function createLettering({ scene, track, surface, quality }) {
  const word = PROFILE.name.split(' ')[0].toUpperCase()
  const geom = track(extrudeLetters(word, 2.05, 0.34, 0.52))
  const instFinish = new Float32Array([0.1, 0.0, 0.28, 0.4])
  geom.setAttribute('finish', new T.InstancedBufferAttribute(instFinish, 4))

  const matrix = new T.Matrix4().makeTranslation(0, 9.95, 0.14)
  const tint = new T.Color(LIGHT)

  const main = new T.InstancedMesh(geom, surface.architectural, 1)
  main.setMatrixAt(0, matrix)
  main.setColorAt(0, tint)
  main.castShadow = quality.shadows
  main.receiveShadow = true
  main.frustumCulled = false
  scene.add(main)

  let reflection = null
  if (quality.reflections) {
    reflection = new T.InstancedMesh(geom, surface.reflection, 1)
    reflection.setMatrixAt(0, matrix)
    reflection.setColorAt(0, tint)
    reflection.scale.y = -1
    reflection.frustumCulled = false
    scene.add(reflection)
  }

  return { main, reflection }
}
