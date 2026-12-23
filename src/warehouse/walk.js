import { SKILLS } from '../utils/constants'
import { LENGTH, STOPS, ZONES } from './config'
import { createPace } from './pace'
import { locate, metresAt, nightAt, zoneAt } from './route'

// Space the floating controls take from the scene, in pixels.
const HUD = 84
const METER = 112

const findBeats = () => [...document.querySelectorAll('[data-scene]')]

// Where a stop starts and how far it stays pinned. Measured against the panel rather than
// the window, so it stays put when a phone hides its address bar.
function measure(beat) {
  return {
    start: beat.getBoundingClientRect().top + scrollY,
    hold: Math.max(beat.offsetHeight - beat.querySelector('.panel').offsetHeight, 1),
  }
}

export function visitSkill(n) {
  const { start, hold } = measure(document.querySelector('[data-scene="expertise"]'))
  scrollTo({ top: start + (hold * n) / (SKILLS.length - 1) })
}

// Simple view: the current stop is the last one whose top has reached the upper third.
export function followPage({ onStop }) {
  const beats = findBeats()
  const controller = new AbortController()
  let frame = 0
  function update() {
    frame = 0
    const atEnd = scrollY >= document.documentElement.scrollHeight - innerHeight - 1
    const reached = beats.findLast((beat) => beat.getBoundingClientRect().top <= innerHeight * 0.32)
    onStop((atEnd ? beats.at(-1) : (reached ?? beats[0])).dataset.scene)
  }
  const wake = () => (frame ||= requestAnimationFrame(update))
  for (const event of ['scroll', 'resize'])
    addEventListener(event, wake, { passive: true, signal: controller.signal })
  wake()
  return () => {
    controller.abort()
    cancelAnimationFrame(frame)
  }
}

// A mouse wheel moves in steps, and the camera would jump with each one. Lenis spreads a
// step over a few frames without changing its length. Everything else scrolls natively.
async function smoothWheel(signal) {
  if (!matchMedia('(pointer: fine) and (prefers-reduced-motion: no-preference)').matches) return
  const { default: Lenis } = await import('lenis')
  if (signal.aborted) return
  const lenis = new Lenis({
    lerp: 0.12,
    autoRaf: true,
    allowNestedScroll: true,
    prevent: (node) => node.localName === 'dialog',
  })
  // Links, keys, the scrollbar and the Back button take over at once.
  for (const event of ['pointerdown', 'keydown', 'click', 'popstate'])
    addEventListener(event, () => lenis.reset(), { signal, capture: true })
  signal.addEventListener('abort', () => lenis.destroy())
}

