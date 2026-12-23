import * as T from 'three'
import { PROFILE } from '../../utils/constants'
import portraitUrl from '../../assets/character/hemnath-800.webp'
import { PLACES } from '../config'
import { zAt } from '../plan'
import { mix, ramp } from '../route'
import { BRASS, DARK, LIGHT, lambert } from './materials'
import { owner, pedestal } from './owner'

// In front of the press, on the visitor's left, turned to where they stop.
export const STATUE = { x: -3.7, z: zAt(PLACES.press) + 1.7 }
const TURN = 0.98
const TALL = 5.3

// A statue of the site's owner. If the model can't load, or the visitor asked their browser to
// save data, the photo stands there on a pale stone slab instead.
export function figure(kit) {
  const { scene, track, box, later, quality } = kit
  const stand = new T.Group()
  stand.position.set(STATUE.x, 0, STATUE.z)
  stand.rotation.y = TURN
  scene.add(stand)
  const plinth = pedestal(kit, stand, PROFILE.name)
  const slab = new T.Group()
  slab.visible = false
  stand.add(slab)
  box(2.7, 0.3, 0.8, DARK, 0, 0.15, 0, slab)
  box(2.5, 4.2, 0.24, LIGHT, 0, 2.4, 0, slab)
  box(0.08, 4.2, 0.26, BRASS, 1.29, 2.4, 0, slab)

  const turning = new T.Group()
  stand.add(turning)

  async function addModel(ready, renderer) {
    const model = await owner(kit, renderer, TALL)
    if (await ready(model)) turning.add(model)
  }

  async function addPhoto(ready) {
    const map = track(await new T.TextureLoader().loadAsync(portraitUrl))
    map.colorSpace = T.SRGBColorSpace
    map.anisotropy = quality.anisotropy
    const photo = new T.Mesh(
      track(new T.PlaneGeometry(2.26, 3.84)),
      track(lambert(0xc8c8c8, { map, transparent: true })),
    )
    photo.position.set(0, 2.4, 0.13)
    if (!(await ready(photo))) return
    plinth.visible = false
    slab.visible = true
    slab.add(photo)
  }

  later.push((ready, renderer) => {
    if (navigator.connection?.saveData) return addPhoto(ready)
    return addModel(ready, renderer).catch(() => addPhoto(ready))
  })

  // Turns to face the visitor as they walk up, and a little further while they read.
  return (arrival, t) => {
    turning.rotation.y = mix(-1.1, -0.2, ramp(0.35, 1, arrival)) + 0.35 * ramp(0, 0.8, t)
  }
}
