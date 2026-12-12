import ProjectCard from '../components/ProjectCard'
import SectionWrapper from '../components/SectionWrapper'
import { PROJECTS } from '../utils/constants'

export default function ProjectsSection() {
  return (
    <SectionWrapper id="projects">
      <h2>Projects</h2>
      <p className="mt-2 mb-8">Personal and academic projects in full-stack development and AI/ML.</p>
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-6">
        {PROJECTS.map(project => <ProjectCard key={project.title} {...project} />)}
      </div>
    </SectionWrapper>
  )
}