// 3D view: scrolling moves the camera, the meter and the text together.
export function followWalk({ onStop, onSkill, onFail }) {
  const site = document.querySelector('.site')
  const canvas = site.querySelector('#scene')
  const poster = site.querySelector('.poster')
  const meter = site.querySelector('.meter')
  const zone = meter.querySelector('[data-zone]').firstChild
  const distance = meter.querySelector('[data-metres]').firstChild
  const walked = meter.querySelector('.walked')
  const beats = findBeats()
  const texts = beats.map((beat) => beat.querySelector('.panel-body'))
  const controller = new AbortController()
  const { signal } = controller
  let world, route, active, stop, skill
  let started = false,
    ready = false,
    frame = 0,
    timer = 0
  const judge = createPace(() => world?.cheaper())

  function show(n) {
    if (n === active) return
    active = n
    beats.forEach((beat, index) => beat.toggleAttribute('data-active', index === n))
  }
  // Changing the text of a node is cheaper than replacing it.
  function write(node, text) {
    if (node.data !== text) node.data = text
  }

  function draw(now) {
    frame = 0
    const position = locate(scrollY, route)
    const { i, t, u } = position
    const metres = metresAt(position, STOPS)
    const nearest = STOPS[i + (u > 0.5 ? 1 : 0)].id
    if (nearest !== stop) onStop((stop = nearest))
    const shelf = Math.round(t * (SKILLS.length - 1))
    if (STOPS[i].id === 'expertise' && shelf !== skill) onSkill((skill = shelf))
    // Between stops the text steps aside and there is only the building.
    show(u < 0.2 ? i : u > 0.75 ? i + 1 : -1)
    site.dataset.light = nightAt(metres, ZONES) > 0.5 ? 'night' : 'day'
    walked.style.transform = `scaleY(${(metres / LENGTH).toFixed(4)})`
    write(zone, zoneAt(metres, ZONES).zone)
    write(distance, String(Math.round(metres)).padStart(3, '0'))

    if (!ready) {
      if (scrollY > 0) start()
      return
    }
    const lively = world.draw(position, now)
    canvas._drawCalls = world.drawCalls()
    canvas._quality = world.quality()
    canvas.classList.add('ready')
    cancelAnimationFrame(timer)
    timer = requestAnimationFrame((next) => judge(next - now))
    if (lively) wake()
  }
  function wake() {
    if (!frame && !signal.aborted) frame = requestAnimationFrame(draw)
  }

  function layout() {
    if (signal.aborted) return
    const w = document.documentElement.clientWidth,
      h = canvas.clientHeight
    route = beats.map(measure)
    // The part of the screen that each text leaves free for the scene.
    const frames = beats.map((beat, n) => {
      const text = texts[n].getBoundingClientRect()
      const top = text.top - texts[n].parentElement.getBoundingClientRect().top
      if (w <= 896 || beat.dataset.align === 'center')
        return { x: w / 2, y: (HUD + top) / 2, w, h: Math.max(top - HUD, 110) }
      const [from, to] = beat.dataset.align === 'left' ? [text.right, w - METER] : [0, text.left]
      return { x: (from + to) / 2, y: h / 2 + 20, w: Math.max(to - from, w * 0.35), h: h - HUD }
    })
    // The poster and the camera share the same optical center and projection.
    const [home] = frames
    const scale = Math.min(home.w / 1.12, home.h / 0.8)
    poster.style.backgroundSize = 3.2 * scale + 'px'
    poster.style.backgroundPosition = home.x - 1.6 * scale + 'px ' + (home.y - 1.6 * scale) + 'px'
    world?.resize(w, h, frames)
    wake()
  }

  let losses = 0
  let restoreTimer = 0
  let generation = 0

  async function initWorld(run) {
    const { buildWarehouse } = await import('./scene/index')
    if (signal.aborted || run !== generation) return
    const gl = canvas.getContext('webgl2', { antialias: true, alpha: false })
    if (!gl || gl.isContextLost()) {
      throw new Error('WebGL 2 is not supported.')
    }
    const nextWorld = buildWarehouse(canvas, STOPS)
    if (signal.aborted || run !== generation) {
      nextWorld.dispose()
      return
    }
    world = nextWorld
    layout()
    await world.prepare(signal, wake)
    if (signal.aborted || run !== generation) {
      world?.dispose()
      world = null
      return
    }
    ready = true
    wake()
  }

  // Three.js loads when the visitor starts to move, so it never delays the first screen.
  function start() {
    if (started || signal.aborted) return
    started = true
    const run = ++generation
    const fail = (reason) => {
      if (signal.aborted) return
      console.warn('The 3D view is unavailable.', reason)
      clearTimeout(restoreTimer)
      onFail()
    }

    canvas.addEventListener(
      'webglcontextlost',
      (event) => {
        if (signal.aborted) return
        event.preventDefault()
        losses += 1
        generation += 1
        ready = false
        canvas.classList.remove('ready')
        cancelAnimationFrame(frame)
        frame = 0
        const stale = world
        world = null
        stale?.dispose()
        if (losses >= 2) {
          fail('The graphics context was lost repeatedly.')
          return
        }
        clearTimeout(restoreTimer)
        restoreTimer = setTimeout(() => {
          if (!signal.aborted && !ready) fail('The graphics context was lost.')
        }, 1500)
      },
      { signal },
    )

    canvas.addEventListener(
      'webglcontextrestored',
      () => {
        if (signal.aborted || losses >= 2) return
        clearTimeout(restoreTimer)
        const restoredRun = ++generation
        initWorld(restoredRun).catch(fail)
      },
      { signal },
    )

    smoothWheel(signal).catch((reason) => console.warn('Smooth scrolling is unavailable.', reason))
    Promise.all([import('./scene/index'), document.fonts.ready])
      .then(() => {
        if (signal.aborted || run !== generation) return
        return initWorld(run)
      })
      .catch((reason) => {
        if (run === generation) fail(reason)
      })
  }

  addEventListener('scroll', wake, { signal, passive: true })
  addEventListener('resize', layout, { signal })
  for (const event of ['wheel', 'pointerdown', 'pointermove', 'keydown', 'touchstart'])
    addEventListener(event, start, { once: true, passive: true, signal })
  // Text that is out of view is transparent, so focus moving into it takes the visitor there.
  site.querySelector('main').addEventListener(
    'focusin',
    ({ target }) => {
      const n = beats.indexOf(target.closest('[data-scene]'))
      if (n >= 0 && n !== active) scrollTo({ top: route[n].start, behavior: 'instant' })
    },
    { signal },
  )
  const observer = new ResizeObserver(layout)
  texts.forEach((text) => observer.observe(text))
  layout()

  return () => {
    controller.abort()
    clearTimeout(restoreTimer)
    cancelAnimationFrame(frame)
    cancelAnimationFrame(timer)
    observer.disconnect()
    canvas.classList.remove('ready')
    world?.dispose()
    world = null
  }
}
