import SectionWrapper from '../components/SectionWrapper'
import { PROFILES, isWebLink } from '../utils/constants'
import Icon from '../components/Icon'

export default function CodingSection() {
  return (
    <SectionWrapper id="coding">
      <h2>Coding profiles</h2>
      <ul className="profiles">
        {PROFILES.map(({ name, url, value, description }) => (
          <li key={name}>
            <h3>
              {isWebLink(url) ? (
                <a href={url} target="_blank" rel="noreferrer">
                  {name}
                  <Icon name="external" />
                </a>
              ) : (
                name
              )}
            </h3>
            <p>{value || description}</p>
          </li>
        ))}
      </ul>
    </SectionWrapper>
  )
}
