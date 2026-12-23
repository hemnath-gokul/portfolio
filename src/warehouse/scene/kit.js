import * as T from 'three'
import { LENGTH, ZONES, EXHIBITS } from '../config'
import { zAt } from '../plan'
import { finishForColor, lambert } from './materials'
import { createSurfaceSystem } from './surface'

// The parts that every room and exhibit is built from.
export function createKit(quality) {
  const scene = new T.Scene()
  const cube = new T.BoxGeometry(1, 1, 1)
  const plane = new T.PlaneGeometry(1, 1)
  // Signs use the same typefaces as the page.
  const page = getComputedStyle(document.documentElement)
  const SANS = page.getPropertyValue('--sans')
  const MONO = page.getPropertyValue('--mono')

  const endZ = zAt(LENGTH) - 10
  const bounds = { x: -24, y: endZ - 20, z: 48, w: 40 - (endZ - 20) }

  // Shared texture atlas for static signs so plaques, zone signs and skill cards render in 1 draw call.
  const atlasSize = quality.atlasSize
  const atlasCanvas = document.createElement('canvas')
  atlasCanvas.width = atlasSize
  atlasCanvas.height = atlasSize
  const atlasCtx = atlasCanvas.getContext('2d', { willReadFrequently: true })
  const atlasTexture = new T.CanvasTexture(atlasCanvas)
  atlasTexture.colorSpace = T.SRGBColorSpace
  atlasTexture.anisotropy = quality.anisotropy

  const surface = createSurfaceSystem({
    zones: ZONES,
    exhibits: EXHIBITS,
    bounds,
    back: endZ,
    atlasTexture,
    reflections: quality.reflections,
  })

  // Track resources created directly by rooms/stations for guaranteed disposal.
  const extras = []
  const track = (item) => {
    extras.push(item)
    return item
  }

  // Loaders for things that may arrive after the visitor has started walking.
  const later = []

  function add(object, x, y, z, parent = scene) {
    object.position.set(x, y, z)
    parent.add(object)
    return object
  }

  // A part that can move.
  function box(w, h, d, look, x = 0, y = 0, z = 0, parent = scene) {
    const material = look.isMaterial || Array.isArray(look) ? look : lambert(look)
    const mesh = add(new T.Mesh(cube, material), x, y, z, parent)
    mesh.scale.set(w, h, d)
    mesh.castShadow = mesh.receiveShadow = quality.shadows
    return mesh
  }

  // Static geometry collected into InstancedMeshes.
  const still = []
  const building = []
  const mirrored = []
  const put = (w, h, d, color, x, y, z, finish = finishForColor(color)) =>
    still.push([w, h, d, color, x, y, z, finish])
  const shell = (w, h, d, color, x, y, z, finish = finishForColor(color)) =>
    building.push([w, h, d, color, x, y, z, finish])
  const reflect = (w, h, d, color, x, y, z, finish = finishForColor(color)) => {
    if (quality.reflections) mirrored.push([w, h, d, color, x, y, z, finish])
  }

  function makeInstanced(parts, material, { castShadow = false, receiveShadow = true, yScale = 1 } = {}) {
    if (!parts.length) return null
    const geom = cube.clone()
    track(geom)
    const mesh = new T.InstancedMesh(geom, material, parts.length)
    const matrix = new T.Matrix4()
    const tint = new T.Color()
    const upright = new T.Quaternion()
    const finishes = new Float32Array(parts.length * 4)
    parts.forEach(([w, h, d, color, x, y, z, finish], n) => {
      matrix.compose(new T.Vector3(x, y, z), upright, new T.Vector3(w, h, d))
      mesh.setMatrixAt(n, matrix)
      mesh.setColorAt(n, tint.set(color))
      finishes.set(finish, n * 4)
    })
    geom.setAttribute('finish', new T.InstancedBufferAttribute(finishes, 4))
    mesh.castShadow = castShadow && quality.shadows
    mesh.receiveShadow = receiveShadow
    mesh.frustumCulled = false
    mesh.scale.y = yScale
    scene.add(mesh)
    return mesh
  }

  // Row-packed static atlas allocator for signs.
  const pictures = []
  const staticSigns = []
  let atlasX = 2
  let atlasY = 2
  let rowH = 0
  let atlasDirty = false

  function allocAtlas(w, h) {
    const maxW = atlasSize <= 1024 ? 184 : 360
    const scale = Math.min(1, maxW / w)
    const pw = Math.max(16, Math.round(w * scale))
    const ph = Math.max(16, Math.round(h * scale))
    if (atlasX + pw + 2 > atlasSize) {
      atlasX = 2
      atlasY += rowH + 2
      rowH = 0
    }
    if (atlasY + ph + 2 > atlasSize) return null
    const slot = { x: atlasX, y: atlasY, w: pw, h: ph, scaleX: pw / w, scaleY: ph / h }
    atlasX += pw + 2
    rowH = Math.max(rowH, ph)
    return slot
  }

  // Schedules a canvas tile inside the shared atlas and returns its UV rectangle, or null if full.
  function packSign(pxW, pxH, draw) {
    const slot = allocAtlas(pxW, pxH)
    if (!slot) return null
    pictures.push({
      paint() {
        atlasCtx.save()
        atlasCtx.clearRect(slot.x, slot.y, slot.w, slot.h)
        atlasCtx.beginPath()
        atlasCtx.rect(slot.x, slot.y, slot.w, slot.h)
        atlasCtx.clip()
        atlasCtx.translate(slot.x, slot.y)
        atlasCtx.scale(slot.scaleX, slot.scaleY)
        atlasCtx.textAlign = 'center'
        atlasCtx.textBaseline = 'middle'
        draw(atlasCtx, pxW, pxH)
        atlasCtx.restore()
        atlasDirty = true
      },
    })
    return [
      (slot.x + 0.5) / atlasSize,
      1 - (slot.y + slot.h - 0.5) / atlasSize,
      (slot.w - 1) / atlasSize,
      (slot.h - 1) / atlasSize,
    ]
  }

  // Text and drawings become textures. They are all painted before the first frame.
  function paint(w, h, draw) {
    const canvas = document.createElement('canvas')
    canvas.width = w
    canvas.height = h
    const texture = new T.CanvasTexture(canvas)
    texture.colorSpace = T.SRGBColorSpace
    texture.anisotropy = quality.anisotropy
    texture.paint = () => {
      const g = canvas.getContext('2d', { willReadFrequently: true })
      g.clearRect(0, 0, w, h)
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      draw(g, w, h)
      texture.needsUpdate = true
    }
    pictures.push(texture)
    return texture
  }

  // Writes a line of text, smaller if it would be wider than `max`.
  function write(g, text, x, y, size, max, font = SANS, weight = 600) {
    g.font = `${weight} ${size}px ${font}`
    const { width } = g.measureText(text)
    if (width > max) g.font = `${weight} ${(size * max) / width}px ${font}`
    g.fillText(text, x, y)
  }

  // Adds a static sign into the shared atlas InstancedMesh.
  function atlasSign(w, h, pxW, pxH, draw, x, y, z, { lit = false, ry = 0, rx = 0, color = 0xffffff } = {}) {
    const uvRect = packSign(pxW, pxH, draw)
    if (!uvRect) {
      const tex = paint(pxW, pxH, draw)
      const mesh = sheet(w, h, tex, x, y, z, scene, lit)
      mesh.rotation.set(rx, ry, 0)
      return mesh
    }
    staticSigns.push({ w, h, x, y, z, rx, ry, lit, color, uvRect })
    return staticSigns.length - 1
  }

  // A standalone flat sign (for moving or dynamic textures such as StockLedger's live counter).
  function sheet(w, h, map, x, y, z, parent = scene, lit) {
    const Material = lit ? T.MeshBasicMaterial : T.MeshLambertMaterial
    const mesh = new T.Mesh(new T.PlaneGeometry(w, h), new Material({ map, transparent: true }))
    mesh.receiveShadow = !lit && quality.shadows
    return add(mesh, x, y, z, parent)
  }

  // Turns a sign on the left-hand wall towards the visitor.
  function faceAisle(mesh) {
    mesh.rotation.y = Math.PI / 2
    return mesh
  }

  function plaque(z, text, y = 5.5, width = 7, color = '#14171a') {
    atlasSign(
      width,
      1.1,
      1024,
      180,
      (g, w, h) => {
        g.fillStyle = color
        g.fillRect(0, 0, w, h)
        g.fillStyle = '#fff'
        write(g, text, w / 2, h / 2 + 6, 138, w * 0.9)
      },
      -4.75,
      y,
      z,
      { lit: true, ry: Math.PI / 2 },
    )
  }

  let mirrorMesh = null

  function assemble() {
    makeInstanced(still, surface.architectural, { castShadow: true, receiveShadow: true })
    makeInstanced(building, surface.architectural, { castShadow: false, receiveShadow: true })
    mirrorMesh = makeInstanced(mirrored, surface.reflection, {
      castShadow: false,
      receiveShadow: false,
      yScale: -1,
    })

    if (staticSigns.length) {
      const geom = plane.clone()
      track(geom)
      const mesh = new T.InstancedMesh(geom, surface.sign, staticSigns.length)
      const matrix = new T.Matrix4()
      const euler = new T.Euler()
      const quat = new T.Quaternion()
      const tint = new T.Color()
      const patches = new Float32Array(staticSigns.length * 4)
      const finishes = new Float32Array(staticSigns.length * 4)
      staticSigns.forEach(({ w, h, x, y, z, rx, ry, lit, color, uvRect }, n) => {
        euler.set(rx, ry, 0)
        quat.setFromEuler(euler)
        matrix.compose(new T.Vector3(x, y, z), quat, new T.Vector3(w, h, 1))
        mesh.setMatrixAt(n, matrix)
        mesh.setColorAt(n, tint.set(color))
        patches.set(uvRect, n * 4)
        finishes.set([0, 0, lit ? 1 : 0, 0], n * 4)
      })
      geom.setAttribute('patch_', new T.InstancedBufferAttribute(patches, 4))
      geom.setAttribute('finish', new T.InstancedBufferAttribute(finishes, 4))
      mesh.frustumCulled = false
      scene.add(mesh)
    }
  }

  function setReflect(on) {
    surface.setReflect(on)
    if (mirrorMesh) mirrorMesh.visible = on
  }

  function flushAtlas() {
    if (atlasDirty) {
      atlasTexture.needsUpdate = true
      atlasDirty = false
    }
  }

  function texturesOf(object) {
    const found = []
    object.traverse(({ material }) => material && found.push(material.map, material.normalMap, material.roughnessMap))
    return found.filter(Boolean)
  }

  function dispose() {
    cube.dispose()
    plane.dispose()
    atlasTexture.dispose()
    surface.dispose()
    for (const item of extras) item.dispose?.()
  }

  return {
    scene,
    cube,
    plane,
    SANS,
    MONO,
    quality,
    surface,
    pictures,
    later,
    flushAtlas,
    track,
    add,
    box,
    put,
    shell,
    reflect,
    assemble,
    paint,
    write,
    packSign,
    atlasSign,
    sheet,
    faceAisle,
    plaque,
    setReflect,
    texturesOf,
    dispose,
  }
}
