import { ZONES } from '../../config'
import { ramp } from '../../route'
import { END } from '../building'
import { CONCRETE, DARK, LIGHT } from '../materials'

const WIDE = 8
const HIGH = 5.4

// The door to the terrace, and the truck outside.
export function terrace({ box, put, shell, paint, write, sheet }) {
  for (const s of [-1, 1]) {
    shell(5.5, 9, 0.4, LIGHT, s * (WIDE / 2 + 2.75), 4.5, END)
    put(0.3, HIGH, 0.6, DARK, s * (WIDE / 2 + 0.1), HIGH / 2, END + 0.1)
  }
  shell(WIDE, 9 - HIGH, 0.4, LIGHT, 0, HIGH + (9 - HIGH) / 2, END)
  put(WIDE + 0.8, 0.4, 0.8, DARK, 0, HIGH + 0.15, END + 0.1)
  const sign = paint(1200, 200, (g, w, h) => {
    g.fillStyle = '#14171a'
    write(g, ZONES.at(-1).zone.toUpperCase(), w / 2, h / 2 + 8, 190, w * 0.9)
  })
  sheet(6, 1, sign, 0, HIGH + 1.5, END + 0.22)
  const door = box(WIDE, HIGH, 0.1, CONCRETE, 0, HIGH / 2, END + 0.3)
  door.castShadow = false

  put(3.6, 3.6, 0.1, DARK, 0, 2.5, END - 9)
  put(4, 0.25, 9, DARK, 0, 0.62, END - 13)
  for (const s of [-1, 1]) {
    put(0.2, 3.9, 9, LIGHT, s * 1.9, 2.6, END - 9.5)
    put(1.8, 3.8, 0.12, LIGHT, s * 2.85, 2.6, END - 5)
    put(0.4, 1, 1, DARK, s * 1.5, 0.5, END - 7)
  }
  put(4, 0.2, 9, LIGHT, 0, 4.6, END - 9.5)
  for (const [x, w, h] of [
    [-26, 12, 9],
    [-13, 9, 6],
    [15, 12, 7],
    [29, 10, 11],
  ])
    put(w, h, 8, 0xb4b9b9, x, h / 2, END - 44)

  return ({ id, u, at }) => {
    const open = id === 'contact' ? 1 : at('journey') === 1 ? ramp(0.3, 1, u) : 0
    door.position.y = HIGH / 2 + open * (HIGH - 0.2)
  }
}
