import { PROFILE, SOCIALS } from '../utils/constants'
import { EXHIBITS } from '../warehouse/config'
import { CHAPTERS } from '../warehouse/plan'
import Icon from './Icon'
import ResumeLink from './ResumeLink'
import SoundToggle from './SoundToggle'
import ThemeToggle from './ThemeToggle'

// Full-screen menu. The native dialog keeps focus inside, closes on Escape and gives
// focus back to the button that opened it.
export default function Menu({
  ref,
  chapter,
  current,
  walk,
  canWalk,
  setView,
  theme,
  toggleTheme,
  sound,
  onToggleSound,
  onOpenResume,
}) {
  const close = () => ref.current.close()
  return (
    <dialog ref={ref} className="menu" aria-label="Menu">
      <div className="dialog-head">
        <span>{PROFILE.name}</span>
        <button type="button" className="icon-button" aria-label="Close menu" onClick={close}>
          <Icon name="close" />
        </button>
      </div>
      <div className="menu-body">
        <nav aria-label="Chapters">
          <ol className="menu-chapters">
            {CHAPTERS.map(({ id, label }, n) => (
              <li key={id}>
                <a href={'#' + id} onClick={close} aria-current={chapter === id ? 'location' : undefined}>
                  <span className="figure" aria-hidden="true">
                    0{n + 1}
                  </span>
                  {label}
                </a>
                {id === 'projects' && (
                  <ul className="menu-exhibits">
                    {EXHIBITS.map((exhibit) => (
                      <li key={exhibit.id}>
                        <a
                          href={'#' + exhibit.id}
                          onClick={close}
                          aria-current={current === exhibit.id ? 'location' : undefined}
                        >
                          {exhibit.label}
                        </a>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ol>
        </nav>
        <div className="menu-side">
          <div className="actions">
            {canWalk && (
              <button
                type="button"
                className="button"
                onClick={() => {
                  close()
                  setView(walk ? 'flat' : '3d')
                }}
              >
                {walk ? 'Simple view' : '3D view'}
              </button>
            )}
            {!walk && <ThemeToggle theme={theme} onToggle={toggleTheme} />}
            <SoundToggle sound={sound} onToggle={onToggleSound} className="link" />
            <ResumeLink
              onOpenResume={(trigger) => {
                close()
                onOpenResume?.(trigger)
              }}
            />
          </div>
          <ul className="rows">
            {SOCIALS.map(({ label, href, text }) => (
              <li key={label}>
                <span className="muted">{label}</span>
                <a href={href}>{text}</a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </dialog>
  )
}
