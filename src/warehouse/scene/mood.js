import * as T from 'three'
import { EXHIBITS, PLACES, ZONES } from '../config'
import { zAt } from '../plan'
import { mix, nightAt, ramp } from '../route'
import { STATUE } from './figure'
import { GRADUATE } from './graduate'

// Daylight, overcast dusk, and gallery night. All lighting and atmospheric uniforms
// are pure functions of distance walked, so forward and reverse scroll match identically.
export function createMood({ scene, surface, track, quality }, { glow, sky }) {
  const day = new T.Color(0xe2e3df)
  const dusk = new T.Color(0x6b7885)
  const night = new T.Color(0x111820)
  const air = new T.Color()

  const dayZenith = new T.Color(0x9fb3c4)
  const duskZenith = new T.Color(0x32404d)
  const nightZenith = new T.Color(0x0b1016)
  const warmDawn = new T.Color(0xc9a66b)
  const noDawn = new T.Color(0x111820)

  scene.background = air
  scene.fog = new T.Fog(air, 26, 86)
  scene.fog.color = air

  const hemi = track(new T.HemisphereLight(0xffffff, 0xc6c6c9, 2.1))
  const sun = track(new T.DirectionalLight(0xfffaf3, 2.3))
  sun.castShadow = quality.shadows
  sun.shadow.mapSize.set(quality.shadowSize, quality.shadowSize)
  sun.shadow.bias = -0.0006
  sun.shadow.normalBias = 0.03
  Object.assign(sun.shadow.camera, { left: -17, right: 17, top: 17, bottom: -17, near: 1, far: 50 })

  // One spotlight serves the whole walk: the statue in the hall, whichever exhibit is
  // closest to the visitor, then the graduate.
  const lamp = track(new T.SpotLight(0xfff3e2, 0, 24, 0.85, 0.9, 1.4))
  scene.add(hemi, sun, sun.target, lamp, lamp.target)

  const { uniforms } = surface

  return function setMood(metres, cameraPos) {
    const n = nightAt(metres, ZONES)
    if (n < 0.7) air.lerpColors(day, dusk, n / 0.7)
    else air.lerpColors(dusk, night, (n - 0.7) / 0.3)

    if (n < 0.7) uniforms.zenith.value.lerpColors(dayZenith, duskZenith, n / 0.7)
    else uniforms.zenith.value.lerpColors(duskZenith, nightZenith, (n - 0.7) / 0.3)

    uniforms.horizon.value.copy(air)
    uniforms.fogColor.value.copy(air)
    const outdoors = ramp(28, 18, metres) + ramp(176, 188, metres)
    uniforms.dawn.value.lerpColors(noDawn, warmDawn, Math.min(1, outdoors) * 0.55)

    hemi.intensity = mix(2.5, 0.85, n)
    sun.intensity = mix(2.7, 0.45, n)
    uniforms.ambientLevel.value = mix(1.08, 1, n)
    uniforms.sunStrength.value = mix(1.0, 0.25, n)
    uniforms.sunlight.value.setHex(0xfffaf3).lerp(dusk, n * 0.4)
    uniforms.fillColor.value.setHex(0xd4d6d2).lerp(night, n * 0.85)
    glow.color.setHex(0xffffff).lerp(night, n * 0.8)

    sky.position.copy(cameraPos)

    const z = Math.round((zAt(metres) - 5) * 2) / 2
    sun.position.set(9, 17, z + 13)
    sun.target.position.set(-1, 0, z)

    const statue = ramp(24, 32, metres) * ramp(PLACES.press + 6, PLACES.press + 1, metres)
    const graduate = ramp(7, 3, Math.abs(PLACES.school - metres))
    if (statue > 0 || graduate > 0) {
      const { x, z } = statue > 0 ? STATUE : GRADUATE
      lamp.intensity = 80 * Math.max(statue, graduate)
      lamp.position.set(x + 5, 7.2, z + 3.6)
      lamp.target.position.set(x, 4.6, z)
      return
    }
    const from = (exhibit) => Math.abs(exhibit.at - metres)
    const nearest = EXHIBITS.reduce((a, b) => (from(b) < from(a) ? b : a))
    lamp.intensity = 110 * n * ramp(9, 2, from(nearest))
    lamp.position.set(2.5, 8.3, zAt(nearest.at))
    lamp.target.position.set(-5, 2, zAt(nearest.at))
  }
}
