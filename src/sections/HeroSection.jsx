import { PROFILE } from '../utils/constants'
import SectionWrapper from '../components/SectionWrapper'

export default function HeroSection() {
  return (
    <SectionWrapper id="home">
      <p>{PROFILE.badge}</p>
      <h1 className="text-5xl font-bold">{PROFILE.name}</h1>
      <p>{PROFILE.status}</p>
      <p>{PROFILE.summary}</p>
      <a href="#projects">View Projects</a>
      <a href="#contact">Contact Me</a>
    </SectionWrapper>
  )
}
