import { useRef, useState } from 'react'
import { PROFILE } from '../utils/constants'
import Icon from './Icon'
import ResumeLink from './ResumeLink'
import ThemeToggle from './ThemeToggle'

export default function Navbar({ links, activeSection, theme, onToggleTheme }) {
  const [open, setOpen] = useState(false)
  const toggle = useRef(null)

  function closeOnEscape(event) {
    if (event.key === 'Escape' && open) {
      setOpen(false)
      toggle.current.focus()
    }
  }

  return (
    <header className="sticky top-0 z-50 border-b border-[var(--border)] bg-[var(--surface)] px-5 sm:px-8">
      <nav aria-label="Main" className="mx-auto flex min-h-18 max-w-6xl items-center justify-between gap-3"
        onKeyDown={closeOnEscape}
        onBlur={event => {
          if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false)
        }}>
        <a className="brand" href="#home" onClick={() => setOpen(false)}>
          <span aria-hidden="true">{PROFILE.initials}</span>{PROFILE.name}
        </a>
        <div className="flex items-center gap-2 xl:order-last">
          <div className="hidden sm:block"><ResumeLink /></div>
          <ThemeToggle theme={theme} onToggle={onToggleTheme} />
          <button type="button" ref={toggle} className="icon-button xl:hidden"
            aria-expanded={open} aria-label={open ? 'Close navigation' : 'Open navigation'}
            aria-controls="navigation" onClick={() => setOpen(!open)}>
            <Icon name={open ? 'close' : 'menu'} />
          </button>
        </div>
        <div id="navigation" className={open ? 'nav-links expanded' : 'nav-links'}>
          {links.map(({ id, label }) => (
            <a key={id} href={'#' + id} aria-current={activeSection === id ? 'location' : undefined}
              onClick={() => setOpen(false)}>{label}</a>
          ))}
          <div className="sm:hidden"><ResumeLink /></div>
        </div>
      </nav>
    </header>
  )
}
