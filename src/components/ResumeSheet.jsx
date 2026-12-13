import { useEffect, useRef } from 'react'
import { EDUCATION, MILESTONES, PROFILE, PROJECTS, SKILLS, SOCIALS } from '../utils/constants'
import Icon from './Icon'

// Print-ready fallback résumé assembled dynamically from constants.js when no static PDF exists.
export default function ResumeSheet({ open, onClose }) {
  const dialogRef = useRef(null)
  const closeRef = useRef(null)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (open) {
      if (!dialog.open) dialog.showModal()
      dialog.scrollTop = 0
      closeRef.current?.focus()
    } else if (dialog.open) {
      dialog.close()
    }
  }, [open])

  return (
    <dialog
      ref={dialogRef}
      className="resume-sheet"
      aria-label={PROFILE.name + ' résumé'}
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
    >
      <div className="dialog-head">
        <span>Résumé (Print / Save PDF)</span>
        <div className="actions">
          <button type="button" className="button" onClick={() => window.print()}>
            <Icon name="download" size={16} /> Print / Save PDF
          </button>
          <button
            ref={closeRef}
            type="button"
            className="icon-button"
            aria-label="Close résumé"
            onClick={onClose}
          >
            <Icon name="close" />
          </button>
        </div>
      </div>

      <article className="resume-doc">
        <header className="resume-header">
          <h2>{PROFILE.name}</h2>
          <p className="lead">{PROFILE.role}</p>
          <p className="muted">{PROFILE.status}</p>
          <div className="resume-links">
            {SOCIALS.map(({ label, text }) => (
              <span key={label}>
                {label}: {text}
              </span>
            ))}
          </div>
        </header>

        <section className="resume-block">
          <h3>Summary</h3>
          {PROFILE.about.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </section>

        <section className="resume-block">
          <h3>Education</h3>
          <p>
            <strong>{EDUCATION.degree}</strong> — {EDUCATION.institute} ({EDUCATION.year})
          </p>
        </section>

        <section className="resume-block">
          <h3>Technical Skills</h3>
          {SKILLS.map(({ category, items }) => (
            <p key={category}>
              <strong>{category}:</strong> {items.join(', ')}
            </p>
          ))}
        </section>

        <section className="resume-block">
          <h3>Projects</h3>
          {PROJECTS.map(({ id, title, description, stack, github, live }) => (
            <div key={id}>
              <p>
                <strong>{title}</strong> ({stack.join(', ')})
              </p>
              <p className="muted">{description.join(' ')}</p>
              <p className="figure muted">{[github, live].filter(Boolean).join(' · ')}</p>
            </div>
          ))}
        </section>

        {MILESTONES.length > 0 && (
          <section className="resume-block">
            <h3>Milestones</h3>
            {MILESTONES.map(({ date, text }) => (
              <p key={text}>
                <span className="figure muted">{date}</span> — {text}
              </p>
            ))}
          </section>
        )}
      </article>
    </dialog>
  )
}
