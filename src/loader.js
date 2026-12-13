import posterLarge from './assets/pavilion.webp'
import posterSmall from './assets/pavilion-small.webp'
import { LOADER_TIMEOUT_MS, createLoaderState } from './loaderState.js'

export { LOADER_TIMEOUT_MS, createLoaderState }

function decodeImage(url) {
  return new Promise((resolve) => {
    const img = new Image()
    img.decoding = 'async'
    img.onload = () => {
      if (typeof img.decode === 'function') img.decode().catch(() => {}).finally(resolve)
      else resolve()
    }
    img.onerror = resolve
    img.src = url
  })
}

// Tracks real mount, poster decode, and font readiness with a 6-second hard fallback.
export function runLoader({ onSkip } = {}) {
  const root = document.getElementById('loader')
  if (!root || document.documentElement.dataset.skipLoader === '1') {
    root?.remove()
    return () => {}
  }

  const counter = root.querySelector('[data-loader-pct]')
  const statusNode = root.querySelector('[data-loader-status]')
  const skipLink = root.querySelector('.loader-skip')
  let closed = false
  let timer = 0

  function open() {
    if (closed) return
    closed = true
    clearTimeout(timer)
    root.inert = true
    root.dataset.state = 'open'
    root.setAttribute('aria-hidden', 'true')
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced) {
      root.remove()
      return
    }
    // The wings are the last part to finish. The text and the seam fade out sooner.
    const clean = () => root.remove()
    root.addEventListener('transitionend', ({ propertyName }) => {
      if (propertyName === 'transform') clean()
    })
    setTimeout(clean, 900)
  }

  const state = createLoaderState(({ pct, done, status }) => {
    if (counter) {
      counter.textContent = String(Math.round(pct)).padStart(3, '0')
      counter.setAttribute('aria-valuenow', String(Math.round(pct)))
    }
    if (statusNode && status) statusNode.textContent = status
    if (done) open()
  })

  if (skipLink) {
    skipLink.addEventListener('click', (event) => {
      if (!onSkip) return
      event.preventDefault()
      state.finish('skipped')
      onSkip()
    })
  }

  state.reach('mount', 25, 'Loading architectural view')

  const poster = innerWidth <= 896 ? posterSmall : posterLarge
  let stepsDone = 0
  const checkReady = () => {
    if (++stepsDone >= 2) state.reach('ready', 100, 'Pavilion ready')
  }

  decodeImage(poster).then(() => {
    state.reach('poster', 60, 'Preparing plaza frame')
    checkReady()
  })

  document.fonts.ready.then(() => {
    state.reach('fonts', 85, 'Typography loaded')
    checkReady()
  })

  timer = setTimeout(() => state.finish('timeout'), LOADER_TIMEOUT_MS)

  return () => {
    clearTimeout(timer)
    root.remove()
  }
}
