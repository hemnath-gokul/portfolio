import * as T from 'three'
import modelUrl from '../../assets/character/hemnath.glb?url'
import portraitUrl from '../../assets/character/hemnath-800.webp'
import { mix, ramp } from '../route'
import { loadModel } from './glb'
import { BRASS, DARK, LIGHT, lambert } from './materials'

const TALL = 3.8
const PLINTH = 0.95
// The model ends at the knees. Its legs go this far into the plinth, so no cut edge shows.
const SUNK = 0.12

// A statue of the site's owner. If the model can't load, or the visitor asked their browser to
// save data, the photo stands there on a pale stone slab instead.
export function figure({ scene, track, box, later, quality }, x, z) {
  const stand = new T.Group()
  stand.position.set(x, 0, z)
  stand.rotation.y = 0.86
  scene.add(stand)
  const plinth = new T.Group()
  const slab = new T.Group()
  slab.visible = false
  stand.add(plinth, slab)
  box(2.5, 0.25, 2.1, DARK, 0, 0.125, 0, plinth)
  box(1.8, PLINTH - 0.25, 1.35, DARK, 0, (PLINTH + 0.25) / 2, 0, plinth)
  box(1.84, 0.06, 1.39, BRASS, 0, PLINTH - 0.1, 0, plinth)
  box(2.7, 0.3, 0.8, DARK, 0, 0.15, 0, slab)
  box(2.5, 4.2, 0.24, LIGHT, 0, 2.4, 0, slab)
  box(0.08, 4.2, 0.26, BRASS, 1.29, 2.4, 0, slab)

  const turning = new T.Group()
  stand.add(turning)

  async function addModel(ready) {
    const { geometry, map, normalMap } = await loadModel(modelUrl)
    for (const item of [geometry, map, normalMap]) track(item)
    map.anisotropy = quality.anisotropy
    geometry.computeBoundingBox()
    const { min, max } = geometry.boundingBox
    const scale = TALL / (max.y - min.y)
    const model = new T.Mesh(geometry, track(lambert(0xffffff, { map, normalMap })))
    model.castShadow = model.receiveShadow = quality.shadows
    model.scale.setScalar(scale)
    model.position.y = PLINTH - SUNK - min.y * scale
    // The model looks along x.
    model.rotation.y = -Math.PI / 2
    if (await ready(model)) turning.add(model)
  }

  async function addPhoto(ready) {
    const map = track(await new T.TextureLoader().loadAsync(portraitUrl))
    map.colorSpace = T.SRGBColorSpace
    map.anisotropy = quality.anisotropy
    const photo = new T.Mesh(
      track(new T.PlaneGeometry(2.26, 3.84)),
      track(lambert(0xffffff, { map, transparent: true })),
    )
    photo.position.set(0, 2.4, 0.13)
    if (!(await ready(photo))) return
    plinth.visible = false
    slab.visible = true
    slab.add(photo)
  }

  later.push((ready) => {
    if (navigator.connection?.saveData) return addPhoto(ready)
    return addModel(ready).catch(() => addPhoto(ready))
  })

  // Turns from a side view to face the visitor as they walk up.
  return (t) => {
    turning.rotation.y = mix(-0.85, 0.2, ramp(0, 0.8, t))
  }
}
