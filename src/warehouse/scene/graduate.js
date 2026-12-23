import * as T from 'three'
import { EDUCATION } from '../../utils/constants'
import { PLACES } from '../config'
import { zAt } from '../plan'
import { clamp, mix, ramp } from '../route'
import { BRASS, DARK, LIGHT, lambert } from './materials'
import { owner, pedestal, PLINTH } from './owner'

export const GRADUATE = { x: -4.8, z: zAt(PLACES.school) }
const TALL = 4.4
// Where the cap sits on the model's head.
const HEAD = [-0.1, 4.83, 0]
// Without the model, a larger cap floats over the plinth.
const ALONE = { y: 2.9, size: 2.1 }
// Seconds that the cap keeps turning after the visitor last moved. Anything that moves for more
// than five seconds would need a pause button (WCAG 2.2.2).
const SPIN = 4.2
const FLAKES = 70

function mortarboard({ box, track }) {
  const cap = new T.Group()
  const cloth = track(lambert(0x20272f))
  const brass = track(lambert(BRASS))
  const skull = new T.Mesh(track(new T.CylinderGeometry(0.33, 0.3, 0.3, 32)), cloth)
  skull.position.y = 0.12
  skull.castShadow = true
  cap.add(skull)
  const board = new T.Group()
  board.position.y = 0.3
  board.rotation.y = Math.PI / 4
  cap.add(board)
  box(1.12, 0.05, 1.12, cloth, 0, 0, 0, board)
  box(1.15, 0.018, 1.15, brass, 0, -0.026, 0, board)
  box(0.09, 0.05, 0.09, brass, 0, 0.045, 0, board)
  // The cord runs to a corner of the board, and the tassel swings from there.
  const cord = box(0.026, 0.02, 0.77, brass, 0.275, 0.035, 0.275, board)
  cord.rotation.y = Math.PI / 4
  const tassel = new T.Group()
  tassel.position.set(0.55, 0.03, 0.55)
  board.add(tassel)
  box(0.026, 0.34, 0.026, brass, 0, -0.17, 0, tassel)
  box(0.075, 0.2, 0.075, brass, 0, -0.42, 0, tassel)
  return { cap, tassel }
}

// Paper that bursts from the cap as it lands. Where each flake is depends only on the scroll.
function confetti({ track }, parent) {
  const paper = track(new T.MeshBasicMaterial({ side: T.DoubleSide }))
  const mesh = new T.InstancedMesh(track(new T.PlaneGeometry(0.1, 0.16)), paper, FLAKES)
  const colors = [BRASS, 0xffd98a, 0xffffff, 0x3f6f9f, DARK].map((color) => new T.Color(color))
  for (let n = 0; n < FLAKES; n++) mesh.setColorAt(n, colors[n % colors.length])
  mesh.frustumCulled = false
  parent.add(mesh)
  const flake = new T.Object3D()
  return (t) => {
    mesh.visible = t > 0 && t < 1
    if (!mesh.visible) return
    for (let n = 0; n < FLAKES; n++) {
      const angle = n * 2.4
      const speed = 0.5 + ((n * 37) % 23) / 23
      const reach = speed * 2.3 * (1 - (1 - t) ** 2)
      const rise = 1.1 + ((n * 17) % 13) / 9
      flake.position.set(
        Math.cos(angle) * reach,
        HEAD[1] + 0.4 + rise * 3.2 * t - 7.4 * t * t,
        Math.sin(angle) * reach,
      )
      flake.rotation.set(n + t * 9 * speed, n * 2 + t * 7, n * 3)
      flake.scale.setScalar(ramp(0, 0.08, t) * ramp(1, 0.75, t))
      flake.updateMatrix()
      mesh.setMatrixAt(n, flake.matrix)
    }
    mesh.instanceMatrix.needsUpdate = true
  }
}

// A pale disc with a brass rim. A dark column of the building stands right behind the plinth, and
// the cap would be lost against it.
function backdrop({ track, quality }, parent) {
  const disc = new T.Mesh(track(new T.CylinderGeometry(2.3, 2.3, 0.12, 64)), track(lambert(0x8296a8)))
  const rim = new T.Mesh(track(new T.TorusGeometry(2.3, 0.07, 10, 72)), track(lambert(BRASS)))
  for (const part of [disc, rim]) {
    part.position.set(0, 4.3, -1.9)
    part.receiveShadow = quality.shadows
    parent.add(part)
  }
  disc.rotation.x = Math.PI / 2
}

