import { MotionConfig } from 'framer-motion'
import Navbar from './components/Navbar'
import { useTheme } from './hooks/useTheme'
import { useWalkthrough } from './warehouse/useWalkthrough'
import HeroSection from './sections/HeroSection'
import ProjectsSection from './sections/ProjectsSection'
import AboutSection from './sections/AboutSection'
import SkillsSection from './sections/SkillsSection'
import CodingSection from './sections/CodingSection'
import EducationSection from './sections/EducationSection'
import CertificationsSection from './sections/CertificationsSection'
import ContactSection from './sections/ContactSection'
import Icon from './components/Icon'
import { NAV_LINKS, PROJECTS } from './utils/constants'

const stops = NAV_LINKS.flatMap((link) =>
  link.id === 'projects' ? PROJECTS.map(({ id, title }) => ({ id, label: title })) : link,
)

export default function App() {
  const { theme, toggleTheme } = useTheme()
  const { mode, current, atHero, skill, toggle } = useWalkthrough()
  const walk = mode === 'walk'
  const index = stops.findIndex((item) => item.id === current)
  const next = stops[index + 1] || stops[0]
  const previous = stops[index - 1]
  const action = index === 0 ? 'First project' : next.id === 'home' ? 'Back to top' : 'Next'
  return (
    <MotionConfig reducedMotion="user">
      <div data-intro={atHero} className={walk ? 'walk' : 'flat'}>
        <a className="skip" href="#main">
          Skip to content
        </a>
        <Navbar current={current} mode={mode} toggle={toggle} theme={theme} onToggleTheme={toggleTheme} />
        <canvas id="scene" aria-hidden="true" />
        {walk && <div className="poster" aria-hidden="true" />}
        <main id="main" tabIndex={-1}>
          <HeroSection walk={walk} />
          <ProjectsSection walk={walk} />
          <AboutSection />
          <SkillsSection walk={walk} skill={skill} />
          <CodingSection />
          <EducationSection />
          <CertificationsSection />
          <ContactSection />
        </main>
        {walk && !atHero && (
          <div className="stepper" role="group" aria-label="Walkthrough navigation">
            {previous && (
              <a href={'#' + previous.id} className="back" aria-label={'Previous — ' + previous.label}>
                <Icon name="arrow" size={18} />
              </a>
            )}
            <a href={'#' + next.id} aria-label={action + ' — ' + next.label}>
              {action} <Icon name="arrow" size={18} />
            </a>
          </div>
        )}
      </div>
    </MotionConfig>
  )
}
