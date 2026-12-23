// Turns a large exported figure (GLB, one mesh with color, normal and roughness textures) into the small
// file that src/warehouse/scene/glb.js reads. The tools are only needed here, so install them for
// the one run instead of adding them to the project:
//
//   npm install --no-save @gltf-transform/core@4 @gltf-transform/functions@4 @gltf-transform/extensions@4 meshoptimizer sharp
//   node --max-old-space-size=12000 scripts/shrink-model.mjs "path/to/original.glb" src/assets/character/hemnath.glb
import { statSync } from 'node:fs'
import { NodeIO } from '@gltf-transform/core'
import { ALL_EXTENSIONS } from '@gltf-transform/extensions'
import { dedup, meshopt, prune, simplify, textureCompress, weld } from '@gltf-transform/functions'
import { MeshoptDecoder, MeshoptEncoder, MeshoptSimplifier } from 'meshoptimizer'
import sharp from 'sharp'
import { addLegs } from './legs.mjs'

const TRIANGLES = 36000
const COLOR_SIZE = 1536
const NORMAL_SIZE = 1024
const ROUGHNESS_SIZE = 512

const [source, target] = process.argv.slice(2)
if (!source || !target) throw new Error('Usage: node scripts/shrink-model.mjs <original.glb> <small.glb>')

await Promise.all([MeshoptDecoder.ready, MeshoptEncoder.ready, MeshoptSimplifier.ready])
const io = new NodeIO()
  .registerExtensions(ALL_EXTENSIONS)
  .registerDependencies({ 'meshopt.decoder': MeshoptDecoder, 'meshopt.encoder': MeshoptEncoder })
const doc = await io.read(source)
const root = doc.getRoot()

// Drop what the editor left behind and what the scene's simple lighting doesn't use.
for (const item of [...root.listNodes(), ...root.listScenes()]) item.setExtras({})
const part = root.listMeshes()[0].listPrimitives()[0]
for (const name of part.listSemantics()) if (name.startsWith('_') || name === 'NORMAL') part.setAttribute(name, null)
const material = root.listMaterials()[0].setMetallicFactor(0)

// The suit is black in the photos but came out dark grey. Darken what is dark and has no color of
// its own, which leaves the skin and the shirt alone.
const color = material.getBaseColorTexture()
const paint = await sharp(color.getImage()).removeAlpha().raw().toBuffer({ resolveWithObject: true })
const fade = (from, to, v) => Math.min(1, Math.max(0, (to - v) / (to - from)))
for (let n = 0; n < paint.data.length; n += 3) {
  const [r, g, b] = paint.data.subarray(n, n + 3)
  const [low, high] = [Math.min(r, g, b), Math.max(r, g, b)]
  const keep = 1 - 0.42 * fade(80, 150, high) * fade(16, 44, high - low)
  // The scan is also a little purple where the photos are neutral.
  const grey = 0.5 * (1 - keep) * 2.4
  for (let k = 0; k < 3; k++) paint.data[n + k] = keep * (paint.data[n + k] * (1 - grey) + g * grey)
}
color.setImage(await sharp(paint.data, { raw: paint.info }).png().toBuffer()).setMimeType('image/png')

// Skin in the scan is as shiny as wet plastic. Only the sunglasses and buttons should stay glossy.
const GLOSSY = 40
const shine = material.getMetallicRoughnessTexture()
const { data, info } = await sharp(shine.getImage())
  .resize(ROUGHNESS_SIZE, ROUGHNESS_SIZE)
  .removeAlpha()
  .raw()
  .toBuffer({ resolveWithObject: true })
for (let n = 1; n < data.length; n += info.channels) data[n] = data[n] < GLOSSY ? GLOSSY : 135 + data[n] * 0.47
shine.setImage(await sharp(data, { raw: info }).png().toBuffer()).setMimeType('image/png')

await doc.transform(prune(), dedup(), weld())
const ratio = TRIANGLES / (part.getIndices().getCount() / 3)
await doc.transform(simplify({ simplifier: MeshoptSimplifier, ratio, error: 0.02 }))

const [buffer] = root.listBuffers()
const full = addLegs({
  places: part.getAttribute('POSITION').getArray(),
  spots: part.getAttribute('TEXCOORD_0').getArray(),
  corners: part.getIndices().getArray(),
})
const accessor = (type, array) => doc.createAccessor().setType(type).setArray(array).setBuffer(buffer)
part.setAttribute('POSITION', accessor('VEC3', new Float32Array(full.places)))
part.setAttribute('TEXCOORD_0', accessor('VEC2', new Float32Array(full.spots)))
part.setIndices(accessor('SCALAR', new Uint32Array(full.corners)))

// Smooth normals by position, so that texture seams don't show as edges.
const places = part.getAttribute('POSITION').getArray()
const corners = part.getIndices().getArray()
const at = (n) => [places[n * 3], places[n * 3 + 1], places[n * 3 + 2]]
const key = (n) => at(n).map((v) => Math.round(v * 1e5)).join()
const sums = new Map()
for (let n = 0; n < corners.length; n += 3) {
  const triangle = [corners[n], corners[n + 1], corners[n + 2]]
  const [a, b, c] = triangle.map(at)
  const u = b.map((v, k) => v - a[k])
  const v = c.map((w, k) => w - a[k])
  const facing = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]
  for (const corner of triangle) {
    const sum = sums.get(key(corner)) ?? [0, 0, 0]
    sums.set(key(corner), sum.map((w, k) => w + facing[k]))
  }
}
const normals = new Float32Array(places.length)
for (let n = 0; n < places.length / 3; n++) {
  const sum = sums.get(key(n)) ?? [0, 1, 0]
  const length = Math.hypot(...sum) || 1
  normals.set(sum.map((v) => v / length), n * 3)
}
part.setAttribute('NORMAL', accessor('VEC3', normals))

const webp = { encoder: sharp, targetFormat: 'webp' }
await doc.transform(
  textureCompress({ ...webp, slots: /baseColor/, resize: [COLOR_SIZE, COLOR_SIZE], quality: 82 }),
  textureCompress({ ...webp, slots: /normal/, resize: [NORMAL_SIZE, NORMAL_SIZE], quality: 80 }),
  textureCompress({ ...webp, slots: /metallicRoughness/, quality: 80 }),
  prune(),
  meshopt({ encoder: MeshoptEncoder, level: 'medium', quantizePosition: 12, quantizeNormal: 8, quantizeTexcoord: 12 }),
)
await io.write(target, doc)
console.log(`${target}: ${part.getIndices().getCount() / 3} triangles, ${Math.round(statSync(target).size / 1024)} KB`)
