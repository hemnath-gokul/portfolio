import * as T from 'three'
import { ramp } from '../../route'
import { BRASS, DARK, LIGHT, SLATE } from '../materials'

// Student Management System: filing drawers slide out as each record is selected.
export function student({ scene, box, put, plaque }, S) {
  const drawers = []
  for (let k = 0; k < 3; k++) {
    const z = S + (1 - k) * 2.75
    put(2.24, 4.3, 2.7, SLATE, -5.6, 2.2, z)
    for (let j = 0; j < 4; j++) {
      const drawer = new T.Group()
      drawer.position.set(-5.6, 0.66 + j * 1.03, z)
      scene.add(drawer)
      box(2.4, 0.94, 2.56, j === 2 ? BRASS : LIGHT, 0, 0, 0, drawer)
      box(0.18, 0.15, 0.78, DARK, 1.24, 0, 0, drawer)
      for (let f = 0; f < 4; f++) box(0.06, 0.7, 2, 0xd8c8a4, -0.6 + f * 0.4, 0.22, 0, drawer)
      drawers.push(drawer)
    }
  }
  plaque(S, 'STUDENT RECORDS')

  return {
    view: [[5, 3.85], [-4.5, 3.2, S], [4.4, 3.75], [-4.5, 3.2, S]],
    move(k) {
      drawers.forEach((drawer, n) => {
        drawer.position.x = -5.6 + 1.75 * ramp(0.72, 0, Math.abs(n - k * 11))
      })
    },
  }
}
