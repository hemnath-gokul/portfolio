import SectionWrapper from '../components/SectionWrapper'
import Icon from '../components/Icon'
import { PROFILES, isWebLink } from '../utils/constants'

export default function CodingSection() {
  return (
    <SectionWrapper id="coding">
      <h2>Coding profiles</h2>
      <div className="mt-8 grid gap-5 sm:grid-cols-3">
        {PROFILES.map(({ name, url, value, description }) => (
          <article key={name} className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6">
            <h3>{name}</h3>
            <p className="mt-2">{value || description}</p>
            {isWebLink(url) && (
              <a className="inline-link mt-5" href={url} target="_blank" rel="noreferrer">
                View {name} profile <Icon name="external" size={16} />
              </a>
            )}
          </article>
        ))}
      </div>
    </SectionWrapper>
  )
}
