import * as T from 'three'
import { lambert } from './materials'

// The parts that every room and exhibit is built from.
export function createKit() {
  const scene = new T.Scene()
  const cube = new T.BoxGeometry(1, 1, 1)
  // Signs use the same typefaces as the page.
  const page = getComputedStyle(document.documentElement)
  const SANS = page.getPropertyValue('--sans')
  const MONO = page.getPropertyValue('--mono')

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
    mesh.castShadow = mesh.receiveShadow = true
    return mesh
  }

  // Everything that never moves is collected in two lists and drawn in two goes. The building
  // itself casts no shadows, so the sun reaches inside.
  const still = []
  const building = []
  const put = (...part) => still.push(part)
  const shell = (...part) => building.push(part)
  function assemble() {
    const matrix = new T.Matrix4()
    const tint = new T.Color()
    const upright = new T.Quaternion()
    for (const parts of [still, building]) {
      const mass = new T.InstancedMesh(cube, lambert(0xffffff), parts.length)
      parts.forEach(([w, h, d, color, x, y, z], n) => {
        mass.setMatrixAt(n, matrix.compose(new T.Vector3(x, y, z), upright, new T.Vector3(w, h, d)))
        mass.setColorAt(n, tint.set(color))
      })
      mass.castShadow = parts === still
      mass.receiveShadow = true
      mass.frustumCulled = false
      scene.add(mass)
    }
  }

  // Text and drawings become textures. They are all painted before the first frame.
  const pictures = []
  function paint(w, h, draw) {
    const canvas = document.createElement('canvas')
    canvas.width = w
    canvas.height = h
    const texture = new T.CanvasTexture(canvas)
    texture.colorSpace = T.SRGBColorSpace
    texture.anisotropy = 8
    texture.paint = () => {
      // Kept in ordinary memory, where the copy to a texture is many times faster.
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
  // A flat sign. `lit` signs glow like a screen instead of catching the light.
  function sheet(w, h, map, x, y, z, parent = scene, lit) {
    const Material = lit ? T.MeshBasicMaterial : T.MeshLambertMaterial
    const mesh = new T.Mesh(new T.PlaneGeometry(w, h), new Material({ map, transparent: true }))
    mesh.receiveShadow = !lit
    return add(mesh, x, y, z, parent)
  }
  // Turns a sign on the left-hand wall towards the visitor.
  function faceAisle(mesh) {
    mesh.rotation.y = Math.PI / 2
    return mesh
  }
  function plaque(z, text, y = 5.5, width = 7, color = '#14171a') {
    const map = paint(1024, 180, (g, w, h) => {
      g.fillStyle = color
      g.fillRect(0, 0, w, h)
      g.fillStyle = '#fff'
      write(g, text, w / 2, h / 2 + 6, 138, w * 0.9)
    })
    faceAisle(sheet(width, 1.1, map, -4.75, y, z, scene, true))
  }

  return { scene, cube, SANS, MONO, pictures, add, box, put, shell, assemble, paint, write, sheet, faceAisle, plaque }
}
