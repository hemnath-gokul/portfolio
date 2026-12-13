import { SKILLS } from '../utils/constants'
import { LENGTH, STOPS, ZONES } from './config'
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
    last = 0,
    slow = 0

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
    world.draw(position)
    canvas.classList.add('ready')
    const elapsed = now - last
    if (elapsed > 34 && elapsed < 200 && ++slow > 25) {
      world.cheaper()
      slow = 0
    }
    last = now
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
      return { x: (from + to) / 2, y: h / 2 + 20, w: to - from, h: h - HUD }
    })
    // The poster and the camera share the same optical center and projection.
    const [home] = frames
    const scale = Math.min(home.w / 1.12, home.h / 0.8)
    poster.style.backgroundSize = 3.2 * scale + 'px'
    poster.style.backgroundPosition = home.x - 1.6 * scale + 'px ' + (home.y - 1.6 * scale) + 'px'
    world?.resize(w, h, frames)
    wake()
  }

  // Three.js loads when the visitor starts to move, so it never delays the first screen.
  function start() {
    if (started || signal.aborted) return
    started = true
    const fail = (reason) => {
      if (signal.aborted) return
      console.warn('The 3D view is unavailable.', reason)
      onFail()
    }
    canvas.addEventListener('webglcontextlost', () => fail('The graphics context was lost.'), { signal })
    smoothWheel(signal).catch((reason) => console.warn('Smooth scrolling is unavailable.', reason))
    Promise.all([import('./scene/index'), document.fonts.ready])
      .then(async ([{ buildWarehouse }]) => {
        if (signal.aborted) return
        if (!canvas.getContext('webgl2', { antialias: true, alpha: false }))
          return fail('WebGL 2 is not supported.')
        world = buildWarehouse(canvas, STOPS)
        layout()
        await world.prepare(signal)
        ready = true
        wake()
      })
      .catch(fail)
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
    cancelAnimationFrame(frame)
    observer.disconnect()
    canvas.classList.remove('ready')
    world?.dispose()
  }
}
