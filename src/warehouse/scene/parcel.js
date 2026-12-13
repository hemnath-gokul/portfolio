import * as T from 'three'
import { EMAIL, PROFILE } from '../../utils/constants'
import { END } from './building'
import { BRASS, DARK, FINISH, SLATE } from './materials'

// Architectural brass-inlaid guide channel connecting the plaza approach to the terrace.
export function conveyor({ put }) {
  const from = 17.2
  const to = END + 5
  const length = from - to
  const middle = (from + to) / 2
  put(1.25, 0.08, length, DARK, 0, 0.7, middle, FINISH.slate)
  for (const x of [-0.66, 0.66]) put(0.07, 0.14, length, SLATE, x, 0.73, middle, FINISH.slate)
  for (const x of [-0.62, 0.62]) put(0.03, 0.02, length, BRASS, x, 0.81, middle, FINISH.brass)
  for (let z = from - 1; z > to; z -= 4)
    for (const x of [-0.62, 0.62]) put(0.08, 0.66, 0.08, DARK, x, 0.33, z, FINISH.slate)
}

// The parcel you follow. Its labels appear once the press in the entrance hall has stamped it.
export function parcel({ scene, box, paint, write, sheet, faceAisle, MONO }) {
  const group = new T.Group()
  scene.add(group)
  box(1.15, 0.95, 1.15, BRASS, 0, 1.255, 0, group)
  box(1.16, 0.955, 0.16, 0xe8d8b4, 0, 1.255, 0, group)
  const label = paint(512, 340, (g, w, h) => {
    g.fillStyle = '#fff'
    g.fillRect(0, 0, w, h)
    g.fillStyle = '#14171a'
    write(g, PROFILE.name, w / 2, 62, 84, w * 0.9)
    write(g, EMAIL, w / 2, 150, 60, w * 0.9, MONO, 400)
    for (let x = 40, n = 7; x < w - 44; n = (n * 13 + 5) % 17) {
      g.fillRect(x, 208, 3 + (n % 6), 100)
      x += 8 + (n % 9)
    }
  })
  const front = sheet(1, 0.664, label, 0, 1.28, 0.59, group)
  const top = sheet(1, 0.664, label, 0, 1.742, 0, group)
  top.rotation.x = -Math.PI / 2
  const labels = [front, top, faceAisle(sheet(1, 0.664, label, 0.59, 1.28, 0, group))]
  return {
    group,
    move({ at }) {
      for (const sticker of labels) sticker.visible = at('about') > 0.55
    },
  }
}
