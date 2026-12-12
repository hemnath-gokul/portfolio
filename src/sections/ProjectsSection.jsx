import { PROJECTS, PROJECTS_INTRO } from '../utils/constants'
import ProjectCard from '../components/ProjectCard'

export default function ProjectsSection({ walk }) {
  return (
    <section id="projects" aria-labelledby="project-title">
      <div className={walk ? 'sr-only' : 'project-heading'}>
        <h2 id="project-title">Projects</h2>
        <p>{PROJECTS_INTRO}</p>
      </div>
      <div className="project-list">
        {PROJECTS.map((project) => (
          <ProjectCard key={project.id} project={project} walk={walk} />
        ))}
      </div>
    </section>
  )
}
