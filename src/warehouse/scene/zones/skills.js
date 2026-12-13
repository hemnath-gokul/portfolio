import * as T from 'three'
import { SKILLS } from '../../../utils/constants'
import { SHELVES } from '../../config'
import { zAt } from '../../plan'
import { BRASS, CRATES, DARK, lambert } from '../materials'

// Skills hall: one bay of shelves for each group of skills. The bay in front of the visitor
// lights up.
export function skills({ add, box, put, paint, write, sheet, faceAisle }) {
  function rack(x, z, wide, fill, levels = [1, 2.75, 4.5]) {
    for (const s of [-1, 1])
      for (const d of [-0.6, 0.6]) put(0.12, 6, 0.12, DARK, x + d, 3, z + (s * wide) / 2)
    for (const y of levels) {
      put(1.4, 0.1, wide, 0x4a5560, x, y, z)
      for (const d of [-0.66, 0.66]) put(0.08, 0.2, wide, DARK, x + d, y - 0.05, z)
    }
    levels.forEach((y, n) => {
      for (let k = 0; k < fill[n]; k++) {
        const r = Math.abs(Math.sin(z * 7.1 + x * 3.3 + n * 5.7 + k * 2.9))
        const size = (wide / fill[n]) * (0.62 + r * 0.26)
        const h = 0.65 + r * 0.7
        const color = CRATES[(k + n + Math.round(r * 9)) % 4]
        put(1.05, h, size, color, x, y + 0.05 + h / 2, z + ((k + 0.5 - fill[n] / 2) * wide) / fill[n])
      }
    })
  }

  const square = new T.PlaneGeometry(1, 1)
  const places = SHELVES.map(zAt)
  const bays = SKILLS.map(({ category, items }, n) => {
    const z = places[n]
    rack(-4.7, z, 5.8, [0, 0, 0])
    const boxes = items.map((skill, k) => {
      const tint = CRATES[(k + n) % 4]
      const plain = lambert(tint)
      const map = paint(640, 320, (g, w, h) => {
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
      const face = lambert(0xffffff, { map })
      const y = 1.7 + Math.floor(k / 2) * 1.75
      const along = z + (k % 2 ? -1.37 : 1.37)
      box(1.15, 1.3, 2.6, plain, -4.6, y, along)
      const front = faceAisle(add(new T.Mesh(square, face), -4.02, y, along))
      front.scale.set(2.6, 1.3, 1)
      front.receiveShadow = true
      return { face, plain, tint }
    })
    const board = lambert(DARK)
    box(0.16, 0.85, 5.2, board, -3.95, 6.55, z).castShadow = false
    const title = paint(1000, 160, (g, w, h) => {
      g.fillStyle = '#fff'
      write(g, category, w / 2, h / 2 + 8, 130, w * 0.94)
    })
    faceAisle(sheet(5, 0.8, title, -3.86, 6.55, z))
    const strip = box(0.5, 0.02, 5.6, lambert(BRASS), -3.2, 0.012, z)
    strip.castShadow = false
    return { boxes, board, strip }
  })
  for (const z of places) rack(6.6, z + 3, 5.8, [4, 3, 4])

  return ({ id, t }) => {
    const facing = id === 'expertise' ? Math.round(t * (bays.length - 1)) : -1
    bays.forEach(({ boxes, board, strip }, n) => {
      const on = n === facing
      board.color.set(on ? 0x7a5c2c : DARK)
      strip.visible = on
      for (const { face, plain, tint } of boxes) {
        face.color.setScalar(on ? 1 : 0.8)
        plain.color.set(tint).multiplyScalar(on ? 1 : 0.8)
      }
    })
  }
}
