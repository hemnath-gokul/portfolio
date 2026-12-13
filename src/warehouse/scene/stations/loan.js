import * as T from 'three'
import { ramp } from '../../route'
import { BRASS, DARK, FINISH, LIGHT, SLATE } from '../materials'

// Home Loan EMI: a house, and a repayment chart that grows with the years in 1 instanced draw call.
export function loan({ scene, cube, track, box, put, plaque, surface, quality }, L) {
  put(5, 0.3, 11, DARK, -5, 0.3, L, FINISH.slate)
  put(3.2, 2.8, 3.8, LIGHT, -5, 1.85, L + 2.35, FINISH.concrete)
  for (const side of [-1, 1]) {
    const slope = box(3.7, 0.22, 3, SLATE, -5, 4.05, L + 2.35 + side * 1.14)
    slope.rotation.x = side * 0.62
  }
  put(0.15, 1.9, 1, DARK, -3.36, 1.4, L + 3.15, FINISH.slate)
  put(0.15, 1.1, 1.3, 0x5f7484, -3.36, 2.05, L + 1.44, FINISH.metal)
  put(0.2, 1.1, 0.06, LIGHT, -3.27, 2.05, L + 1.44, FINISH.paper)
  put(0.2, 0.06, 1.3, LIGHT, -3.27, 2.05, L + 1.44, FINISH.paper)

  const barGeom = track(cube.clone())
  const bars = new T.InstancedMesh(barGeom, surface.architectural, 8)
  const finishes = new Float32Array(8 * 4)
  const tint = new T.Color()
  for (let n = 0; n < 8; n++) {
    bars.setColorAt(n, tint.set(n === 7 ? BRASS : 0x8fa3b5))
    finishes.set(n === 7 ? [0.15, 0, 0.2, 0.85] : [0.2, 0, 0.14, 0.35], n * 4)
  }
  barGeom.setAttribute('finish', new T.InstancedBufferAttribute(finishes, 4))
  bars.castShadow = quality.shadows
  bars.receiveShadow = true
  bars.frustumCulled = false
  scene.add(bars)

  plaque(L, 'HOME LOAN EMI', 6)

  const matrix = new T.Matrix4()
  const quat = new T.Quaternion()

  return {
    view: [[5, 3.85], [-4.5, 3.2, L], [4.4, 3.75], [-4.5, 3.2, L]],
    move(k) {
      for (let n = 0; n < 8; n++) {
        const high = 0.4 + (n + 1) * 0.48 * ramp(n * 0.065, 0.5 + n * 0.065, k)
        matrix.compose(
          new T.Vector3(-4.5, 0.45 + high / 2, L - 0.95 - n * 0.52),
          quat,
          new T.Vector3(1.45, high, 0.4),
        )
        bars.setMatrixAt(n, matrix)
      }
      bars.instanceMatrix.needsUpdate = true
    },
  }
}
