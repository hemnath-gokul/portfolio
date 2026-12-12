import SectionWrapper from '../components/SectionWrapper'
import Icon from '../components/Icon'
import { CERTIFICATIONS, isWebLink } from '../utils/constants'

export default function CertificationsSection() {
  if (!CERTIFICATIONS.length) return null
  return (
    <SectionWrapper id="certifications">
      <h2>Certifications</h2>
      <ul className="grid gap-4">
        {CERTIFICATIONS.map(({ title, url }) => (
          <li key={title}>
            <h3>{title}</h3>
            {isWebLink(url) && (
              <a className="link" href={url} aria-label={'View credential for ' + title}>
                View credential <Icon name="external" size={16} />
              </a>
            )}
          </li>
        ))}
      </ul>
    </SectionWrapper>
  )
}
