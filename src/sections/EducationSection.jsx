import SectionWrapper from '../components/SectionWrapper'
import { EDUCATION } from '../utils/constants'

export default function EducationSection() {
  return (
    <SectionWrapper id="education">
      <div className="grid gap-6 md:grid-cols-3">
        <h2>Education</h2>
        <div className="md:col-span-2">
          <h3>{EDUCATION.degree}</h3>
          <p className="mt-2">{EDUCATION.institute}</p>
          <p className="mt-2 font-semibold text-[var(--primary)]">Class of {EDUCATION.year}</p>
        </div>
      </div>
    </SectionWrapper>
  )
}
