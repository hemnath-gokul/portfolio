import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useMedia } from '../hooks/useMedia'
import { parseCaseHash } from '../utils/caseRoute'
import { load, save } from '../utils/storage'
import { STOPS } from './config'
import { OLD_LINKS } from './plan'
import { followPage, followWalk } from './walk'

// The stop a link such as #projects or #/projects/inventory leads to, if there is one.
function linkedStop() {
  const caseId = parseCaseHash(location.hash)
  if (caseId) return caseId
  const id = location.hash.slice(1)
  const current = OLD_LINKS[id] ?? id
  return STOPS.some((stop) => stop.id === current) ? current : null
}

// A shared link can ask for a view with ?view=flat or ?view=3d.
function chosenView() {
  const asked = new URLSearchParams(location.search).get('view')
  return ['flat', '3d'].includes(asked) ? asked : load('view')
}

export function useWalkthrough() {
  const reducedMotion = useMedia('(prefers-reduced-motion: reduce)')
  const shortScreen = useMedia('(max-height: 26rem)')
  const [choice, setChoice] = useState(chosenView)
  const [failed, setFailed] = useState(false)
  const [current, setCurrent] = useState(() => linkedStop() ?? 'home')
  const [skill, setSkill] = useState(0)
  const canWalk = !failed && !shortScreen
  const walk = canWalk && (choice ? choice !== 'flat' : !reducedMotion)
  const place = useRef(null)

  function setView(view) {
    save('view', view)
    const url = new URL(location)
    url.searchParams.delete('view')
    history.replaceState(history.state, '', url)
    setChoice(view)
  }

  // Start at the linked stop, and keep the visitor's place when the view changes.
  useLayoutEffect(() => {
    const stop = place.current ?? linkedStop()
    if (stop) document.querySelector(`[data-scene="${stop}"]`)?.scrollIntoView({ behavior: 'instant' })
  }, [walk])

  useEffect(() => {
    const onStop = (stop) => {
      place.current = stop
      setCurrent(stop)
    }
    return walk
      ? followWalk({ onStop, onSkill: setSkill, onFail: () => setFailed(true) })
      : followPage({ onStop })
  }, [walk])

  // Links from earlier versions of the site.
  useEffect(() => {
    const redirect = () => {
      if (parseCaseHash(location.hash)) return
      const id = OLD_LINKS[location.hash.slice(1)]
      if (id) document.querySelector(`[data-scene="${id}"]`)?.scrollIntoView()
    }
    addEventListener('hashchange', redirect)
    return () => removeEventListener('hashchange', redirect)
  }, [])

  // Once scrolling stops, the address names the current stop, so that it can be copied or
  // reloaded. Only links add history entries. Active case-study URLs are preserved.
  useEffect(() => {
    let timer
    function name() {
      if (parseCaseHash(location.hash)) return
      const url = new URL(location)
      url.hash = current === 'home' ? '' : current
      if (url.href !== location.href) history.replaceState(history.state, '', url)
    }
    function wait() {
      clearTimeout(timer)
      timer = setTimeout(name, 300)
    }
    wait()
    addEventListener('scroll', wait, { passive: true })
    return () => {
      clearTimeout(timer)
      removeEventListener('scroll', wait)
    }
  }, [current])

  return { walk, canWalk, current, skill, setView }
}
