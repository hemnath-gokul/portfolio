import * as T from 'three'
import { EXHIBITS, PLACES, SHELVES, ZONES } from '../config'
import { zAt } from '../plan'
import { mix, ramp, settle } from '../route'
import { END } from './building'

// Each stop starts and ends with the camera at [side, height], looking at a point. The plan
// decides how far along the walk the camera is.
function viewsOf(exhibits) {
  const press = zAt(PLACES.press)
  const [firstBay, lastBay] = [SHELVES[0], SHELVES.at(-1)].map(zAt)
  const gallery = zAt(ZONES.find(({ id }) => id === 'projects').from)
  const school = zAt(PLACES.school)
  const last = zAt(PLACES.profiles ?? PLACES.certificates ?? PLACES.school)
  return {
    home: [[0, 3.4], [0, 3.5, 0], [0, 3.1], [0, 2.4, -6]],
    about: [[3.6, 3.3], [-2.5, 2.6, press + 1], [3.3, 3.1], [-2.5, 2.6, press + 0.6]],
    approach: [[3.4, 2.8], [-0.4, 1.7, press - 7], [3.2, 2.6], [-0.4, 1.7, press - 9.5]],
    expertise: [[4.8, 3.6], [-4.7, 3.6, firstBay], [4.8, 3.6], [-4.7, 3.6, lastBay]],
    projects: [[1.8, 3.4], [-0.6, 2.7, gallery - 18], [1.6, 3.3], [-0.6, 2.7, gallery - 20]],
    ...Object.fromEntries(exhibits.map(({ id, view }) => [id, view])),
    journey: [[5, 3.9], [-4.5, 3.25, school], [4.4, 3], [-4.5, 2.6, last]],
    contact: [[2.7, 2.9], [0, 1.9, END + 4.5], [1.9, 2.5], [0, 1.9, END + 4.5]],
  }
}

// The parcel stays ahead of the camera and never turns back. In the gallery it waits just past
// each exhibit, so that it never stands in front of one.
function parcelPath() {
  const press = zAt(PLACES.press)
  const [firstBay, lastBay] = [SHELVES[0], SHELVES.at(-1)].map(zAt)
  const school = zAt(PLACES.school)
  const last = zAt(PLACES.profiles ?? PLACES.certificates ?? PLACES.school)
  return {
    home: (t) => mix(16, -1, ramp(0.2, 1, t)),
    about: (t) => mix(press + 1.6, press, ramp(0, 0.4, t)) - 2 * ramp(0.72, 1, t),
    approach: (t) => press - mix(5.5, 8, t),
    expertise: (t) => mix(firstBay, lastBay, t) - 1.6,
    projects: (t) => zAt(EXHIBITS[0].at) + mix(5, 4, t),
    ...Object.fromEntries(EXHIBITS.map(({ id, at }) => [id, (t) => zAt(at) - mix(3.8, 4.6, t)])),
    journey: (t) => mix(school + 3.5, last - 3.5, t),
    contact: (t) => END + mix(7.5, 6.4, t),
  }
}

// Places the camera and the parcel for each position on the walk.
export function createCamera(stops, exhibits, parcel) {
  const camera = new T.PerspectiveCamera(50, 1, 0.1, 88)
  const views = viewsOf(exhibits)
  const path = parcelPath()
  const shots = stops.map(({ id }) => views[id].map(([x, y, z = 0]) => new T.Vector3(x, y, z)))
  const place = new T.Vector3()
  const look = new T.Vector3()
  let W = 1
  let H = 1
  let frames = []

  return {
    camera,
    // `free` lists, for each stop, the part of the screen that the text leaves to the scene.
    resize(w, h, free) {
      W = w
      H = h
      frames = free
    },
    pose({ i, t, u }, metres) {
      const at = settle(t, stops[i].pauses)
      const shot = shots[i]
      place.lerpVectors(shot[0], shot[2], at)
      look.lerpVectors(shot[1], shot[3], at)
      let frame = frames[i]
      let z = path[stops[i].id](at)
      if (u > 0) {
        const e = ramp(0, 1, u)
        const next = shots[i + 1]
        const other = frames[i + 1]
        place.lerp(next[0], e)
        look.lerp(next[1], e)
        // Turn to face the way ahead between stops.
        const turn = Math.sin(Math.PI * e)
        look.x = mix(look.x, 0, turn * 0.6)
        look.z -= turn * 7
        z = mix(z, path[stops[i + 1].id](0), e)
        frame = Object.fromEntries(Object.keys(frame).map((key) => [key, mix(frame[key], other[key], e)]))
      }
      place.z = zAt(metres)
      // A field of view wide enough for the part of the screen the text leaves free.
      const half = Math.max((0.56 * H) / frame.w, (0.4 * H) / frame.h)
      camera.fov = Math.min(130, (2 * Math.atan(half) * 180) / Math.PI)
      camera.aspect = W / H
      camera.setViewOffset(W, H, W / 2 - frame.x, H / 2 - frame.y, W, H)
      camera.position.copy(place)
      camera.lookAt(look)
      parcel.position.z = z
    },
  }
}
