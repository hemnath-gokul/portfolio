// Synthesized architectural soundscape generated locally via Web Audio API.
// Zero audio context or network requests are created until explicitly activated.

export function createAmbience() {
  let ctx = null
  let master = null
  let filter = null
  let oscLow = null
  let oscFifth = null
  let lfo = null
  let active = false
  let rest = 0
  let tone = 'night'

  function ensureGraph() {
    if (ctx) return true
    const AudioCtx = window.AudioContext || window.webkitAudioContext
    if (!AudioCtx) return false
    ctx = new AudioCtx()

    master = ctx.createGain()
    master.gain.value = 0

    filter = ctx.createBiquadFilter()
    filter.type = 'lowpass'
    filter.frequency.value = tone === 'day' ? 420 : 240
    filter.Q.value = 0.7

    oscLow = ctx.createOscillator()
    oscLow.type = 'sine'
    oscLow.frequency.value = 82.41 // E2 architectural room resonance

    oscFifth = ctx.createOscillator()
    oscFifth.type = 'triangle'
    oscFifth.frequency.value = 123.47 // B2 gentle fifth harmonic

    const fifthGain = ctx.createGain()
    fifthGain.gain.value = 0.22

    lfo = ctx.createOscillator()
    lfo.type = 'sine'
    lfo.frequency.value = 0.11

    const lfoGain = ctx.createGain()
    lfoGain.gain.value = 45
    lfo.connect(lfoGain)
    lfoGain.connect(filter.frequency)

    oscLow.connect(filter)
    oscFifth.connect(fifthGain)
    fifthGain.connect(filter)
    filter.connect(master)
    master.connect(ctx.destination)

    oscLow.start()
    oscFifth.start()
    lfo.start()
    return true
  }

  function applyLevel(target) {
    if (!ctx || !master) return
    master.gain.setTargetAtTime(target, ctx.currentTime, 0.25)
  }

  function fadeIn() {
    clearTimeout(rest)
    ctx.resume?.().catch(() => {})
    applyLevel(0.035)
  }

  // Once it is silent, stop the audio engine as well, so that it uses no power.
  function fadeOut() {
    applyLevel(0)
    clearTimeout(rest)
    rest = setTimeout(() => ctx?.suspend?.().catch(() => {}), 1500)
  }

  function onVisibility() {
    if (!ctx || !active) return
    if (document.hidden) fadeOut()
    else fadeIn()
  }

  return {
    isActive() {
      return active
    },
    start(nextTone = 'night') {
      tone = nextTone
      if (!ensureGraph()) return false
      active = true
      document.addEventListener('visibilitychange', onVisibility)
      if (!document.hidden) fadeIn()
      return true
    },
    setTone(nextTone) {
      tone = nextTone
      if (!ctx || !filter) return
      filter.frequency.setTargetAtTime(nextTone === 'day' ? 420 : 240, ctx.currentTime, 0.6)
    },
    stop() {
      active = false
      document.removeEventListener('visibilitychange', onVisibility)
      if (ctx) fadeOut()
    },
    dispose() {
      active = false
      document.removeEventListener('visibilitychange', onVisibility)
      clearTimeout(rest)
      try {
        oscLow?.stop()
        oscFifth?.stop()
        lfo?.stop()
        ctx?.close?.()
      } catch {
        // Ignore already-closed audio contexts.
      }
      ctx = master = filter = oscLow = oscFifth = lfo = null
    },
  }
}
