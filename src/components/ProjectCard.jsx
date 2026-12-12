import Icon from './Icon'
import { isWebLink } from '../utils/constants'

export default function ProjectCard({ title, description, stack, github, live, image, alt, featured, dashboard }) {
  const actions = [['View on GitHub', github], ['Live Demo', live]].filter(([, url]) => isWebLink(url))
  return (
    <article className={`project flex flex-col overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] ${featured ? 'lg:col-span-3' : 'lg:col-span-2'}`}>
      <div className={`aspect-video overflow-hidden ${dashboard ? 'dashboard' : ''}`}>
        <img src={image} alt={alt} width="960" height="540" loading="lazy" decoding="async"
          className="h-full w-full object-cover object-top" />
      </div>
      <div className="flex grow flex-col p-5 sm:p-6">
        {featured && (
          <div className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-[var(--primary)]">
            <Icon name="star" size={16} /> Featured
          </div>
        )}
        <h3 className={featured ? 'sm:text-2xl' : ''}>{title}</h3>
        <p className="mt-3 leading-relaxed">{description.join(' ')}</p>
        <ul className="mt-5 mb-auto flex flex-wrap gap-2">
          {stack.map(item => <li className="tag" key={item}>{item}</li>)}
        </ul>
        {actions.length > 0 && (
          <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 border-t border-[var(--border)] pt-4">
            {actions.map(([label, url]) => (
              <a key={label} href={url} aria-label={label + ' — ' + title} target="_blank" rel="noreferrer" className="inline-link">
                {label} <Icon name="external" size={16} />
              </a>
            ))}
          </div>
        )}
      </div>
    </article>
  )
}
