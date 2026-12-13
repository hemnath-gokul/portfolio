import * as T from 'three'
import { ramp } from '../../route'
import { createLettering } from '../lettering'
import { BRASS, CONCRETE, DARK, FINISH, SLATE } from '../materials'

const DOOR = 12.6
const HIGH = 6.8
const PANEL_W = DOOR / 2
const ROOF_Y = 9.6

// Overcast exterior plaza: monumental cast-concrete facade, extruded roofline HEMNATH
// lettering, parting portal doors along a central brass seam, and a wet puddle-masked floor.
export function plaza(kit) {
  const { scene, cube, track, put, shell, reflect, surface, quality } = kit

  // Concrete side wing walls and upper portal lintel.
  for (const s of [-1, 1]) {
    shell(9.5, ROOF_Y, 0.5, CONCRETE, s * (DOOR / 2 + 4.75), ROOF_Y / 2, 0, FINISH.concrete)
    reflect(9.5, ROOF_Y, 0.5, CONCRETE, s * (DOOR / 2 + 4.75), ROOF_Y / 2, 0, FINISH.concrete)
    put(0.36, HIGH + 0.35, 0.78, DARK, s * (DOOR / 2 + 0.14), HIGH / 2, 0.12, FINISH.slate)
    reflect(0.36, HIGH + 0.35, 0.78, DARK, s * (DOOR / 2 + 0.14), HIGH / 2, 0.12, FINISH.slate)
  }
  shell(DOOR, ROOF_Y - HIGH, 0.5, CONCRETE, 0, HIGH + (ROOF_Y - HIGH) / 2, 0, FINISH.concrete)
  reflect(DOOR, ROOF_Y - HIGH, 0.5, CONCRETE, 0, HIGH + (ROOF_Y - HIGH) / 2, 0, FINISH.concrete)

  // Dark slate parapet and lintel coping.
  put(32.0, 0.36, 0.85, DARK, 0, ROOF_Y + 0.18, 0.14, FINISH.slate)
  reflect(32.0, 0.36, 0.85, DARK, 0, ROOF_Y + 0.18, 0.14, FINISH.slate)
  put(DOOR + 0.9, 0.45, 0.92, DARK, 0, HIGH + 0.22, 0.16, FINISH.slate)
  reflect(DOOR + 0.9, 0.45, 0.92, DARK, 0, HIGH + 0.22, 0.16, FINISH.slate)

  // Architectural plaza bollards framing the approach.
  for (const s of [-1, 1]) {
    for (const z of [2.4, 11.5]) {
      put(0.34, 1.05, 0.34, DARK, s * 7.6, 0.525, z, FINISH.slate)
      put(0.36, 0.08, 0.36, BRASS, s * 7.6, 0.96, z, FINISH.brass)
    }
    put(0.55, 0.32, 0.5, DARK, s * 8.4, 5.4, 0.48, FINISH.slate)
  }

  // Extruded HEMNATH lettering on the roofline (+ mirrored copy for wet floor).
  createLettering(kit)

  // Two parting portal doors meeting at the glowing brass centerline seam (1 instanced draw call + mirror).
  const doorGeom = track(cube.clone())
  const doorFinish = new Float32Array(4 * 4)
  doorFinish.set(FINISH.slate, 0)
  doorFinish.set(FINISH.slate, 4)
  doorFinish.set(FINISH.glow, 8)
  doorFinish.set(FINISH.glow, 12)
  doorGeom.setAttribute('finish', new T.InstancedBufferAttribute(doorFinish, 4))

  const doors = new T.InstancedMesh(doorGeom, surface.architectural, 4)
  const tint = new T.Color()
  doors.setColorAt(0, tint.set(SLATE))
  doors.setColorAt(1, tint.set(SLATE))
  doors.setColorAt(2, tint.set(BRASS))
  doors.setColorAt(3, tint.set(BRASS))
  doors.castShadow = quality.shadows
  doors.receiveShadow = true
  doors.frustumCulled = false
  scene.add(doors)

  let doorMirror = null
  if (quality.reflections) {
    doorMirror = new T.InstancedMesh(doorGeom, surface.reflection, 4)
    doorMirror.setColorAt(0, tint.set(SLATE))
    doorMirror.setColorAt(1, tint.set(SLATE))
    doorMirror.setColorAt(2, tint.set(BRASS))
    doorMirror.setColorAt(3, tint.set(BRASS))
    doorMirror.scale.y = -1
    doorMirror.frustumCulled = false
    scene.add(doorMirror)
  }

  // Wet puddle-masked plaza concrete slab over a deep recessed backing basin.
  const floorGeom = track(new T.PlaneGeometry(160, 40))
  floorGeom.rotateX(-Math.PI / 2)
  floorGeom.setAttribute('finish', new T.InstancedBufferAttribute(new Float32Array(FINISH.floor), 4))
  const plazaFloor = new T.InstancedMesh(floorGeom, surface.puddle, 1)
  plazaFloor.setMatrixAt(0, new T.Matrix4().makeTranslation(0, 0.005, 19.8))
  plazaFloor.setColorAt(0, new T.Color(0x7c8280))
  plazaFloor.renderOrder = 1
  plazaFloor.receiveShadow = true
  plazaFloor.frustumCulled = false
  scene.add(plazaFloor)

  // Subtle brass floor inlay leading across the plaza into the portal seam.
  put(0.08, 0.012, 26, BRASS, 0, 0.008, 13, FINISH.glow)

  const matrix = new T.Matrix4()
  const quat = new T.Quaternion()
  const updateDoors = (mesh, slide) => {
    const half = PANEL_W / 2
    const leftX = -(half + slide)
    const rightX = half + slide
    matrix.compose(new T.Vector3(leftX, HIGH / 2, -0.25), quat, new T.Vector3(PANEL_W, HIGH, 0.26))
    mesh.setMatrixAt(0, matrix)
    matrix.compose(new T.Vector3(rightX, HIGH / 2, -0.25), quat, new T.Vector3(PANEL_W, HIGH, 0.26))
    mesh.setMatrixAt(1, matrix)
    // Glowing brass edge strips along the parting seam.
    matrix.compose(new T.Vector3(-slide - 0.04, HIGH / 2, -0.11), quat, new T.Vector3(0.08, HIGH, 0.04))
    mesh.setMatrixAt(2, matrix)
    matrix.compose(new T.Vector3(slide + 0.04, HIGH / 2, -0.11), quat, new T.Vector3(0.08, HIGH, 0.04))
    mesh.setMatrixAt(3, matrix)
    mesh.instanceMatrix.needsUpdate = true
  }

  return ({ at }) => {
    const open = ramp(0.05, 0.72, at('home'))
    const slide = open * (PANEL_W + 0.2)
    surface.setGap(0.35 + slide)
    updateDoors(doors, slide)
    if (doorMirror) updateDoors(doorMirror, slide)
  }
}
