import * as T from 'three'
import { EXHIBITS } from '../config'
import { zAt } from '../plan'
import { clamp, metresAt } from '../route'
import { building } from './building'
import { createCamera } from './camera'
import { createKit } from './kit'
import { createMood } from './mood'
import { conveyor, parcel } from './parcel'
import { STATIONS } from './stations'
import { corridor } from './zones/corridor'
import { hall } from './zones/hall'
import { plaza } from './zones/plaza'
import { skills } from './zones/skills'
import { terrace } from './zones/terrace'

// Builds the pavilion. `stops` are the planned stops that the page shows, in order.
export function buildWarehouse(canvas, stops) {
  const renderer = new T.WebGLRenderer({ canvas, antialias: true })
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFSoftShadowMap
  let ratio = Math.min(devicePixelRatio, innerWidth < 896 ? 1.2 : 1.5)
  let W = 1
  let H = 1

  const kit = createKit()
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
    // The slow work before the first frame. The graphics driver compiles in the background
    // and the pictures are drawn a few at a time, so the page stays responsive. Set the size
    // first: changing it later would make the page wait for all of this work to finish.
    async prepare(signal) {
      compiled = renderer.compileAsync(scene, camera)
      let slice = performance.now()
      for (const picture of kit.pictures) {
        if (signal.aborted) return
        picture.paint()
        if (performance.now() - slice < 8) continue
        await new Promise((next) => setTimeout(next))
        slice = performance.now()
      }
      await compiled
    },
    // Three.js keeps checking on the shaders until they are compiled, so they have to stay until then.
    async dispose() {
      await compiled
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
      renderer.setDrawingBufferSize(W, H, ratio)
    },
    draw(position) {
      const metres = metresAt(position, stops)
      pose(position, metres)
      move(position)
      setMood(metres)
      renderer.render(scene, camera)
    },
    cheaper() {
      if (ratio > 0.8) {
        ratio = Math.max(0.75, ratio * 0.8)
        renderer.setDrawingBufferSize(W, H, ratio)
      }
    },
  }
}
