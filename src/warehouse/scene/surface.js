import * as T from 'three'
import { zAt } from '../plan'

// Unified architectural shader system:
// - Cast concrete panels with formwork joints, tie holes, and subtle mineral grain
// - Local lightmap (`plan`) computed from ZONES + EXHIBITS plus daylight spill through the portal
// - Puddle-masked wet plaza concrete that reveals planar inverted reflections without a second pass
// - Instanced texture-atlas rendering (#define SIGN) so static plaques and skill cards share 1 draw call

const SKY_GLSL = /* glsl */ `
uniform vec3 horizon, zenith, dawn;
vec3 skyAt(vec3 way) {
  float high = clamp(way.y, 0.0, 1.0);
  float ahead = max(dot(normalize(vec2(way.x, way.z) + vec2(1e-5)), vec2(0.0, -1.0)), 0.0);
  return mix(horizon, zenith, pow(high, 0.6)) + dawn * pow(ahead, 5.0) * exp(-high * 6.0);
}
vec3 exposed(vec3 color) {
  vec3 over = max(color - 0.72, 0.0);
  return min(color, 0.72) + 0.28 * (1.0 - exp(-over / 0.28));
}
`

const VERTEX_GLSL = /* glsl */ `
#include <common>
#include <shadowmap_pars_vertex>
attribute vec4 finish;
varying vec3 vPlace, vFacing, vTint, vWithin, vHalf, vEye, vWorld;
varying vec4 vFinish;
#ifdef SIGN
attribute vec4 patch_;
varying vec2 vInk;
#endif

void main() {
  #ifdef USE_INSTANCING
  mat3 turn = mat3(instanceMatrix);
  vec3 size = vec3(length(turn[0]), length(turn[1]), length(turn[2]));
  vec4 place = instanceMatrix * vec4(position, 1.0);
  vec3 instNormal = turn * (normal / max(size * size, vec3(1e-6)));
  #ifdef USE_INSTANCING_COLOR
  vTint = instanceColor;
  #else
  vTint = vec3(1.0);
  #endif
  #else
  mat3 turn = mat3(1.0);
  vec3 size = vec3(1.0);
  vec4 place = vec4(position, 1.0);
  vec3 instNormal = normal;
  vTint = vec3(1.0);
  #endif

  vec4 world = modelMatrix * place;
  vPlace = place.xyz;
  vWorld = world.xyz;
  vFacing = instNormal;
  vFinish = finish;
  vWithin = position * size;
  vHalf = size * 0.5 + abs(normal) * 1e3;
  vEye = vec3(cameraPosition.x, cameraPosition.y * modelMatrix[1][1], cameraPosition.z);

  #ifdef SIGN
  vInk = patch_.xy + uv * patch_.zw;
  #endif

  #if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 0
  vec3 lifted = vPlace + normalize(vFacing) * directionalLightShadows[0].shadowNormalBias;
  vDirectionalShadowCoord[0] = directionalShadowMatrix[0] * vec4(lifted, 1.0);
  #endif

  gl_Position = projectionMatrix * modelViewMatrix * place;
}
`

