import * as T from 'three'
import modelUrl from '../../assets/character/hemnath.glb?url'
import { loadModel } from './glb'
import { BRASS, DARK, lambert } from './materials'

export const PLINTH = 0.7

// What the model reflects: a dim room with a large soft lamp in front and a tall strip behind
// each shoulder. The strips draw the bright line that separates a dark suit from the room.
function studio(renderer) {
  const room = new T.Scene()
  room.background = new T.Color(0x30353b)
  const cube = new T.BoxGeometry(1, 1, 1)
  const materials = [
    [0xffffff, 7, [3, 3, 0.1], [2.5, 3, 5]],
    [0xd6e6ff, 16, [0.8, 6, 0.8], [-5, 1.5, -3]],
    [0xffd9a3, 14, [0.8, 6, 0.8], [5, 1.5, -3]],
  ].map(([color, power, size, place]) => {
    const material = new T.MeshBasicMaterial({ color: new T.Color(color).multiplyScalar(power) })
    const lamp = new T.Mesh(cube, material)
    lamp.scale.set(...size)
    lamp.position.set(...place)
    room.add(lamp)
    return material
  })
  const maker = new T.PMREMGenerator(renderer)
  const target = maker.fromScene(room, 0.03)
  for (const item of [maker, cube, ...materials]) item.dispose()
  return target
}

async function load({ track, quality }, renderer) {
  const { geometry, map, normalMap, roughnessMap } = await loadModel(modelUrl)
  for (const item of [geometry, map, normalMap, roughnessMap]) track(item)
  map.anisotropy = quality.anisotropy
  geometry.computeBoundingBox()
  const material = new T.MeshPhysicalMaterial({
    // The rooms are lit for pale concrete. Full white would wash out the shirt and grey the suit.
    color: 0xc6c6c6,
    // Black cloth reflects little. More than this lays a pale haze over the suit.
    specularIntensity: 0.4,
    map,
    normalMap,
    roughnessMap,
    envMap: track(studio(renderer)).texture,
  })
  return { geometry, material: track(material) }
}

// The site's owner, standing on a plinth and looking along z. The model is loaded once for each
// 3D view, however many times it is shown.
const loads = new WeakMap()
export async function owner(kit, renderer, tall) {
  if (!loads.has(kit)) loads.set(kit, load(kit, renderer))
  const { geometry, material } = await loads.get(kit)
  const { min, max } = geometry.boundingBox
  const model = new T.Mesh(geometry, material)
  model.castShadow = model.receiveShadow = kit.quality.shadows
  model.scale.setScalar(tall / (max.y - min.y))
  model.position.y = PLINTH - min.y * model.scale.y
  model.rotation.y = -Math.PI / 2
  return model
}

// A round plinth with a lit ring and a nameplate that faces along z.
export function pedestal({ track, box, paint, sheet, write, quality }, parent, text) {
  const plinth = new T.Group()
  parent.add(plinth)
  const dark = track(lambert(DARK))
  const brass = track(lambert(BRASS))
  const glow = track(new T.MeshBasicMaterial({ color: 0xffc978 }))
  for (const [radius, height, material, y] of [
    [1.75, 0.2, dark, 0.1],
    [1.4, 0.05, glow, 0.225],
    [1.32, PLINTH - 0.25, dark, (PLINTH + 0.25) / 2],
    [1.36, 0.07, brass, PLINTH - 0.05],
  ]) {
    const drum = new T.Mesh(track(new T.CylinderGeometry(radius, radius, height, 48)), material)
    drum.position.y = y
    drum.castShadow = drum.receiveShadow = quality.shadows
    plinth.add(drum)
  }
  const plate = paint(768, 160, (g, w, h) => {
    g.fillStyle = '#c9a66b'
    g.fillRect(0, 0, w, h)
    g.fillStyle = '#14171a'
    write(g, text, w / 2, h / 2 + 5, 92, w * 0.88)
  })
  box(1.5, 0.3, 0.12, brass, 0, 0.44, 1.29, plinth)
  sheet(1.4, 0.292, plate, 0, 0.44, 1.355, plinth)
  return plinth
}
