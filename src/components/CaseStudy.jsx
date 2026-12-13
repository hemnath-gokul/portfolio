import { useEffect, useRef, useState } from 'react'
import { loadCaseStudy } from '../content/case-studies'
import { adjacentCaseIds } from '../utils/caseRoute'
import { isWebLink } from '../utils/constants'
import Diagram from './Diagram'
import Icon from './Icon'

function BulletSection({ title, items }) {
  if (!items?.length) return null
  return (
    <section className="case-section">
      <h3>{title}</h3>
      <ul className="case-list">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </section>
  )
}

// Full-screen accessible technical case study dialog, dynamically loaded per project.
export default function CaseStudy({ caseId, onStep, onClose, onAfterClose }) {
  const dialogRef = useRef(null)
  const closeRef = useRef(null)
  const [study, setStudy] = useState(null)
  const [error, setError] = useState(false)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (caseId) {
      if (!dialog.open) dialog.showModal()
      dialog.scrollTop = 0
      closeRef.current?.focus()
    } else if (dialog.open) {
      dialog.close()
      onAfterClose?.()
    }
  }, [caseId, study?.id, onAfterClose])

  useEffect(() => {
    if (!caseId) return
    let cancelled = false
    loadCaseStudy(caseId)
      .then((data) => {
        if (!cancelled) {
          setError(false)
          setStudy(data)
        }
      })
      .catch(() => {
        if (!cancelled) setError(true)
      })
    return () => {
      cancelled = true
    }
  }, [caseId])

  const { prev, next } = caseId ? adjacentCaseIds(caseId) : { prev: null, next: null }
  const data = study?.id === caseId ? study : null

  return (
    <dialog
      ref={dialogRef}
      className="case-study"
      aria-label={data ? `${data.title} case study` : 'Technical case study'}
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
    >
      <div className="dialog-head case-head">
        <div>
          <span className="figure muted">Case Study</span>
          {data && <h2 className="case-title">{data.title}</h2>}
          {data?.subtitle && <p className="muted">{data.subtitle}</p>}
        </div>
        <button
          ref={closeRef}
          type="button"
          className="icon-button"
          aria-label="Close case study"
          onClick={onClose}
        >
          <Icon name="close" />
        </button>
      </div>

      <div className="case-body">
        {error && <p role="alert">This case study could not be loaded.</p>}
        {!error && !data && <p className="muted">Loading case study…</p>}
        {data && (
          <>
            <section className="case-section">
              <h3>Overview</h3>
              <p>{data.overview}</p>
            </section>

            <div className="case-grid">
              <section className="case-section">
                <h3>Problem Statement</h3>
                <p>{data.problemStatement}</p>
              </section>
              <BulletSection title="Objectives" items={data.objectives} />
            </div>

            <BulletSection title="Functional Requirements" items={data.functionalRequirements} />

            {data.stack?.length > 0 && (
              <section className="case-section">
                <h3>Technology Stack</h3>
                <dl className="case-stack">
                  {data.stack.map(({ layer, items }) => (
                    <div key={layer}>
                      <dt className="figure muted">{layer}</dt>
                      <dd>{items.join(', ')}</dd>
                    </div>
                  ))}
                </dl>
              </section>
            )}

            {data.architecture && (
              <section className="case-section">
                <h3>System Architecture</h3>
                <Diagram architecture={data.architecture} id={data.id} />
              </section>
            )}

            <BulletSection title="Application Workflow" items={data.workflow} />
            <BulletSection title="Database Design" items={data.databaseDesign} />
            <BulletSection title="API Architecture" items={data.apiArchitecture} />

            <div className="case-grid">
              <BulletSection title="Engineering Challenges" items={data.challenges} />
              <BulletSection title="Implemented Solutions" items={data.solutions} />
            </div>

            <BulletSection title="Testing & Validation" items={data.testing} />
            <BulletSection title="Known Limitations" items={data.limitations} />
            <BulletSection title="Future Enhancements" items={data.futureEnhancements} />

            {data.links && (
              <section className="case-section">
                <h3>Links</h3>
                <div className="actions">
                  {isWebLink(data.links.github) && (
                    <a
                      className="button"
                      href={data.links.github}
                      target="_blank"
                      rel="noreferrer"
                      data-cursor="READ"
                    >
                      GitHub Repository <Icon name="external" size={16} />
                    </a>
                  )}
                  {isWebLink(data.links.live) && (
                    <a
                      className="link"
                      href={data.links.live}
                      target="_blank"
                      rel="noreferrer"
                      data-cursor="VIEW"
                    >
                      Live Demo{data.links.liveNote ? ` (${data.links.liveNote})` : ''}{' '}
                      <Icon name="external" size={16} />
                    </a>
                  )}
                </div>
              </section>
            )}
          </>
        )}
      </div>

      {caseId && (prev || next) && (
        <nav className="case-foot" aria-label="Case study navigation">
          {prev && (
            <button type="button" className="link" onClick={() => onStep(prev.id)}>
              ← Previous: {prev.title}
            </button>
          )}
          {next && (
            <button type="button" className="link" onClick={() => onStep(next.id)}>
              Next: {next.title} →
            </button>
          )}
        </nav>
      )}
    </dialog>
  )
}
