import Beat from '../components/Beat'
import Headline from '../components/Headline'
import ProjectCard from '../components/ProjectCard'
import { PROJECTS, PROJECTS_INTRO } from '../utils/constants'

export default function ProjectsSection({ walk, onOpenCase }) {
  return (
    <section id="projects" aria-labelledby="projects-title">
      <Beat stop="projects" align="center">
        <Headline id="projects-title">Projects</Headline>
        <p className="lead">{PROJECTS_INTRO}</p>
      </Beat>
      {PROJECTS.map((project, n) => (
        <ProjectCard
          key={project.id}
          project={project}
          number={n + 1}
          align={n % 2 ? 'right' : 'left'}
          walk={walk}
          onOpenCase={onOpenCase}
        />
      ))}
    </section>
  )
}
