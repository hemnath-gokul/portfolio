import SkillCard from '../components/SkillCard'
import SectionHeading from '../components/SectionHeading'
import SectionWrapper from '../components/SectionWrapper'
import { SKILLS } from '../utils/constants'

export default function SkillsSection() {
  return (
    <SectionWrapper id="skills">
      <div className="mx-auto max-w-6xl">
        <SectionHeading
          eyebrow="Skills"
          title="Core technical strengths"
          description="Tools and concepts I use regularly for learning and project development."
        />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {SKILLS.map((skill) => (
            <SkillCard key={skill.name} {...skill} />
          ))}
        </div>
      </div>
    </SectionWrapper>
  )
}