const FRAGMENT_GLSL = /* glsl */ `
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <shadowmap_pars_fragment>
uniform sampler2D plan, grain;
uniform vec4 bounds;
uniform float back, gap, shade, edges, mirror, puddleScale, reflectOn, ambientLevel, sunStrength;
uniform vec3 sunlight, fillColor, fogColor;
uniform vec2 fogRange;
varying vec3 vPlace, vFacing, vTint, vWithin, vHalf, vEye, vWorld;
varying vec4 vFinish;

#ifdef SIGN
uniform sampler2D atlas;
varying vec2 vInk;
#endif

${SKY_GLSL}

void main() {
  // Reflected geometry sits below y = 0; clip anything poking above ground.
  if (mirror > 0.5 && vWorld.y > 0.02) discard;

  vec3 p = vPlace;
  vec3 n = normalize(vFacing);
  vec3 toEye = vEye - p;
  float far = max(length(toEye), 1e-4);
  toEye /= far;
  vec3 tint = vTint;
  float alpha = 1.0;

  #ifdef SIGN
  vec4 ink = texture2D(atlas, vInk);
  if (ink.a < 0.05) discard;
  alpha = ink.a;
  tint *= ink.rgb / max(ink.a, 0.004);
  #else
  vec3 axis = abs(n);
  vec2 at = axis.y > 0.7 ? p.xz : axis.x > 0.7 ? p.zy : p.xy;
  float pixel = length(fwidth(at)) * 0.7 + 1e-4;
  vec3 soft = texture2D(grain, at / 11.0).rgb;
  vec3 fine = texture2D(grain, at / 1.9).rgb;

  // Concrete mineral variation + streaks
  tint *= 1.0 + vFinish.x * ((soft.g - 0.5) * 0.34 + (fine.r - 0.5) * 0.24 + (soft.b - 0.5) * 0.14 * (1.0 - axis.y));

  // Formwork panel joints and recessed tie holes
  if (vFinish.y > 0.0) {
    vec2 panel = axis.y > 0.7 ? vec2(3.0) : vec2(2.4, 1.6);
    vec2 cell = at / panel;
    vec2 edge = (0.5 - abs(fract(cell) - 0.5)) * panel;
    float joint = (1.0 - smoothstep(0.008, 0.008 + pixel, min(edge.x, edge.y))) * min(1.0, 0.02 / pixel);
    float tie = (1.0 - smoothstep(0.026, 0.026 + pixel, length(edge - vec2(0.42, 0.36)))) * min(1.0, 0.04 / pixel);
    float batch = fract(sin(dot(floor(cell), vec2(12.99, 78.23))) * 43758.5);
    tint *= (1.0 + (batch - 0.5) * 0.08 * vFinish.y) * (1.0 - vFinish.y * (joint * 0.42 + tie * 0.34 * (1.0 - axis.y)));
  }

  // Subtle edge highlight on architectural blocks
  vec3 side = vHalf - abs(vWithin);
  float rim = 1.0 - smoothstep(0.0, 0.022 + pixel, min(side.x, min(side.y, side.z)));
  tint *= 1.0 + edges * rim * 0.22 * min(1.0, 0.03 / pixel);
  #endif

  // Sample architectural light plan along X/Z
  vec4 light = texture2D(plan, clamp((p.xz - bounds.xy) / bounds.zw, 0.0, 1.0));
  vec3 roomLight = light.rgb * 1.45;

  // Daylight pouring from the bright Entrance Hall through the parting portal onto the plaza
  if (p.z > -0.2) {
    float spread = max(atan(p.x + gap, max(p.z + 0.5, 0.2)) - atan(p.x - gap, max(p.z + 0.5, 0.2)), 0.0) / 3.1415926;
    roomLight += vec3(1.0, 0.94, 0.84) * 1.35 * spread * smoothstep(8.8, 5.2, p.y) * clamp(0.75 - n.z, 0.0, 1.0);
  }

  // Directional sun + shadow map + hemisphere fill
  float shadow = 1.0;
  #if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 0
  shadow = getShadow(
    directionalShadowMap[0],
    directionalLightShadows[0].shadowMapSize,
    directionalLightShadows[0].shadowBias,
    directionalLightShadows[0].shadowRadius,
    vDirectionalShadowCoord[0]
  );
  #endif

  vec3 sunDir = normalize(vec3(0.42, 0.78, 0.46));
  float ndl = max(dot(n, sunDir), 0.0);
  float sunVis = mix(0.2, 1.0, shadow) * light.a * sunStrength;
  vec3 diffuse = tint * (roomLight * (0.76 + 0.24 * n.y) * ambientLevel + sunlight * ndl * sunVis + fillColor * (0.5 + 0.5 * n.y));

  // Subtle ambient occlusion near floor / ceiling / side wall corners indoors
  if (p.z < 0.0 && p.z > back) {
    float wallGap = max(0.0, 9.25 - abs(p.x));
    float vertGap = min(max(0.0, p.y), max(0.0, 8.9 - p.y));
    float ao = smoothstep(0.0, 1.2, min(wallGap, vertGap) + 0.28);
    diffuse *= mix(1.0 - shade, 1.0, ao);
  }

  // Metallic / specular sky catch
  vec3 reflDir = reflect(-toEye, n);
  float fresnel = pow(1.0 - max(dot(n, toEye), 0.0), 4.0);
  vec3 spec = skyAt(reflDir) * (0.04 + 0.55 * vFinish.w) * fresnel;

  vec3 color = mix(diffuse + spec, tint * 1.15, vFinish.z);

  #ifdef PUDDLE
  vec3 wp = texture2D(grain, p.xz / 16.0).rgb;
  vec3 wp2 = texture2D(grain, p.xz / 5.5 + vec2(0.37, 0.71)).rgb;
  float mask = wp.g * 0.65 + wp2.r * 0.35;
  // Concentrates puddles gently down the plaza approach and near the portal reflection zone
  float centerBias = smoothstep(18.0, 2.0, abs(p.x)) * smoothstep(30.0, 1.0, p.z);
  float wet = smoothstep(0.38, 0.72, mask + centerBias * 0.24) * puddleScale;
  vec3 ripple = normalize(vec3((wp2.r - 0.5) * 0.025, 1.0, (wp2.b - 0.5) * 0.025));
  vec3 puddleSky = skyAt(reflect(-toEye, ripple));
  float puddleFresnel = 0.18 + 0.72 * pow(1.0 - max(dot(ripple, toEye), 0.0), 3.0);
  vec3 wetColor = mix(color * 0.42, puddleSky * 0.92, puddleFresnel * 0.52);
  color = mix(color, wetColor, wet);
  alpha = 1.0 - wet * reflectOn * 0.54;
  #endif

  // Mirror attenuation: reflected parts below y = 0 soften with depth into wet concrete
  if (mirror > 0.5) {
    float fade = smoothstep(-15.0, -0.1, vWorld.y);
    color = mix(horizon * 0.55, color * 0.85, fade);
  }

  // Atmospheric distance haze matching sky horizon
  float fogDist = length(cameraPosition - vWorld);
  float fogAmt = smoothstep(fogRange.x, fogRange.y, fogDist);
  vec3 finalFog = mix(fogColor, skyAt(normalize(vWorld - cameraPosition)), 0.35);
  color = mix(exposed(color), finalFog, fogAmt);

  gl_FragColor = vec4(color, alpha);
  #include <dithering_fragment>
}
`

