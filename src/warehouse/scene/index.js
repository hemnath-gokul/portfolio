import * as T from 'three'
import { EXHIBITS } from '../config'
import { zAt } from '../plan'
import { clamp, metresAt } from '../route'
import { building } from './building'
import { createCamera } from './camera'
import { createKit } from './kit'
import { createMood } from './mood'
import { parcel, conveyor } from './parcel'
import { detectQuality, stepDown } from './quality'
import { STATIONS } from './stations'
import { corridor } from './zones/corridor'
import { hall } from './zones/hall'
import { plaza } from './zones/plaza'
import { skills } from './zones/skills'
import { terrace } from './zones/terrace'

// Builds the Engineering Pavilion. `stops` are the planned stops that the page shows, in order.
export function buildWarehouse(canvas, stops, qualityOverride) {
  const quality = { ...(qualityOverride ?? detectQuality()) }
  const renderer = new T.WebGLRenderer({ canvas, antialias: true })
  renderer.shadowMap.enabled = quality.shadows
  renderer.shadowMap.type = T.PCFSoftShadowMap
  const state = { ...quality, ratio: Math.min(devicePixelRatio || 1, quality.dprCap) }
  let W = 1
  let H = 1

  const kit = createKit(quality)
  const { scene } = kit
  const setMood = createMood(kit, building(kit))
  conveyor(kit)
  const box = parcel(kit)
  const rooms = [box.move]
  const exhibits = []
  let cam = null
  let pendingFrames = null

  // Answers whether something keeps moving by itself after the visitor stops.
  function move({ i, t, u }, now) {
    const walk = {
      id: stops[i].id,
      next: stops[i + 1]?.id,
      now,
      t,
      u,
      // Progress through a stop: 0 before it, 1 after it.
      at(id) {
        const index = stops.findIndex((stop) => stop.id === id)
        return i === index ? t : i > index ? 1 : 0
      },
    }
    let lively = false
    for (const room of rooms) lively = room(walk) === true || lively
    for (const exhibit of exhibits) {
      const near = i === exhibit.index - 1 ? u - 1 : i === exhibit.index ? t + u : i < exhibit.index ? -1 : 2
      exhibit.move(clamp(near), near)
    }
    return lively
  }

  const yieldSlice = () => new Promise((next) => setTimeout(next, 0))
  let compiled
  let disposed = false

  // The first time three.js draws an object, it sends its shapes and pictures to the graphics
  // card. Doing that for the whole building at once freezes the page, so draw it in small
  // groups, one per task, while the canvas is still hidden.
  async function warmUp(signal) {
    const groups = scene.children.filter((child) => child.visible && !child.isLight)
    const culled = []
    for (const group of groups) {
      group.visible = false
      group.traverse((part) => {
        if (part.frustumCulled) culled.push(part)
        part.frustumCulled = false
      })
    }
    let slice = performance.now()
    let batch = []
    for (const [n, group] of groups.entries()) {
      group.visible = true
      batch.push(group)
      if (batch.length < 4 && n < groups.length - 1) continue
      renderer.render(scene, cam.camera)
      for (const done of batch) done.visible = false
      batch = []
      if (performance.now() - slice < 8) continue
      await yieldSlice()
      if (signal.aborted || disposed) return
      slice = performance.now()
    }
    for (const group of groups) group.visible = true
    for (const part of culled) part.frustumCulled = true
  }

  // Adds what loads in the background, such as the statue. Its shader and pictures are made ready
  // before it is shown, so the walk doesn't stutter when it arrives.
  function welcome(signal, redraw) {
    const gone = () => signal.aborted || disposed
    async function ready(object) {
      if (gone()) return false
      const shaders = renderer.compileAsync(object, cam.camera, scene)
      compiled = Promise.all([compiled, shaders])
      await shaders
      for (const picture of gone() ? [] : kit.texturesOf(object)) {
        renderer.initTexture(picture)
        await yieldSlice()
        if (gone()) break
      }
      if (gone()) return false
      redraw?.()
      return true
    }
    const loads = kit.later.map((load) =>
      load(ready, renderer).catch((reason) => console.warn('Part of the 3D view did not load.', reason)),
    )
    // Loads can share a model, so clean up only when none of them is still using it.
    Promise.all(loads).then(() => disposed && kit.dispose())
  }

  return {
    // Build rooms and exhibits, prepare shaders and paint the atlas across yielded frames, so
    // the main thread stays responsive during 3D startup. `redraw` runs when more arrives later.
    async prepare(signal, redraw) {
      const buildSteps = [
        () => rooms.push(plaza(kit)),
        () => rooms.push(hall(kit)),
        () => rooms.push(skills(kit)),
        ...EXHIBITS.map(({ id, at }) => () => {
          exhibits.push({
            id,
            index: stops.findIndex((stop) => stop.id === id),
            ...STATIONS[id](kit, zAt(at)),
          })
        }),
        () => rooms.push(corridor(kit), terrace(kit)),
        () => {
          kit.assemble()
          cam = createCamera(stops, exhibits, box.group)
          if (pendingFrames) cam.resize(W, H, pendingFrames)
        },
      ]
      let slice = performance.now()
      for (const step of buildSteps) {
        if (signal.aborted) return
        step()
        if (performance.now() - slice >= 8) {
          await yieldSlice()
          slice = performance.now()
        }
      }
      if (signal.aborted) return
      compiled = renderer.compileAsync(scene, cam.camera)
      const asyncTasks = []
      slice = performance.now()
      for (const picture of kit.pictures) {
        if (signal.aborted) return
        if (picture.load) asyncTasks.push(picture.load(signal))
        picture.paint()
        if (performance.now() - slice < 8) continue
        await yieldSlice()
        slice = performance.now()
      }
      kit.flushAtlas()
      await Promise.all([compiled, ...asyncTasks])
      if (signal.aborted || disposed) return
      await warmUp(signal)
      welcome(signal, redraw)
    },
    // Three.js keeps checking on shaders until compiled, so wait before disposing.
    async dispose() {
      disposed = true
      await compiled?.catch(() => {})
      kit.dispose()
      scene.traverse((object) => {
        object.geometry?.dispose()
        object.dispose?.()
        for (const material of [object.material].flat()) {
          material?.map?.dispose()
          material?.dispose()
        }
      })
      renderer.dispose()
    },
    resize(w, h, free) {
      W = w
      H = h
      pendingFrames = free
      cam?.resize(w, h, free)
      renderer.setDrawingBufferSize(W, H, state.ratio)
    },
    draw(position, now) {
      if (!cam) return false
      const metres = metresAt(position, stops)
      cam.pose(position, metres)
      const lively = move(position, now)
      setMood(metres, cam.camera.position)
      renderer.render(scene, cam.camera)
      return lively
    },
    drawCalls() {
      return renderer.info.render.calls
    },
    quality() {
      return { ...state }
    },
    cheaper() {
      const changed = stepDown(state)
      if (changed === 'ratio') renderer.setDrawingBufferSize(W, H, state.ratio)
      else if (changed === 'reflections') kit.setReflect(false)
      else if (changed === 'shadows') renderer.shadowMap.enabled = false
    },
  }
}
