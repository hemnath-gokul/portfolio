import SectionHeading from '../components/SectionHeading'
import SectionWrapper from '../components/SectionWrapper'
import { ACHIEVEMENTS } from '../utils/constants'

export default function AchievementsSection() {
  return (
    <SectionWrapper id="achievements">
      <div className="mx-auto max-w-6xl">
        <SectionHeading eyebrow="Achievements" title="Milestones and progress" />
        <ul className="space-y-3">
          {ACHIEVEMENTS.map((item) => (
            <li
              key={item}
              className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 text-[var(--text)] shadow-sm"
            >
              {item}
            </li>
          ))}
        </ul>
      </div>
    </SectionWrapper>
  )
}
