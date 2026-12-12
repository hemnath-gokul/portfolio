import ProjectCard from '../components/ProjectCard'
import SectionHeading from '../components/SectionHeading'
import SectionWrapper from '../components/SectionWrapper'
import { PROJECTS } from '../utils/constants'

export default function ProjectsSection() {
  return (
    <SectionWrapper id="projects">
      <div className="mx-auto max-w-6xl">
        <SectionHeading
          eyebrow="Projects"
          title="Work that demonstrates my growth"
          description="Selected projects aligned with software engineering and problem-solving."
        />
        <div className="grid gap-5 md:grid-cols-2">
          {PROJECTS.map((project) => (
            <ProjectCard key={project.title} {...project} />
          ))}
        </div>
      </div>
    </SectionWrapper>
  )
}