const SKY_VERTEX = /* glsl */ `
varying vec3 vDir;
void main() {
  vec4 world = modelMatrix * vec4(position, 1.0);
  vDir = position;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`

const SKY_FRAGMENT = /* glsl */ `
varying vec3 vDir;
${SKY_GLSL}
void main() {
  gl_FragColor = vec4(exposed(skyAt(normalize(vDir))), 1.0);
}
`

// Smooth 128x128 tileable multi-channel procedural concrete noise texture (zero downloads).
export function createGrainTexture() {
  const size = 128
  const data = new Uint8Array(size * size * 4)
  const hash = (x, y, s) => {
    const n = Math.sin(((x & 255) * 127.1 + (y & 255) * 311.7 + s * 74.7)) * 43758.5453
    return n - Math.floor(n)
  }
  const valueNoise = (u, v, period, seed) => {
    const x = u * period
    const y = v * period
    const x0 = Math.floor(x) % period
    const y0 = Math.floor(y) % period
    const x1 = (x0 + 1) % period
    const y1 = (y0 + 1) % period
    const fx = x - Math.floor(x)
    const fy = y - Math.floor(y)
    const sx = fx * fx * (3 - 2 * fx)
    const sy = fy * fy * (3 - 2 * fy)
    const n00 = hash(x0, y0, seed)
    const n10 = hash(x1, y0, seed)
    const n01 = hash(x0, y1, seed)
    const n11 = hash(x1, y1, seed)
    return (n00 * (1 - sx) + n10 * sx) * (1 - sy) + (n01 * (1 - sx) + n11 * sx) * sy
  }
  for (let y = 0; y < size; y++) {
    const v = y / size
    for (let x = 0; x < size; x++) {
      const u = x / size
      const fine = valueNoise(u, v, 32, 1) * 0.65 + valueNoise(u, v, 64, 2) * 0.35
      const broad = valueNoise(u, v, 8, 3) * 0.6 + valueNoise(u, v, 16, 4) * 0.4
      const streak = valueNoise(u, v * 0.25, 16, 5)
      const i = (y * size + x) * 4
      data[i] = Math.round(fine * 255)
      data[i + 1] = Math.round(broad * 255)
      data[i + 2] = Math.round(streak * 255)
      data[i + 3] = 255
    }
  }
  const tex = new T.DataTexture(data, size, size, T.RGBAFormat)
  tex.wrapS = tex.wrapT = T.RepeatWrapping
  tex.magFilter = T.LinearFilter
  tex.minFilter = T.LinearMipmapLinearFilter
  tex.generateMipmaps = true
  tex.needsUpdate = true
  return tex
}

