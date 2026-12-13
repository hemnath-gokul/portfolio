import { ramp } from '../../route'
import { BRASS, DARK, LIGHT, SLATE } from '../materials'

// Home Loan EMI: a house, and a repayment chart that grows with the years.
export function loan({ box, put, plaque }, L) {
  put(5, 0.3, 11, DARK, -5, 0.3, L)
  put(3.2, 2.8, 3.8, LIGHT, -5, 1.85, L + 2.35)
  for (const side of [-1, 1]) {
    const slope = box(3.7, 0.22, 3, SLATE, -5, 4.05, L + 2.35 + side * 1.14)
    slope.rotation.x = side * 0.62
  }
  put(0.15, 1.9, 1, DARK, -3.36, 1.4, L + 3.15)
  put(0.15, 1.1, 1.3, 0x5f7484, -3.36, 2.05, L + 1.44)
  put(0.2, 1.1, 0.06, LIGHT, -3.27, 2.05, L + 1.44)
  put(0.2, 0.06, 1.3, LIGHT, -3.27, 2.05, L + 1.44)
  const bars = Array.from({ length: 8 }, (_, n) =>
    box(1.45, 1, 0.4, n === 7 ? BRASS : 0x566675, -4.5, 1, L - 0.95 - n * 0.52),
  )
  plaque(L, 'HOME LOAN EMI', 6)

  return {
    view: [[5, 3.85], [-4.5, 3.2, L], [4.4, 3.75], [-4.5, 3.2, L]],
    move(k) {
      bars.forEach((bar, n) => {
        const high = 0.4 + (n + 1) * 0.48 * ramp(n * 0.065, 0.5 + n * 0.065, k)
        bar.scale.y = high
        bar.position.y = 0.45 + high / 2
      })
    },
  }
}
