import SectionWrapper from '../components/SectionWrapper'
import { PROFILE } from '../utils/constants'

export default function AboutSection() {
  return (
    <SectionWrapper id="about">
      <div className="grid gap-6 md:grid-cols-3">
        <h2>About me</h2>
        <div className="space-y-4 text-lg leading-relaxed md:col-span-2">
          {PROFILE.about.map(text => <p key={text}>{text}</p>)}
        </div>
      </div>
    </SectionWrapper>
  )
}
