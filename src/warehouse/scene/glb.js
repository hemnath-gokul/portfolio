import * as T from 'three'

const ARRAYS = { 5120: Int8Array, 5121: Uint8Array, 5122: Int16Array, 5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array }
const NAMES = { POSITION: 'position', NORMAL: 'normal', TEXCOORD_0: 'uv' }

// Reads a model made by scripts/shrink-model.mjs: one mesh, compressed with meshopt, with
// pictures of its color, surface and roughness. Three.js has a loader for every kind of GLB, but it would add
// about 22 KB to the download.
export async function loadModel(url) {
  const [{ MeshoptDecoder }, file] = await Promise.all([
    import('three/examples/jsm/libs/meshopt_decoder.module.js'),
    fetch(url).then((response) => {
      if (!response.ok) throw new Error('The model answered with status ' + response.status)
      return response.arrayBuffer()
    }),
  ])
  await MeshoptDecoder.ready
  const length = new DataView(file).getUint32(12, true)
  const gltf = JSON.parse(new TextDecoder().decode(new Uint8Array(file, 20, length)))
  const bytes = ({ byteOffset = 0, byteLength }) => new Uint8Array(file, 28 + length + byteOffset, byteLength)

  function attribute(index) {
    const { bufferView, componentType, count, normalized } = gltf.accessors[index]
    const packed = gltf.bufferViews[bufferView].extensions.EXT_meshopt_compression
    const target = new Uint8Array(packed.count * packed.byteStride)
    MeshoptDecoder.decodeGltfBuffer(target, packed.count, packed.byteStride, bytes(packed), packed.mode, packed.filter)
    const array = new ARRAYS[componentType](target.buffer)
    return new T.BufferAttribute(array, array.length / count, normalized)
  }

  async function picture({ index }, colorSpace) {
    const { bufferView, mimeType } = gltf.images[gltf.textures[index].extensions.EXT_texture_webp.source]
    const blob = new Blob([bytes(gltf.bufferViews[bufferView])], { type: mimeType })
    const texture = new T.Texture(await createImageBitmap(blob))
    texture.flipY = false
    texture.colorSpace = colorSpace
    texture.needsUpdate = true
    return texture
  }

  const { attributes, indices } = gltf.meshes[0].primitives[0]
  const geometry = new T.BufferGeometry()
  geometry.setIndex(attribute(indices))
  for (const [name, index] of Object.entries(attributes)) geometry.setAttribute(NAMES[name], attribute(index))
  const { pbrMetallicRoughness, normalTexture } = gltf.materials[0]
  const [map, normalMap, roughnessMap] = await Promise.all([
    picture(pbrMetallicRoughness.baseColorTexture, T.SRGBColorSpace),
    picture(normalTexture, T.NoColorSpace),
    picture(pbrMetallicRoughness.metallicRoughnessTexture, T.NoColorSpace),
  ])
  return { geometry, map, normalMap, roughnessMap }
}
