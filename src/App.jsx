import { useEffect } from 'react'
import Hud from './components/Hud'
import Wayfinder from './components/Wayfinder'
import { useTheme } from './hooks/useTheme'
import HeroSection from './sections/HeroSection'
import AboutSection from './sections/AboutSection'
import ExpertiseSection from './sections/ExpertiseSection'
import ProjectsSection from './sections/ProjectsSection'
import JourneySection from './sections/JourneySection'
import ContactSection from './sections/ContactSection'
import { STOPS } from './warehouse/config'
import { useWalkthrough } from './warehouse/useWalkthrough'

export default function App() {
  const { walk, canWalk, current, skill, setView } = useWalkthrough()
  const { theme, toggleTheme } = useTheme()
  const { chapter } = STOPS.find(({ id }) => id === current)
  // In the walk, light follows the chapters. The simple view follows the visitor's theme.
  const tone = walk || theme === 'dark' ? 'night' : 'day'

  useEffect(() => {
    document.querySelector('meta[name="theme-color"]').content = tone === 'night' ? '#111820' : '#eae9e4'
  }, [tone])

  return (
    <div
      className={'site ' + (walk ? 'walk' : 'flat')}
      data-tone={walk ? undefined : tone}
      data-past-hero={current === 'home' ? undefined : ''}
    >
      <a className="skip" href="#main">
        Skip to content
      </a>
      <Hud {...{ chapter, current, walk, canWalk, setView, theme, toggleTheme }} />
      {walk && (
        <>
          <canvas id="scene" aria-hidden="true" />
          <div className="poster" aria-hidden="true" />
        </>
      )}
      <main id="main" tabIndex={-1}>
        <HeroSection walk={walk} canWalk={canWalk} setView={setView} />
        <AboutSection walk={walk} />
        <ExpertiseSection walk={walk} skill={skill} />
        <ProjectsSection walk={walk} />
        <JourneySection />
        <ContactSection />
      </main>
      {walk && <Wayfinder current={current} chapter={chapter} />}
      <footer className="site-footer">
        <a className="link" href="#home">
          Back to top
        </a>
      </footer>
    </div>
  )
}
