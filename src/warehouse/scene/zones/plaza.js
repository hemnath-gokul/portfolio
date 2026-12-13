import { PROFILE } from '../../../utils/constants'
import { ramp } from '../../route'
import { BRASS, CONCRETE, DARK, lambert } from '../materials'

const DOOR = 12.6
const HIGH = 6.6
const JOINT = 0x9fa3a1

// The front of the building, and the shutter with the name on it.
export function plaza({ box, put, shell, paint, write, SANS }) {
  for (const s of [-1, 1]) {
    shell(9, 9.6, 0.4, CONCRETE, s * (DOOR / 2 + 4.5), 4.8, 0)
    put(0.35, HIGH + 0.3, 0.7, DARK, s * (DOOR / 2 + 0.1), HIGH / 2, 0.1)
  }
  shell(DOOR, 9.6 - HIGH, 0.4, CONCRETE, 0, HIGH + (9.6 - HIGH) / 2, 0)
  put(31.2, 0.35, 0.7, DARK, 0, 9.7, 0.1)
  put(DOOR + 0.9, 0.5, 0.9, DARK, 0, HIGH + 0.2, 0.15)
  // Joints between the concrete panels.
  for (let x = -14.4; x <= 14.4; x += 2.4)
    if (Math.abs(x) > DOOR / 2 + 0.5) put(0.035, 9.5, 0.02, JOINT, x, 4.75, 0.21)
    else put(0.035, 2.5, 0.02, JOINT, x, HIGH + 1.7, 0.21)
  for (const s of [-1, 1]) {
    for (const y of [3.2, 6.4]) put(8.6, 0.035, 0.02, JOINT, s * (DOOR / 2 + 4.7), y, 0.21)
    put(0.36, 1.1, 0.36, DARK, s * 7.6, 0.55, 2.4)
    put(0.38, 0.08, 0.38, BRASS, s * 7.6, 0.9, 2.4)
    put(0.6, 0.35, 0.5, DARK, s * 8.4, 5.4, 0.45)
  }
  const name = paint(1536, 818, (g, w, h) => {
    g.fillStyle = '#3b4753'
    g.fillRect(0, 0, w, h)
    g.fillStyle = '#f5f5f0'
    const words = PROFILE.name.toUpperCase().split(' ')
    g.font = `600 300px ${SANS}`
    const size = (300 * w * 0.82) / Math.max(...words.map((word) => g.measureText(word).width))
    words.forEach((word, n) =>
      write(g, word, w / 2, h / 2 + (n - (words.length - 1) / 2) * size * 1.04, size, w),
    )
    for (let y = 0; y < h; y += h / 22) {
      g.fillStyle = 'rgba(17,24,32,.3)'
      g.fillRect(0, y, w, 5)
      g.fillStyle = 'rgba(255,255,255,.08)'
      g.fillRect(0, y + 5, w, 3)
    }
  })
  const sides = [0, 1, 2, 3].map(() => lambert(DARK))
  const shutter = box(
    DOOR - 0.3,
    HIGH,
    0.12,
    [...sides, lambert(0xffffff, { map: name }), lambert(BRASS)],
    0,
    HIGH / 2,
    -0.34,
  )
  shutter.castShadow = false

  return ({ at }) => {
    const open = 1 - 0.97 * ramp(0.08, 0.7, at('home'))
    shutter.scale.y = HIGH * open
    shutter.position.y = HIGH * (1 - open / 2)
    name.repeat.y = open
  }
}