// Architectural light plan computed directly from ZONES and EXHIBITS.
export function createPlanTexture(zones, exhibits, bounds) {
  const W = 32
  const H = 128
  const data = new Uint8Array(W * H * 4)
  const smooth = (a, b, t) => {
    const x = Math.min(1, Math.max(0, (t - a) / (b - a)))
    return x * x * (3 - 2 * x)
  }
  const gallery = zones.find(({ id }) => id === 'projects')
  const terrace = zones.at(-1)
  for (let row = 0; row < H; row++) {
    const v = (row + 0.5) / H
    const z = bounds.y + v * bounds.w
    const metres = zAt(0) - z
    const inPlaza = smooth(-1, 3, z)
    const inGallery = smooth(gallery.from - 3, gallery.from + 4, metres) * (1 - smooth(gallery.to - 4, gallery.to + 3, metres))
    const onTerrace = smooth(terrace.from - 2, terrace.from + 3, metres)

    // Base ambient fill: pale warm daylight in halls, cool overcast outdoors, moody dark in gallery
    let r = 0.72 * (1 - inGallery * 0.72)
    let g = 0.72 * (1 - inGallery * 0.7)
    let b = 0.71 * (1 - inGallery * 0.64)
    if (inPlaza > 0 || onTerrace > 0) {
      const out = Math.max(inPlaza, onTerrace)
      r = r * (1 - out) + 0.56 * out
      g = g * (1 - out) + 0.59 * out
      b = b * (1 - out) + 0.63 * out
    }
    const sunVis = Math.max(inPlaza, onTerrace, (1 - inGallery) * 0.35)

    for (let col = 0; col < W; col++) {
      const u = (col + 0.5) / W
      const x = bounds.x + u * bounds.z
      let lr = r
      let lg = g
      let lb = b
      // A warm pool of light on each gallery exhibit, wide enough to reach the wall and the floor
      if (inGallery > 0.05) {
        for (const exhibit of exhibits) {
          const ez = zAt(exhibit.at)
          const d2 = ((x + 5.5) * 0.2) ** 2 + ((z - ez) * 0.17) ** 2
          const pool = Math.exp(-d2) * inGallery
          lr += 0.65 * pool
          lg += 0.58 * pool
          lb += 0.48 * pool
        }
      }
      const idx = (row * W + col) * 4
      data[idx] = Math.min(255, Math.round(lr * 255))
      data[idx + 1] = Math.min(255, Math.round(lg * 255))
      data[idx + 2] = Math.min(255, Math.round(lb * 255))
      data[idx + 3] = Math.min(255, Math.round(sunVis * 255))
    }
  }
  const tex = new T.DataTexture(data, W, H, T.RGBAFormat)
  tex.magFilter = T.LinearFilter
  tex.minFilter = T.LinearFilter
  tex.needsUpdate = true
  return tex
}

