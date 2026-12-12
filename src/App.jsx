import Navbar from './components/Navbar'
import { useActiveSection } from './hooks/useActiveSection'
import { useTheme } from './hooks/useTheme'
import AboutSection from './sections/AboutSection'
import CertificationsSection from './sections/CertificationsSection'
import CodingSection from './sections/CodingSection'
import ContactSection from './sections/ContactSection'
import EducationSection from './sections/EducationSection'
import FooterSection from './sections/FooterSection'
import HeroSection from './sections/HeroSection'
import ProjectsSection from './sections/ProjectsSection'
import SkillsSection from './sections/SkillsSection'
import { NAV_LINKS } from './utils/constants'

const sectionIds = NAV_LINKS.map(link => link.id)

function App() {
  const { theme, toggleTheme } = useTheme()
  const activeSection = useActiveSection(sectionIds)

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)]">
      <Navbar links={NAV_LINKS} activeSection={activeSection} theme={theme} onToggleTheme={toggleTheme} />
      <main>
        <HeroSection />
        <ProjectsSection />
        <AboutSection />
        <SkillsSection />
        <CodingSection />
        <EducationSection />
        <CertificationsSection />
        <ContactSection />
      </main>
      <FooterSection />
    </div>
  )
}

export default App
