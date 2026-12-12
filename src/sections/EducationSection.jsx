import SectionWrapper from '../components/SectionWrapper'
import { EDUCATION } from '../utils/constants'

export default function EducationSection() {
  return (
    <SectionWrapper id="education">
      <h2>Education</h2>
      <p className="value">{EDUCATION.degree}</p>
      <p>{EDUCATION.institute}</p>
      <strong>Class of {EDUCATION.year}</strong>
    </SectionWrapper>
  )
}
