import Navbar from './components/Navbar'
import { useEffect } from 'react'
import { useActiveSection } from './hooks/useActiveSection'
import { useTheme } from './hooks/useTheme'
import AboutSection from './sections/AboutSection'
import AchievementsSection from './sections/AchievementsSection'
import CodingSection from './sections/CodingSection'
import ContactSection from './sections/ContactSection'
import EducationSection from './sections/EducationSection'
import FooterSection from './sections/FooterSection'
import HeroSection from './sections/HeroSection'
import ProjectsSection from './sections/ProjectsSection'
import SkillsSection from './sections/SkillsSection'
import { NAV_LINKS } from './utils/constants'

// #region agent log
fetch('http://127.0.0.1:7505/ingest/89bc2772-ede5-484f-8cc8-c73836cc84b7', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json', 'X-Debug-Session-Id': '0ca1bc' },
  body: JSON.stringify({
    sessionId: '0ca1bc',
    runId: 'pre-fix',
    hypothesisId: 'H11',
    location: 'App.jsx:18',
    message: 'App module loaded',
    data: {},
    timestamp: Date.now(),
  }),
}).catch(() => {})
// #endregion

function App() {
  const { theme, toggleTheme } = useTheme()
  const sectionIds = NAV_LINKS.map((link) => link.id)
  const activeSection = useActiveSection(sectionIds)

  // #region agent log
  useEffect(() => {
    fetch('http://127.0.0.1:7505/ingest/89bc2772-ede5-484f-8cc8-c73836cc84b7', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Debug-Session-Id': '0ca1bc' },
      body: JSON.stringify({
        sessionId: '0ca1bc',
        runId: 'pre-fix',
        hypothesisId: 'H7',
        location: 'App.jsx:24',
        message: 'App mounted',
        data: { pathname: window.location.pathname },
        timestamp: Date.now(),
      }),
    }).catch(() => {})
  }, [])
  // #endregion

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)]">
      <Navbar links={NAV_LINKS} activeSection={activeSection} theme={theme} onToggleTheme={toggleTheme} />
      <main>
        <HeroSection />
        <AboutSection />
        <SkillsSection />
        <ProjectsSection />
        <CodingSection />
        <EducationSection />
        <AchievementsSection />
        <ContactSection />
      </main>
      <FooterSection />
    </div>
  )
}

export default App
