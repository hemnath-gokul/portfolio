import * as T from 'three'

export const BRASS = 0xc9a66b
export const DARK = 0x1a2128
export const LIGHT = 0xeae9e4
export const CONCRETE = 0xc7c8c3
export const SLATE = 0x3b4753
export const CRATES = [0xc4baa6, 0xb5aa94, 0xd1c8b6, 0xa99d86]

export const lambert = (color, extra) => new T.MeshLambertMaterial({ color, ...extra })
