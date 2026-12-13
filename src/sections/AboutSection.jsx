import Beat from '../components/Beat'
import Headline from '../components/Headline'
import Portrait from '../components/Portrait'
import { PROFILE } from '../utils/constants'

export default function AboutSection({ walk }) {
  return (
    <section id="about" aria-labelledby="about-title">
      <Beat stop="about" align="right" media={!walk && <Portrait />}>
        {walk ? (
          <div className="about-head">
            <Portrait variant="inset" />
            <Headline id="about-title">About me</Headline>
          </div>
        ) : (
          <Headline id="about-title">About me</Headline>
        )}
        {PROFILE.about.map((text) => (
          <p key={text}>{text}</p>
        ))}
      </Beat>
      <Beat stop="approach">
        <Headline as="h3">How I build</Headline>
        <ul className="points">
          {PROFILE.approach.map(({ title, text }) => (
            <li key={title}>
              <h4>{title}</h4>
              <p>{text}</p>
            </li>
          ))}
        </ul>
      </Beat>
    </section>
  )
}
