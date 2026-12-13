export const LOADER_TIMEOUT_MS = 6000

// Pure progress & state machine for the opening loader, free of asset imports so Node can unit test it.
export function createLoaderState(onUpdate) {
  const milestones = new Set()
  let done = false
  let pct = 0

  function emit(status) {
    onUpdate?.({ pct, done, status })
  }

  return {
    progress() {
      return pct
    },
    isDone() {
      return done
    },
    reach(name, weight, status) {
      if (done || milestones.has(name)) return pct
      milestones.add(name)
      pct = Math.min(100, Math.max(pct, weight))
      if (pct >= 100) done = true
      emit(status)
      return pct
    },
    finish(reason = 'complete') {
      if (done) return pct
      done = true
      pct = 100
      emit(reason)
      return pct
    },
  }
}
