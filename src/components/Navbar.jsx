import { useRef, useState } from 'react'
import { NAV_LINKS, PROFILE, PROJECTS } from '../utils/constants'
import Icon from './Icon'
import ThemeToggle from './ThemeToggle'
import ResumeLink from './ResumeLink'

export default function Navbar({ current, mode, toggle, theme, onToggleTheme }) {
  const [open, setOpen] = useState(false)
  const button = useRef(null)
  const section = PROJECTS.some((project) => project.id === current) ? 'projects' : current
  return (
    <header
      className="bar"
      onKeyDown={(event) => {
        if (open && event.key === 'Escape') {
          setOpen(false)
          button.current.focus()
        }
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false)
      }}
    >
      <a className="brand" href="#home" onClick={() => setOpen(false)} aria-label={PROFILE.name + ' home'}>
        <svg viewBox="0 0 32 32" aria-hidden="true" width="34" height="34">
          <path d="M16 1 30 9v15l-14 7L2 24V9Z" fill="var(--accent)" />
          <path
            d="M2 9l14 7 14-7M16 16v15M9 5l14 7v6"
            stroke="var(--parcel-ink, #18130f)"
            strokeWidth="2.4"
            fill="none"
          />
        </svg>
        <span>{PROFILE.name}</span>
      </a>
      <div className="controls">
        {mode !== 'unavailable' && (
          <button className="mode" type="button" aria-pressed={mode === 'walk'} onClick={toggle}>
            <Icon name="cube" size={17} />
            {mode === 'walk' ? 'Turn off 3D' : 'Turn on 3D'}
          </button>
        )}
        <ThemeToggle theme={theme} onToggle={onToggleTheme} />
        <button
          ref={button}
          type="button"
          aria-controls="navigation"
          aria-expanded={open}
          aria-label={open ? 'Close navigation' : 'Open navigation'}
          className="icon-button menu"
          onClick={() => setOpen(!open)}
        >
          <Icon name={open ? 'close' : 'menu'} />
        </button>
      </div>
      <nav aria-label="Main" id="navigation" className={open ? 'expanded' : ''}>
        {NAV_LINKS.map(({ id, label }) => (
          <a
            href={'#' + id}
            key={id}
            aria-current={section === id ? 'location' : undefined}
            onClick={() => setOpen(false)}
          >
            {label}
          </a>
        ))}
        <ResumeLink />
      </nav>
      <div className="rail" aria-hidden="true" />
    </header>
  )
}
