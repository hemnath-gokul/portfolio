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
  const front = plaza(kit)
  conveyor(kit)
  const box = parcel(kit)
  const rooms = [front, box.move, hall(kit), skills(kit)]
  const exhibits = EXHIBITS.map(({ id, at }) => ({
    id,
    index: stops.findIndex((stop) => stop.id === id),
    ...STATIONS[id](kit, zAt(at)),
  }))
  rooms.push(corridor(kit), terrace(kit))
  kit.assemble()
  const { camera, pose, resize } = createCamera(stops, exhibits, box.group)

  function move({ i, t, u }) {
    const walk = {
      id: stops[i].id,
      t,
      u,
      // Progress through a stop: 0 before it, 1 after it.
      at(id) {
        const index = stops.findIndex((stop) => stop.id === id)
        return i === index ? t : i > index ? 1 : 0
      },
    }
    for (const room of rooms) room(walk)
    for (const exhibit of exhibits) {
      const near = i === exhibit.index - 1 ? u - 1 : i === exhibit.index ? t + u : i < exhibit.index ? -1 : 2
      exhibit.move(clamp(near), near)
    }
  }

  let compiled
  return {
    // Prepare shaders, atlas paintings, and optional portrait texture without blocking the main thread.
    async prepare(signal) {
      compiled = renderer.compileAsync(scene, camera)
      const asyncTasks = []
      let slice = performance.now()
      for (const picture of kit.pictures) {
        if (signal.aborted) return
        if (picture.load) asyncTasks.push(picture.load(signal))
        picture.paint()
        if (performance.now() - slice < 8) continue
        await new Promise((next) => setTimeout(next))
        slice = performance.now()
      }
      kit.flushAtlas()
      await Promise.all([compiled, ...asyncTasks])
    },
    // Three.js keeps checking on shaders until compiled, so wait before disposing.
    async dispose() {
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
      resize(w, h, free)
      renderer.setDrawingBufferSize(W, H, state.ratio)
    },
    draw(position) {
      const metres = metresAt(position, stops)
      pose(position, metres)
      move(position)
      setMood(metres, camera.position)
      renderer.render(scene, camera)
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