export function createSurfaceSystem({ zones, exhibits, bounds, back, atlasTexture, reflections }) {
  const grain = createGrainTexture()
  const plan = createPlanTexture(zones, exhibits, bounds)

  const shared = T.UniformsUtils.merge([
    T.UniformsLib.lights,
    {
      plan: { value: plan },
      grain: { value: grain },
      bounds: { value: new T.Vector4(bounds.x, bounds.y, bounds.z, bounds.w) },
      back: { value: back },
      gap: { value: 6.3 },
      shade: { value: 0.36 },
      edges: { value: 0.5 },
      mirror: { value: 0 },
      puddleScale: { value: 1 },
      reflectOn: { value: reflections ? 1 : 0 },
      ambientLevel: { value: 1 },
      sunStrength: { value: 1 },
      sunlight: { value: new T.Color(0xfffaf3) },
      fillColor: { value: new T.Color(0x303942) },
      fogColor: { value: new T.Color(0x53616d) },
      fogRange: { value: new T.Vector2(28, 92) },
      horizon: { value: new T.Color(0x6c7781) },
      zenith: { value: new T.Color(0x283440) },
      dawn: { value: new T.Color(0xd2ad78) },
      atlas: { value: atlasTexture },
    },
  ])

  const make = (extra = {}) =>
    new T.ShaderMaterial({
      uniforms: T.UniformsUtils.clone(shared),
      vertexShader: VERTEX_GLSL,
      fragmentShader: FRAGMENT_GLSL,
      lights: true,
      extensions: { derivatives: true },
      ...extra,
    })

  // Share uniform object references across materials so mood updates propagate in O(1).
  const link = (material, overrides = {}) => {
    for (const [k, v] of Object.entries(shared)) {
      if (k in overrides) material.uniforms[k] = { value: overrides[k] }
      else material.uniforms[k] = v
    }
    return material
  }

  const architectural = link(make())
  const reflection = link(make({ side: T.BackSide }), { mirror: 1 })
  const puddle = link(
    make({
      defines: { PUDDLE: 1 },
      transparent: true,
      depthWrite: false,
      blending: T.CustomBlending,
      blendSrc: T.SrcAlphaFactor,
      blendDst: T.OneMinusSrcAlphaFactor,
      blendSrcAlpha: T.ZeroFactor,
      blendDstAlpha: T.OneFactor,
    }),
  )
  const sign = link(
    make({
      defines: { SIGN: 1 },
      transparent: true,
      blending: T.CustomBlending,
      blendSrc: T.SrcAlphaFactor,
      blendDst: T.OneMinusSrcAlphaFactor,
      blendSrcAlpha: T.ZeroFactor,
      blendDstAlpha: T.OneFactor,
    }),
  )
  const sky = new T.ShaderMaterial({
    uniforms: {
      horizon: shared.horizon,
      zenith: shared.zenith,
      dawn: shared.dawn,
    },
    vertexShader: SKY_VERTEX,
    fragmentShader: SKY_FRAGMENT,
    side: T.BackSide,
    depthTest: false,
    depthWrite: false,
  })

  return {
    uniforms: shared,
    architectural,
    reflection,
    puddle,
    sign,
    sky,
    setGap(gap) {
      shared.gap.value = gap
    },
    setReflect(on) {
      shared.reflectOn.value = on ? 1 : 0
    },
    dispose() {
      grain.dispose()
      plan.dispose()
      architectural.dispose()
      reflection.dispose()
      puddle.dispose()
      sign.dispose()
      sky.dispose()
    },
  }
}
