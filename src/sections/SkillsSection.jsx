import SkillCard from '../components/SkillCard'
import SectionWrapper from '../components/SectionWrapper'
import { SKILLS } from '../utils/constants'

export default function SkillsSection() {
  return (
    <SectionWrapper id="skills">
      <h2>Skills</h2>
      <div className="mt-8 grid gap-x-10 gap-y-3 sm:grid-cols-2 lg:grid-cols-3">
        {SKILLS.map(group => <SkillCard key={group.category} {...group} />)}
      </div>
    </SectionWrapper>
  )
}
