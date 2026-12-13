// Turns a large exported figure (GLB, one mesh with a color and a normal texture) into the small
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

const TRIANGLES = 24000
const COLOR_SIZE = 1024
const NORMAL_SIZE = 512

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
root.listMaterials()[0].setMetallicRoughnessTexture(null).setMetallicFactor(0)

await doc.transform(prune(), dedup(), weld())
const ratio = TRIANGLES / (part.getIndices().getCount() / 3)
await doc.transform(simplify({ simplifier: MeshoptSimplifier, ratio, error: 0.02 }))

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
const [buffer] = root.listBuffers()
part.setAttribute('NORMAL', doc.createAccessor().setType('VEC3').setArray(normals).setBuffer(buffer))

const webp = { encoder: sharp, targetFormat: 'webp' }
await doc.transform(
  textureCompress({ ...webp, slots: /baseColor/, resize: [COLOR_SIZE, COLOR_SIZE], quality: 82 }),
  textureCompress({ ...webp, slots: /normal/, resize: [NORMAL_SIZE, NORMAL_SIZE], quality: 80 }),
  prune(),
  meshopt({ encoder: MeshoptEncoder, level: 'medium', quantizePosition: 12, quantizeNormal: 8, quantizeTexcoord: 12 }),
)
await io.write(target, doc)
console.log(`${target}: ${part.getIndices().getCount() / 3} triangles, ${Math.round(statSync(target).size / 1024)} KB`)
