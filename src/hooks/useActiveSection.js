import { useEffect, useState } from 'react'

export function useActiveSection(sectionIds) {
  const [active, setActive] = useState(sectionIds[0])

  useEffect(() => {
    const sections = sectionIds.map(id => document.getElementById(id)).filter(Boolean)
    function update() {
      const atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2
      // Several short sections can share the last viewport. Honor the clicked anchor.
      if (atEnd) {
        const target = sections.find(section => '#' + section.id === window.location.hash)
        setActive(target?.getBoundingClientRect().top >= 72 ? target.id : sections.at(-1)?.id)
        return
      }
      const threshold = Math.max(84, window.innerHeight * 0.28)
      const current = sections.findLast(section => section.getBoundingClientRect().top <= threshold)
      setActive(current?.id ?? sectionIds[0])
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('hashchange', update)
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('hashchange', update)
      window.removeEventListener('resize', update)
    }
  }, [sectionIds])

  return active
}