// Books and a rolled degree on a side table.
function desk({ box, track, quality }, parent) {
  const table = new T.Group()
  table.position.set(-2.55, 0, 0.35)
  table.rotation.y = 0.25
  parent.add(table)
  box(1.3, 1.5, 0.95, DARK, 0, 0.75, 0, table)
  box(1.36, 0.06, 1.01, BRASS, 0, 1.5, 0, table)
  for (const [n, [color, w, turn]] of [
    [0x2f4a66, 1.02, 0.08],
    [0x7a3b34, 0.94, -0.12],
    [0x3d5a48, 0.86, 0.16],
  ].entries()) {
    const y = 1.62 + n * 0.17
    box(w, 0.15, 0.66, color, 0, y, 0, table).rotation.y = turn
    box(w - 0.08, 0.11, 0.665, LIGHT, 0.045, y, 0.004, table).rotation.y = turn
  }
  const roll = (radius, length, color) => {
    const mesh = new T.Mesh(track(new T.CylinderGeometry(radius, radius, length, 20)), track(lambert(color)))
    mesh.position.set(0, 2.15, 0)
    mesh.rotation.set(0, 0.3, Math.PI / 2)
    mesh.castShadow = quality.shadows
    table.add(mesh)
  }
  roll(0.105, 0.95, 0xf3ead2)
  roll(0.115, 0.12, 0xa8322d)
}

// The owner on a plinth with a mortarboard. It spins over the head while the visitor arrives,
// then lands as they scroll on.
export function graduate(kit) {
  const stand = new T.Group()
  stand.position.set(GRADUATE.x, 0, GRADUATE.z)
  stand.rotation.y = Math.PI / 2 - 0.12
  kit.scene.add(stand)
  pedestal(kit, stand, 'Class of ' + EDUCATION.year)
  desk(kit, stand)
  backdrop(kit, stand)
  const burst = confetti(kit, stand)
  const { cap, tassel } = mortarboard(kit)
  stand.add(cap)

  let model = null
  kit.later.push(async (ready, renderer) => {
    // The statue in the entrance hall reports a model that can't load.
    if (navigator.connection?.saveData) return
    const arrived = await owner(kit, renderer, TALL).catch(() => null)
    if (arrived && (await ready(arrived))) stand.add((model = arrived))
  })

  const still = matchMedia('(prefers-reduced-motion: reduce)')
  let turned = 0
  let moved = 0
  let last = 0
  let seen = -1

  // Answers whether the cap is still moving on its own, and so needs another frame.
  return (t, near, now) => {
    const place = near + t
    if (place !== seen) moved = now
    seen = place
    const passed = Math.min(0.05, Math.max(0, (now - last) / 1000))
    last = now
    // By the clock rather than by frames, so a slow computer stops on time too.
    const energy = still.matches || near < 0.3 ? 0 : clamp(1 - (now - moved) / 1000 / SPIN)
    turned += passed * 2.4 * ramp(0, 0.6, energy)

    const land = model ? ramp(0.05, 0.2, t) : 0
    const toss = model ? Math.sin(Math.PI * clamp(t / 0.2)) * 0.7 : 0
    const spin = turned + t * 6 * Math.PI
    // Come to rest facing forwards, on the nearest whole turn.
    const rest = Math.round(spin / (2 * Math.PI)) * 2 * Math.PI
    cap.rotation.set(
      mix(0.22, 0.05, land),
      mix(spin, rest, land),
      mix(0.14, 0, land) + 0.05 * Math.sin(turned * 1.3) * (1 - land),
    )
    const float = 0.75 + 0.1 * Math.sin(turned * 1.7)
    if (model) cap.position.set(HEAD[0], HEAD[1] + float * (1 - land) + toss, HEAD[2])
    else cap.position.set(0, PLINTH + ALONE.y + float - 0.75, 0)
    cap.scale.setScalar(model ? 1 : ALONE.size)
    tassel.rotation.z = 0.5 * energy * (1 - 0.6 * land) * Math.sin(turned * 3 + t * 20)
    tassel.rotation.x = -0.35 * ramp(0, 0.6, energy) * (1 - land)
    burst(clamp((t - 0.16) / 0.5))
    return energy > 0
  }
}
