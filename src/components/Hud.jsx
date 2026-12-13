import { useRef } from 'react'
import { PROFILE } from '../utils/constants'
import { CHAPTERS } from '../warehouse/plan'
import Menu from './Menu'
import SoundToggle from './SoundToggle'

// The floating controls at the top of the page.
export default function Hud(props) {
  const menu = useRef(null)
  function openMenu() {
    menu.current.showModal()
    menu.current.querySelector('[aria-current]')?.focus()
  }
  return (
    <header className="hud">
      <a className="pill brand" href="#home" aria-label={PROFILE.name + ', home'} data-cursor="EXPLORE">
        <svg viewBox="0 0 32 32" aria-hidden="true" width="28" height="28">
          <path d="M16 1 30 9v15l-14 7L2 24V9Z" fill="#c9a66b" />
          <path d="M2 9l14 7 14-7M16 16v15M9 5l14 7v6" stroke="#14171a" strokeWidth="2.2" fill="none" />
        </svg>
        <span>{PROFILE.name}</span>
      </a>
      <nav className="pill chapters" aria-label="Main">
        {CHAPTERS.map(({ id, label }, n) => (
          <a key={id} href={'#' + id} aria-current={props.chapter === id ? 'location' : undefined}>
            <span aria-hidden="true">0{n + 1}</span>
            {label}
          </a>
        ))}
      </nav>
      <div className="pill hud-actions">
        <span className="availability">{PROFILE.availability}</span>
        <SoundToggle sound={props.sound} onToggle={props.onToggleSound} className="hud-sound" />
        <button type="button" aria-haspopup="dialog" onClick={openMenu} data-cursor="OPEN">
          Menu
        </button>
      </div>
      <Menu ref={menu} {...props} />
    </header>
  )
}
