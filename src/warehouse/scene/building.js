import * as T from 'three'
import { LENGTH, ZONES } from '../config'
import { zAt } from '../plan'
import { BRASS, CONCRETE, FINISH, LIGHT, SLATE } from './materials'

// The dispatch wall where the enclosed pavilion opens onto the sky terrace.
export const END = zAt(LENGTH) - 10

// The architectural pavilion rooms, open sky dome, continuous brass floor seam, and light strips.
export function building({ scene, track, box, put, shell, surface }) {
  // Ground surrounds the building without overlapping the plaza wet-reflection basin (z > -0.5, |x| < 26).
  const groundMat = track(new T.MeshLambertMaterial({ color: 0x626b73 }))
  const makeGround = (w, d, x, y, z) => {
    const mesh = new T.Mesh(track(new T.PlaneGeometry(w, d)), groundMat)
    mesh.rotation.x = -Math.PI / 2
    mesh.position.set(x, y, z)
    mesh.receiveShadow = true
    scene.add(mesh)
  }
  makeGround(320, 440, 0, -0.04, -220.4)
  makeGround(160, 140, -160, -0.04, 69.5)
  makeGround(160, 140, 160, -0.04, 69.5)
  makeGround(160, 104, 0, -0.04, 91.8)
  // Deep reflection basin under the plaza puddles tinted like overcast sky so wet concrete blends smoothly.
  const basinMat = track(new T.MeshBasicMaterial({ color: 0x4b5864 }))
  const basin = new T.Mesh(track(new T.PlaneGeometry(160, 56)), basinMat)
  basin.rotation.x = -Math.PI / 2
  basin.position.set(0, -16, 18)
  scene.add(basin)

  // Atmospheric sky dome tracking horizon/zenith/dawn uniforms.
  const sky = new T.Mesh(track(new T.SphereGeometry(72, 24, 14)), surface.sky)
  sky.renderOrder = -100
  sky.frustumCulled = false
  scene.add(sky)

  // Enclosed rooms up to the dispatch door at END. Gallery is slate, left dark between its pools of light; others pale concrete.
  for (const { night, from, to } of ZONES.slice(1)) {
    const [walls, roof, floor] = night === 1 ? [0x8c99a5, 0x47525c, 0x8d959b] : [LIGHT, 0xdfe0dc, CONCRETE]
    const start = zAt(from)
    const end = to === LENGTH ? END : zAt(to)
    const middle = (start + end) / 2
    for (const s of [-1, 1]) shell(0.3, 9, start - end, walls, s * 9.4, 4.5, middle, FINISH.concrete)
    shell(19, 0.2, start - end, roof, 0, 9, middle, FINISH.concrete)
    shell(19, 0.2, start - end, floor, 0, -0.1, middle, FINISH.floor)
  }

  // Open-sky terrace deck extending past END (no ceiling, open to the sky dome).
  const deckLen = 28
  const deckMid = END - deckLen / 2
  shell(21, 0.24, deckLen, CONCRETE, 0, -0.12, deckMid, FINISH.floor)
  for (const s of [-1, 1]) put(0.28, 1.05, deckLen, SLATE, s * 9.4, 0.52, deckMid, FINISH.slate)
  put(19.1, 1.05, 0.28, SLATE, 0, 0.52, END - deckLen + 0.14, FINISH.slate)

  // Ceiling light strips run only through the enclosed halls and corridor.
  const glow = track(new T.MeshBasicMaterial({ color: 0xffffff }))
  for (const x of [-5, 0, 5]) {
    const strip = box(0.9, 0.08, -END - 4, glow, x, 8.84, END / 2)
    strip.castShadow = strip.receiveShadow = false
  }

  // Structural steel/slate portal frames along the enclosed spine.
  for (let z = -6; z > END; z -= 6) {
    put(18.6, 0.3, 0.18, SLATE, 0, 8.55, z, FINISH.slate)
    for (const x of [-9.15, 9.15]) put(0.22, 8.6, 0.3, SLATE, x, 4.3, z, FINISH.slate)
  }

  // Brass floor inlay lines continuing the plaza seam through the pavilion onto the terrace.
  const inlayLength = -END + 16
  for (const x of [-1.55, 1.55]) put(0.1, 0.012, inlayLength, BRASS, x, 0.008, (END - 16) / 2, FINISH.brass)

  return { glow, sky }
}
