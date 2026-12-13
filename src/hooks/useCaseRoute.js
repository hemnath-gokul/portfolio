import { useCallback, useEffect, useRef, useState } from 'react'
import { caseHash, parseCaseHash } from '../utils/caseRoute'

// Manages deep-linked full-screen case study dialogs (`#/projects/<id>`).
// Opening pushes one history entry; stepping prev/next replaces it so Browser Back
// always closes the dialog and returns to the gallery.
export function useCaseRoute(currentStop) {
  const [activeCase, setActiveCase] = useState(() => parseCaseHash(location.hash))
  const pushedRef = useRef(false)
  const openerRef = useRef(null)

  const restoreFocus = useCallback(() => {
    const focusOpener = () => {
      const opener = openerRef.current
      if (opener && opener.isConnected && typeof opener.focus === 'function') {
        opener.focus({ preventScroll: true })
      }
    }
    focusOpener()
    requestAnimationFrame(focusOpener)
  }, [])

  const openCase = useCallback((id, trigger) => {
    openerRef.current = trigger ?? document.activeElement
    if (parseCaseHash(location.hash) === id) {
      setActiveCase(id)
      return
    }
    pushedRef.current = true
    history.pushState({ ...(history.state ?? {}), caseStudy: id }, '', caseHash(id))
    setActiveCase(id)
  }, [])

  const stepCase = useCallback((id) => {
    history.replaceState({ ...(history.state ?? {}), caseStudy: id }, '', caseHash(id))
    setActiveCase(id)
  }, [])

  const closeCase = useCallback(() => {
    setActiveCase(null)
    if (parseCaseHash(location.hash)) {
      if (pushedRef.current) {
        pushedRef.current = false
        history.back()
      } else {
        const fallbackHash = currentStop && currentStop !== 'home' ? '#' + currentStop : '#projects'
        history.replaceState(history.state, '', fallbackHash)
      }
    }
  }, [currentStop])

  useEffect(() => {
    const sync = () => {
      const next = parseCaseHash(location.hash)
      if (!next) {
        pushedRef.current = false
        setActiveCase(null)
        requestAnimationFrame(() => restoreFocus())
        return
      }
      setActiveCase(next)
    }
    addEventListener('popstate', sync)
    addEventListener('hashchange', sync)
    return () => {
      removeEventListener('popstate', sync)
      removeEventListener('hashchange', sync)
    }
  }, [restoreFocus])

  return { activeCase, openCase, stepCase, closeCase, restoreFocus }
}
