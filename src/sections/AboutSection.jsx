import SectionWrapper from '../components/SectionWrapper'
import { PROFILE } from '../utils/constants'

export default function AboutSection() {
  return (
    <SectionWrapper id="about">
      <h2>About me</h2>
      <strong>{PROFILE.badge}</strong>
      {PROFILE.about.map((text) => (
        <p key={text}>{text}</p>
      ))}
    </SectionWrapper>
  )
}
