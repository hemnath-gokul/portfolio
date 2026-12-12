import SectionHeading from '../components/SectionHeading'
import SectionWrapper from '../components/SectionWrapper'

export default function EducationSection() {
  return (
    <SectionWrapper id="education">
      <div className="mx-auto max-w-6xl">
        <SectionHeading eyebrow="Education" title="Academic timeline" />
        <div className="relative rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-8">
          <div className="absolute left-7 top-8 h-[calc(100%-4rem)] w-px bg-[var(--border)] sm:left-9" />
          <div className="relative pl-8 sm:pl-10">
            <div className="absolute left-0 top-1 h-3 w-3 rounded-full bg-[var(--primary)]" />
            <h3 className="text-xl font-semibold text-[var(--text-strong)]">
              B.E Computer Science Engineering (Final Year)
            </h3>
            <p className="mt-2 text-[var(--text)]">Focused on software engineering fundamentals, Java, and DSA.</p>
          </div>
        </div>
      </div>
    </SectionWrapper>
  )
}
