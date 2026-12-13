import { useRef } from 'react'
import { hasCaseStudy } from '../content/case-studies'
import { PROJECTS, isWebLink } from '../utils/constants'
import Beat from './Beat'
import Headline from './Headline'
import Icon from './Icon'

// Each picture is named after the id of its project.
const pictures = Object.fromEntries(
  Object.entries(import.meta.glob('../assets/projects/*', { eager: true, import: 'default' })).map(
    ([path, url]) => [path.split('/').at(-1).split('.')[0], url],
  ),
)

// One exhibit. In the walk its image opens on request, because the 3D station is the picture.
export default function ProjectCard({ project, number, align, walk, onOpenCase }) {
  const { id, title, description, github, live, liveNote, alt, stack } = project
  const preview = useRef(null)
  const links = [
    { href: github, label: 'View on GitHub', cursor: 'READ' },
    { href: live, label: 'Live demo' + (liveNote ? ` (${liveNote})` : ''), cursor: 'VIEW' },
  ].filter(({ href }) => isWebLink(href))
  const picture = (
    <img src={pictures[id]} alt={alt} loading="lazy" decoding="async" width="960" height="540" />
  )
  return (
    <Beat
      as="article"
      id={id}
      stop={id}
      align={align}
      className="exhibit"
      aria-labelledby={id + '-title'}
      media={!walk && <div className="shot">{picture}</div>}
    >
      <p className="figure muted">
        <span className="sr-only">Project </span>
        {number} / {PROJECTS.length}
      </p>
      <Headline as="h3" id={id + '-title'}>
        {title}
      </Headline>
      <p>{description.join(' ')}</p>
      <ul className="tags" aria-label="Technologies">
        {stack.map((tech) => (
          <li key={tech}>{tech}</li>
        ))}
      </ul>
      <div className="actions">
        {hasCaseStudy(id) && onOpenCase && (
          <button
            type="button"
            className="button"
            data-cursor="OPEN"
            onClick={(event) => onOpenCase(id, event.currentTarget)}
            aria-label={'Case study: ' + title}
          >
            Case study
          </button>
        )}
        {links.map(({ href, label, cursor }, n) => (
          <a
            key={href}
            className={!hasCaseStudy(id) && n === 0 ? 'button' : 'link'}
            href={href}
            target="_blank"
            rel="noreferrer"
            data-cursor={cursor}
            aria-label={label + ': ' + title}
          >
            {label} <Icon name="external" size={16} />
          </a>
        ))}
        {walk && (
          <button
            className="link"
            type="button"
            data-cursor="VIEW"
            onClick={() => preview.current.showModal()}
            aria-label={'Preview ' + title}
          >
            Preview
          </button>
        )}
      </div>
      {walk && (
        <dialog ref={preview} className="sheet" aria-label={title}>
          <div className="dialog-head">
            {title}
            <button
              type="button"
              aria-label="Close preview"
              className="icon-button"
              onClick={() => preview.current.close()}
            >
              <Icon name="close" />
            </button>
          </div>
          {picture}
        </dialog>
      )}
    </Beat>
  )
}
