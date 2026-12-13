import { ZONES } from '../../config'
import { ramp } from '../../route'
import { END } from '../building'
import { BRASS, CONCRETE, DARK, FINISH, LIGHT, SLATE } from '../materials'

const WIDE = 8
const HIGH = 5.4

// The dispatch door lifting onto the open-sky terrace and parcel handover plinth.
export function terrace({ box, put, shell, write, atlasSign }) {
  for (const s of [-1, 1]) {
    shell(5.5, 9, 0.4, LIGHT, s * (WIDE / 2 + 2.75), 4.5, END, FINISH.concrete)
    put(0.3, HIGH, 0.6, DARK, s * (WIDE / 2 + 0.1), HIGH / 2, END + 0.1, FINISH.slate)
  }
  shell(WIDE, 9 - HIGH, 0.4, LIGHT, 0, HIGH + (9 - HIGH) / 2, END, FINISH.concrete)
  put(WIDE + 0.8, 0.4, 0.8, DARK, 0, HIGH + 0.15, END + 0.1, FINISH.slate)

  atlasSign(
    6,
    1,
    1200,
    200,
    (g, w, h) => {
      g.fillStyle = '#14171a'
      write(g, ZONES.at(-1).zone.toUpperCase(), w / 2, h / 2 + 8, 190, w * 0.9)
    },
    0,
    HIGH + 1.5,
    END + 0.22,
    { lit: false },
  )

  const door = box(WIDE, HIGH, 0.12, CONCRETE, 0, HIGH / 2, END + 0.3)
  door.castShadow = false

  // Architectural parcel-handover plinth on the open terrace.
  put(3.2, 0.72, 3.2, SLATE, 0, 0.36, END - 8.5, FINISH.slate)
  put(3.32, 0.08, 3.32, BRASS, 0, 0.74, END - 8.5, FINISH.brass)

  // Distant architectural monoliths silhouetted against the terrace horizon.
  for (const [x, w, h] of [
    [-26, 12, 9],
    [-13, 9, 6],
    [15, 12, 7],
    [29, 10, 11],
  ])
    put(w, h, 8, 0x8e969c, x, h / 2, END - 44, FINISH.concrete)

  return ({ id, u, at }) => {
    const open = id === 'contact' ? 1 : at('journey') === 1 ? ramp(0.3, 1, u) : 0
    door.position.y = HIGH / 2 + open * (HIGH - 0.2)
  }
}
