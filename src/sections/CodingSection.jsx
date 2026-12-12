import SectionHeading from '../components/SectionHeading'
import SectionWrapper from '../components/SectionWrapper'
import { CODING_STATS } from '../utils/constants'

export default function CodingSection() {
  return (
    <SectionWrapper id="coding">
      <div className="mx-auto max-w-6xl">
        <SectionHeading
          eyebrow="Coding Practice"
          title="Consistent DSA preparation"
          description="I solve DSA problems regularly on LeetCode and HackerRank to improve speed, logic, and interview readiness."
        />
        <div className="grid gap-4 sm:grid-cols-3">
          {CODING_STATS.map((stat) => (
            <article key={stat.label} className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6">
              <p className="text-3xl font-bold text-[var(--primary)]">{stat.value}</p>
              <p className="mt-2 text-sm text-[var(--text)]">{stat.label}</p>
            </article>
          ))}
        </div>
      </div>
    </SectionWrapper>
  )
}
