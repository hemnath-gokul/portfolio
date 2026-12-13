import * as T from 'three'
import { clamp, mix, ramp } from '../../route'
import { BRASS } from '../materials'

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

// SleepSense: one night drawn as a glowing line.
export function sleep({ scene, cube, add, box, paint, sheet, faceAisle, MONO }, N) {
  const level = (stage) => 5.35 - stage
  const along = (x) => N + WIDE / 2 - 1 - (x / 600) * (WIDE - 1)
  const hot = new T.MeshBasicMaterial({ color: BRASS })
  const white = new T.MeshBasicMaterial({ color: 0xffffff })
  const faint = new T.MeshBasicMaterial({ color: 0x55636f })
  box(0.2, 6.2, 12.6, new T.MeshBasicMaterial({ color: 0x141c24 }), -6.3, 3.3, N + 0.5)
  STAGES.forEach((name, stage) => {
    const rule = add(new T.Mesh(cube, faint), -6.17, level(stage), along(300))
    rule.scale.set(0.02, 0.03, WIDE - 1)
    const label = paint(300, 120, (g, w, h) => {
      g.fillStyle = '#fff'
      g.textAlign = 'right'
      g.font = `66px ${MONO}`
      g.fillText(name, w - 10, h / 2)
    })
    faceAisle(sheet(1.5, 0.6, label, -6.1, level(stage), along(0) + 1.05, scene, true))
  })

  // Each stage is a level run, joined to the next one by an upright.
  const parts = NIGHT.slice(0, -1).flatMap(([from, stage], n) => {
    const [to, next] = NIGHT[n + 1]
    const rem = stage === REM
    const run = new T.Mesh(cube, rem ? hot : white)
    scene.add(run)
    const draw = (done) => {
      const start = along(from)
      const end = along(mix(from, to, done))
      run.scale.set(0.1, rem ? 0.22 : 0.13, Math.abs(end - start) + 0.13)
      run.position.set(-6, level(stage), (start + end) / 2)
    }
    if (next === stage) return [{ mesh: run, from, to, draw }]
    const step = add(new T.Mesh(cube, white), -6.01, (level(stage) + level(next)) / 2, along(to))
    step.scale.set(0.1, Math.abs(next - stage), 0.13)
    return [{ mesh: run, from, to, draw }, { mesh: step, from: to, to }]
  })
  const pen = new T.Mesh(new T.SphereGeometry(0.2, 20, 14), hot)
  scene.add(pen)

  return {
    view: [[6.2, 3.3], [-6, 3.2, N + 0.5], [5.8, 3.3], [-6, 3.2, N + 0.5]],
    move(k) {
      const x = mix(0.24, 1, ramp(0, 0.9, k)) * 600
      for (const { mesh, from, to, draw } of parts) {
        mesh.visible = x > from || (x === from && from === to)
        if (mesh.visible) draw?.(clamp((x - from) / (to - from)))
      }
      const last = NIGHT.slice(0, -1).findLast(([from]) => x >= from)
      pen.position.set(-5.95, level(last[1]), along(x))
    },
  }
}
