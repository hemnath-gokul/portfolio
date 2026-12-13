import { useEffect, useState } from 'react'

// Lightweight contextual pointer label (OPEN / VIEW / READ / EXPLORE) for desktop fine pointers.
// Never hides the native cursor or intercepts input/selection events.
export default function Cursor() {
  const [state, setState] = useState({ label: '', x: -100, y: -100, visible: false })

  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller

    function onMove(event) {
      if (event.pointerType !== 'mouse') return
      const target = event.target instanceof Element ? event.target : null
      if (!target || target.closest('input, textarea, select, [contenteditable]')) {
        setState((prev) => (prev.visible ? { ...prev, visible: false, label: '' } : prev))
        return
      }
      const tagged = target.closest('[data-cursor]')
      const label = tagged?.getAttribute('data-cursor') || ''
      if (!label) {
        setState((prev) => (prev.visible ? { ...prev, visible: false, label: '' } : prev))
        return
      }
      setState({ label, x: event.clientX, y: event.clientY, visible: true })
    }

    function hide() {
      setState((prev) => (prev.visible ? { ...prev, visible: false, label: '' } : prev))
    }

    addEventListener('pointermove', onMove, { passive: true, signal })
    addEventListener('pointerleave', hide, { passive: true, signal })
    addEventListener('blur', hide, { passive: true, signal })
    return () => controller.abort()
  }, [])

  return (
    <span
      className="cursor-tag"
      aria-hidden="true"
      data-visible={state.visible ? '' : undefined}
      style={{ transform: `translate3d(${state.x + 16}px, ${state.y + 16}px, 0)` }}
    >
      {state.label}
    </span>
  )
}
