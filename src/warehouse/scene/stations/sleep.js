import * as T from 'three'
import { clamp, mix, ramp } from '../../route'
import { BRASS, FINISH } from '../materials'

const STAGES = ['Wake', 'REM', 'N1', 'N2', 'N3']
const REM = STAGES.indexOf('REM')
// An invented night: [progress from 0 to 600, stage].
const NIGHT = [
  [0, 0],
  [40, 2],
  [70, 3],
  [110, 4],
  [180, 3],
  [205, 1],
  [240, 3],
  [275, 4],
  [325, 3],
  [350, 1],
  [400, 3],
  [450, 2],
  [470, 1],
  [540, 2],
  [565, 0],
  [600, 0],
]
const WIDE = 9.6

// SleepSense: one night drawn as a glowing hypnogram line, batched into instanced meshes.
export function sleep({ scene, cube, track, put, atlasSign, MONO }, N) {
  const level = (stage) => 5.35 - stage
  const along = (x) => N + WIDE / 2 - 1 - (x / 600) * (WIDE - 1)
  const hot = track(new T.MeshBasicMaterial({ color: BRASS }))
  const white = track(new T.MeshBasicMaterial({ color: 0xffffff }))
  const backdrop = track(new T.MeshBasicMaterial({ color: 0x141c24 }))
  const board = new T.Mesh(cube, backdrop)
  board.position.set(-6.3, 3.3, N + 0.5)
  board.scale.set(0.2, 6.2, 12.6)
  scene.add(board)

  STAGES.forEach((name, stage) => {
    put(0.02, 0.03, WIDE - 1, 0x55636f, -6.17, level(stage), along(300), FINISH.slate)
    atlasSign(
      1.5,
      0.6,
      300,
      120,
      (g, w, h) => {
        g.fillStyle = '#fff'
        g.textAlign = 'right'
        g.font = `66px ${MONO}`
        g.fillText(name, w - 10, h / 2)
      },
      -6.1,
      level(stage),
      along(0) + 1.05,
      { lit: true, ry: Math.PI / 2 },
    )
  })

  const whiteSpecs = []
  const remSpecs = []
  NIGHT.slice(0, -1).forEach(([from, stage], n) => {
    const [to, next] = NIGHT[n + 1]
    const rem = stage === REM
    const run = { from, to, stage, rem, kind: 'run' }
    if (rem) remSpecs.push(run)
    else whiteSpecs.push(run)
    if (next !== stage) whiteSpecs.push({ from: to, to, stage, next, kind: 'step' })
  })

  const makeBatch = (specs, mat) => {
    const mesh = new T.InstancedMesh(cube, mat, specs.length)
    mesh.frustumCulled = false
    scene.add(mesh)
    return mesh
  }
  const whiteMesh = makeBatch(whiteSpecs, white)
  const remMesh = makeBatch(remSpecs, hot)

  const penGeom = track(new T.SphereGeometry(0.2, 20, 14))
  const pen = new T.Mesh(penGeom, hot)
  scene.add(pen)

  const matrix = new T.Matrix4()
  const quat = new T.Quaternion()
  const zero = new T.Vector3(0, 0, 0)

  function updateBatch(mesh, specs, x) {
    specs.forEach((item, idx) => {
      const visible = x > item.from || (x === item.from && item.from === item.to)
      if (!visible) {
        matrix.compose(zero, quat, zero)
      } else if (item.kind === 'run') {
        const done = clamp((x - item.from) / (item.to - item.from))
        const start = along(item.from)
        const end = along(mix(item.from, item.to, done))
        matrix.compose(
          new T.Vector3(-6, level(item.stage), (start + end) / 2),
          quat,
          new T.Vector3(0.1, item.rem ? 0.22 : 0.13, Math.abs(end - start) + 0.13),
        )
      } else {
        matrix.compose(
          new T.Vector3(-6.01, (level(item.stage) + level(item.next)) / 2, along(item.to)),
          quat,
          new T.Vector3(0.1, Math.abs(item.next - item.stage), 0.13),
        )
      }
      mesh.setMatrixAt(idx, matrix)
    })
    mesh.instanceMatrix.needsUpdate = true
  }

  return {
    view: [[6.2, 3.3], [-6, 3.2, N + 0.5], [5.8, 3.3], [-6, 3.2, N + 0.5]],
    move(k) {
      const x = mix(0.24, 1, ramp(0, 0.9, k)) * 600
      updateBatch(whiteMesh, whiteSpecs, x)
      updateBatch(remMesh, remSpecs, x)
      const last = NIGHT.slice(0, -1).findLast(([from]) => x >= from)
      pen.position.set(-5.95, level(last[1]), along(x))
    },
  }
}
