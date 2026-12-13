import Beat from '../components/Beat'
import Headline from '../components/Headline'
import { CERTIFICATIONS, EDUCATION, MILESTONES, PROFILES, isWebLink } from '../utils/constants'

export default function JourneySection() {
  return (
    <section id="journey" aria-labelledby="journey-title">
      <Beat stop="journey">
        <Headline id="journey-title">Journey</Headline>
        <ul className="rows">
          <li>
            <span className="figure muted">{EDUCATION.year}</span>
            <div>
              <h3>{EDUCATION.degree}</h3>
              <p className="muted">{EDUCATION.institute}</p>
            </div>
          </li>
          {MILESTONES.map(({ date, text }) => (
            <li key={text}>
              <span className="figure muted">{date}</span>
              <p>{text}</p>
            </li>
          ))}
          {CERTIFICATIONS.map(({ title, url }) => (
            <li key={title}>
              <span className="muted">Certificate</span>
              {isWebLink(url) ? <a href={url}>{title}</a> : <strong>{title}</strong>}
            </li>
          ))}
          {PROFILES.map(({ name, url, value, description }) => (
            <li key={name}>
              <a href={url}>{name}</a>
              <p className="muted">{value || description}</p>
            </li>
          ))}
        </ul>
      </Beat>
    </section>
  )
}
