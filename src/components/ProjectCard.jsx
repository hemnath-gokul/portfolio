import { useRef } from 'react'
import Icon from './Icon'
import { isWebLink } from '../utils/constants'

export default function ProjectCard({ project, walk }) {
  const { id, title, description, github, live, image, alt, stack, featured } = project
  const preview = useRef(null)
  const picture = <img src={image} alt={alt} loading="lazy" decoding="async" width="960" height="540" />
  return (
    <article className={'stop project' + (featured ? ' featured' : '')} id={id} data-scene>
      {!walk && <div className="shot">{picture}</div>}
      <div className="panel">
        <div className="ticket">
          <span>Personal &amp; academic projects</span>
          {featured && (
            <strong>
              <Icon name="star" size={15} /> Featured
            </strong>
          )}
        </div>
        <h3>{title}</h3>
        <p>{description.join(' ')}</p>
        <ul className="tags">
          {stack.map((tech) => (
            <li key={tech}>{tech}</li>
          ))}
        </ul>
        <div className="actions">
          {isWebLink(github) && (
            <a
              className="button primary"
              href={github}
              target="_blank"
              rel="noreferrer"
              aria-label={'View on GitHub — ' + title}
            >
              View on GitHub <Icon name="external" size={16} />
            </a>
          )}
          {isWebLink(live) && (
            <a
              className="button"
              href={live}
              target="_blank"
              rel="noreferrer"
              aria-label={'Live Demo — ' + title}
            >
              Live Demo <Icon name="external" size={16} />
            </a>
          )}
          {walk && (
            <button
              className="link"
              type="button"
              onClick={() => preview.current.showModal()}
              aria-label={'Preview ' + title}
            >
              Preview
            </button>
          )}
        </div>
      </div>
      {walk && (
        <dialog ref={preview} aria-label={title}>
          <div className="dialog-head">
            <strong>{title}</strong>
            <button
              type="button"
              aria-label="Close preview"
              autoFocus
              className="icon-button"
              onClick={() => preview.current.close()}
            >
              <Icon name="close" />
            </button>
          </div>
          {picture}
        </dialog>
      )}
    </article>
  )
}
