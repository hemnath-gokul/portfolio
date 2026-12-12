import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { SKILLS } from '../utils/constants'

const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const constrain = (n) => Math.min(1, Math.max(0, n))

// Each stop has a pinned interval and a transition into the next exhibit.
function locate(y, route) {
  for (const [i, { start, hold }] of route.entries()) {
    if (y <= start + hold || i === route.length - 1) return { i, t: constrain((y - start) / hold), u: 0 }
    const next = route[i + 1].start
    if (y < next) return { i, t: 1, u: (y - start - hold) / (next - start - hold) }
  }
}

export function visitSkill(n) {
  const skills = document.getElementById('skills')
  const top = skills.offsetTop + ((skills.offsetHeight - innerHeight) * n) / (SKILLS.length - 1)
  window.scrollTo({ top, behavior: reduced.matches ? 'instant' : 'smooth' })
}

export function useWalkthrough() {
  const [mode, setMode] = useState(() =>
    reduced.matches || localStorage.getItem('view') === 'flat' ? 'flat' : 'walk',
  )
  const [current, setCurrent] = useState('home')
  const [atHero, setAtHero] = useState(true)
  const [skill, setSkill] = useState(0)
  const walk = mode === 'walk'
  const resumeAt = useRef(null)

  function toggle() {
    const next = walk ? 'flat' : 'walk'
    localStorage.setItem('view', next === 'walk' ? '3d' : 'flat')
    resumeAt.current = current
    setMode(next)
  }

  useLayoutEffect(() => {
    const target = resumeAt.current || location.hash.slice(1)
    if (target) document.getElementById(target)?.scrollIntoView({ behavior: 'instant' })
    resumeAt.current = null
  }, [walk])

  useEffect(() => {
    const stops = [...document.querySelectorAll('[data-scene]')]
    const ids = stops.map((el) => el.id)
    const canvas = document.querySelector('#scene')
    const poster = document.querySelector('.poster')
    const rail = document.querySelector('.rail')
    const intro = stops[0].querySelector('.panel')
    const entry = document.getElementById('warehouse')
    let world,
      route,
      frame = 0,
      disposed = false,
      last = 0,
      slow = 0
    const abort = new AbortController()
    const { signal } = abort
    const fallback = () => {
      if (disposed) return
      resumeAt.current = ids.findLast(
        (id) => document.getElementById(id).getBoundingClientRect().top <= innerHeight / 2,
      )
      setMode('unavailable')
    }

    function draw(now) {
      frame = 0
      const y = window.scrollY
      const end = document.documentElement.scrollHeight - innerHeight
      setAtHero(y < intro.offsetHeight - 80)
      if (!walk) {
        const lastVisible = stops.findLast((el) => el.getBoundingClientRect().top <= innerHeight * 0.32)
        setCurrent(y >= end - 1 ? 'contact' : lastVisible?.id || 'home')
        return
      }
      const position = locate(y, route)
      const { i, t, u } = position
      const index = i + (u > 0.5 ? 1 : 0)
      setCurrent(ids[index])
      if (ids[index] === 'skills') setSkill(Math.round((index === i ? t : 0) * (SKILLS.length - 1)))
      rail.style.transform = 'scaleX(' + constrain(y / end) + ')'
      if (!world) {
        if (y > 0) start()
        return
      }
      world.draw(position, document.documentElement.classList.contains('dark'))
      if (!canvas.classList.contains('ready')) canvas.classList.add('ready')
      const dt = now - last
      if (dt > 34 && dt < 200 && ++slow > 25) {
        world.cheaper()
        slow = 0
      }
      last = now
    }
    function wake() {
      if (!frame && !disposed) frame = requestAnimationFrame(draw)
    }
    function layout() {
      if (disposed) return
      if (walk) {
        const w = document.documentElement.clientWidth,
          h = innerHeight
        route = stops.map((el) => ({
          start: el.getBoundingClientRect().top + scrollY,
          hold: Math.max(el.offsetHeight - h, 1),
        }))
        // Finish scrolling past the portrait before opening the warehouse shutter.
        route[0] = { start: intro.offsetHeight, hold: Math.max(1, entry.offsetHeight - h) }
        const views = stops.map((el, i) => {
          if (i === 0) return { x: w / 2, y: h / 2 + 24, w, h: h - 66 }
          const panel = el.querySelector('.panel')
          const rect = panel.getBoundingClientRect()
          const top = 94,
            bottom = rect.height + 18
          return w <= 896
            ? { x: w / 2, y: (h + top - bottom) / 2, w, h: Math.max(h - top - bottom, 110) }
            : { x: (rect.right + w) / 2, y: h / 2 + 22, w: w - rect.right, h: h - 74 }
        })
        // The poster and camera share the same optical center and projection.
        const hero = views[0]
        const scale = Math.min(hero.w / 1.12, hero.h / 0.8)
        poster.style.backgroundSize = 3.2 * scale + 'px'
        poster.style.backgroundPosition = hero.x - 1.6 * scale + 'px ' + (hero.y - 1.6 * scale) + 'px'
        world?.resize(w, h, views)
      }
      wake()
    }
    window.addEventListener('scroll', wake, { signal, passive: true })
    window.addEventListener('resize', layout, { signal })
    reduced.addEventListener(
      'change',
      (event) => {
        if (event.matches && walk) setMode('flat')
      },
      { signal },
    )
    const observer = new ResizeObserver(layout)
    stops.forEach((el) => observer.observe(el.querySelector('.panel')))
    const colors = new MutationObserver(wake)
    colors.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })
    layout()
    let started = false
    function start() {
      if (disposed || started || !walk) return
      started = true
      canvas.addEventListener('webglcontextlost', fallback, { signal })
      Promise.all([import('./scene'), document.fonts.ready])
        .then(([{ buildWarehouse }]) => {
          if (disposed) return
          if (!canvas.getContext('webgl2', { antialias: true, alpha: false })) return fallback()
          world = buildWarehouse(canvas, ids)
          layout()
        })
        .catch(fallback)
    }
    // Load the tour on scroll or deep links, leaving the portrait independent of WebGL.
    if (scrollY > 0) start()
    return () => {
      disposed = true
      abort.abort()
      cancelAnimationFrame(frame)
      observer.disconnect()
      colors.disconnect()
      canvas.classList.remove('ready')
      world?.dispose()
    }
  }, [walk])

  return { mode, current, atHero, skill, toggle }
}
