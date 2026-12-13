import * as T from 'three'
import { EXHIBITS, ZONES } from '../config'
import { zAt } from '../plan'
import { mix, nightAt, ramp } from '../route'

// Daylight, dusk and night. The light depends only on how far the visitor has walked.
export function createMood({ scene }, glow) {
  const day = new T.Color(0xe2e3df)
  const dusk = new T.Color(0x53616d)
  const night = new T.Color(0x111820)
  const air = new T.Color()
  scene.background = air
  scene.fog = new T.Fog(air, 26, 82)
  // Fog copies the color it is given. Share it instead, so it follows the light.
  scene.fog.color = air

  const hemi = new T.HemisphereLight(0xffffff, 0xc6c6c9, 2.1)
  const sun = new T.DirectionalLight(0xfffaf3, 2.3)
  sun.castShadow = true
  sun.shadow.mapSize.set(1024, 1024)
  sun.shadow.bias = -0.0006
  sun.shadow.normalBias = 0.03
  Object.assign(sun.shadow.camera, { left: -17, right: 17, top: 17, bottom: -17, near: 1, far: 50 })
  // One lamp stands in for all of them: it lights the exhibit nearest the visitor.
  const lamp = new T.SpotLight(0xfff3e2, 0, 24, 0.85, 0.9, 1.4)
  scene.add(hemi, sun, sun.target, lamp, lamp.target)

  return function setMood(metres) {
    const n = nightAt(metres, ZONES)
    if (n < 0.7) air.lerpColors(day, dusk, n / 0.7)
    else air.lerpColors(dusk, night, (n - 0.7) / 0.3)
    hemi.intensity = mix(2.5, 0.8, n)
    sun.intensity = mix(2.7, 0.4, n)
    glow.color.setHex(0xffffff).lerp(night, n * 0.8)
    const z = Math.round((zAt(metres) - 5) * 2) / 2
    sun.position.set(9, 17, z + 13)
    sun.target.position.set(-1, 0, z)

    const from = (exhibit) => Math.abs(exhibit.at - metres)
    const nearest = EXHIBITS.reduce((a, b) => (from(b) < from(a) ? b : a))
    lamp.intensity = 110 * n * ramp(9, 2, from(nearest))
    lamp.position.set(2.5, 8.3, zAt(nearest.at))
    lamp.target.position.set(-5, 2, zAt(nearest.at))
  }
}
