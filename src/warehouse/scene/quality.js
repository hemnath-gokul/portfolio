// Device capability tiers and adaptive resolution / effect step-downs.

export function selectQuality({ width = 1440, height = 900, coarse = false, memory = 8, cores = 8 } = {}) {
  const low =
    width < 896 ||
    height < 520 ||
    coarse ||
    (typeof memory === 'number' && memory <= 4) ||
    (typeof cores === 'number' && cores <= 2)
  return {
    tier: low ? 'low' : 'high',
    dprCap: low ? 1.2 : 1.5,
    minDpr: 0.75,
    shadows: !low,
    shadowSize: low ? 512 : 1024,
    reflections: !low,
    anisotropy: low ? 2 : 8,
    atlasSize: 1024,
  }
}

export function detectQuality() {
  const coarse = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches
  const width = typeof innerWidth === 'number' ? innerWidth : 1440
  const height = typeof innerHeight === 'number' ? innerHeight : 900
  const memory = typeof navigator === 'object' && 'deviceMemory' in navigator ? navigator.deviceMemory : 8
  const cores = typeof navigator === 'object' && 'hardwareConcurrency' in navigator ? navigator.hardwareConcurrency : 8
  return selectQuality({ width, height, coarse, memory, cores })
}

// Lowers rendering cost step by step when frame times exceed budget.
// Returns true if a visible setting changed.
export function stepDown(state) {
  if (state.ratio > state.minDpr + 0.005) {
    state.ratio = Math.max(state.minDpr, Math.round(state.ratio * 80) / 100)
    return 'ratio'
  }
  if (state.reflections) {
    state.reflections = false
    return 'reflections'
  }
  if (state.shadows) {
    state.shadows = false
    return 'shadows'
  }
  return null
}
