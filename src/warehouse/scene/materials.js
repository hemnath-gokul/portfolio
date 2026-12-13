import * as T from 'three'

export const BRASS = 0xc9a66b
export const DARK = 0x1a2128
export const LIGHT = 0xeae9e4
export const CONCRETE = 0xc7c8c3
export const SLATE = 0x3b4753
export const CRATES = [0xc4baa6, 0xb5aa94, 0xd1c8b6, 0xa99d86]

// Surface attributes packed into vec4 finish: [grain/stain, panel joints, glow, metallic sheen].
export const FINISH = {
  concrete: [0.85, 1.0, 0.0, 0.08],
  floor: [0.95, 0.8, 0.0, 0.14],
  slate: [0.35, 0.0, 0.0, 0.25],
  metal: [0.22, 0.0, 0.0, 0.65],
  brass: [0.15, 0.0, 0.06, 0.9],
  paper: [0.12, 0.0, 0.0, 0.02],
  glow: [0.0, 0.0, 1.0, 0.0],
}

export const lambert = (color, extra) => new T.MeshLambertMaterial({ color, ...extra })

export function finishForColor(color) {
  if (color === BRASS) return FINISH.brass
  if (color === DARK || color === SLATE) return FINISH.slate
  if (color === CONCRETE || color === 0xdfe0dc || color === 0x757d83) return FINISH.concrete
  if (color === LIGHT) return FINISH.concrete
  return FINISH.paper
}
