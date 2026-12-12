import SectionHeading from '../components/SectionHeading'
import SectionWrapper from '../components/SectionWrapper'

export default function AboutSection() {
  return (
    <SectionWrapper id="about">
      <div className="mx-auto max-w-6xl">
        <SectionHeading
          eyebrow="About"
          title="Building a strong engineering foundation"
          description="I am a final-year Computer Science Engineering student dedicated to becoming a high-impact software engineer."
        />
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm sm:p-8">
          <p className="text-[var(--text)]">
            My current focus is mastering Java, strengthening data structures and algorithms, and preparing for
            software engineering placements. I enjoy solving structured problems, understanding core CS concepts, and
            building projects that reflect practical software development skills.
          </p>
        </div>
      </div>
    </SectionWrapper>
  )
}
