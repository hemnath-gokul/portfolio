import { Suspense, lazy, useEffect, useEffectEvent, useRef, useState } from 'react'
import CaseStudy from './components/CaseStudy'
import ErrorBoundary from './components/ErrorBoundary'
import Hud from './components/Hud'
import ResumeSheet from './components/ResumeSheet'
import Wayfinder from './components/Wayfinder'
import { useCaseRoute } from './hooks/useCaseRoute'
import { useMedia } from './hooks/useMedia'
import { useTheme } from './hooks/useTheme'
import AboutSection from './sections/AboutSection'
import ContactSection from './sections/ContactSection'
import ExpertiseSection from './sections/ExpertiseSection'
import HeroSection from './sections/HeroSection'
import JourneySection from './sections/JourneySection'
import ProjectsSection from './sections/ProjectsSection'
import { load, save } from './utils/storage'
import { STOPS } from './warehouse/config'
import { useWalkthrough } from './warehouse/useWalkthrough'

const Cursor = lazy(() => import('./components/Cursor'))

export default function App() {
  const { walk, canWalk, current, skill, setView } = useWalkthrough()
  const { theme, toggleTheme } = useTheme()
  const { activeCase, openCase, stepCase, closeCase, restoreFocus } = useCaseRoute(current)
  const fineCursor = useMedia('(pointer: fine) and (prefers-reduced-motion: no-preference)')

  const [resumeOpen, setResumeOpen] = useState(false)
  const resumeOpenerRef = useRef(null)

  const [sound, setSound] = useState(false)
  const ambienceRef = useRef(null)

  const { chapter } = STOPS.find(({ id }) => id === current)
  // In the walk, light follows the chapters. The simple view follows the visitor's theme.
  const tone = walk || theme === 'dark' ? 'night' : 'day'

  useEffect(() => {
    document.querySelector('meta[name="theme-color"]').content = tone === 'night' ? '#111820' : '#eae9e4'
    ambienceRef.current?.setTone(tone)
  }, [tone])

  useEffect(() => () => ambienceRef.current?.dispose(), [])

  async function startSound() {
    const { createAmbience } = await import('./audio/ambience')
    ambienceRef.current ??= createAmbience()
    if (ambienceRef.current.start(tone)) {
      save('sound', 'on')
      setSound(true)
    }
  }
  function toggleSound() {
    if (!sound) {
      startSound().catch(() => {})
      return
    }
    ambienceRef.current?.stop()
    save('sound', 'off')
    setSound(false)
  }

  // A returning visitor who left the sound on hears it again from their first click or key.
  // Browsers don't allow sound before that.
  const resumeSound = useEffectEvent(({ target }) => {
    if (load('sound') === 'on' && !target.closest?.('.sound-toggle')) startSound().catch(() => {})
  })
  useEffect(() => {
    const controller = new AbortController()
    for (const event of ['click', 'keydown'])
      addEventListener(
        event,
        (first) => {
          controller.abort()
          resumeSound(first)
        },
        { signal: controller.signal },
      )
    return () => controller.abort()
  }, [])

  function openResume(trigger) {
    resumeOpenerRef.current = trigger ?? document.activeElement
    setResumeOpen(true)
  }

  function closeResume() {
    setResumeOpen(false)
    requestAnimationFrame(() => {
      const opener = resumeOpenerRef.current
      if (opener && opener.isConnected && typeof opener.focus === 'function') opener.focus()
    })
  }

  return (
    <div
      className={'site ' + (walk ? 'walk' : 'flat')}
      data-tone={walk ? undefined : tone}
      data-past-hero={current === 'home' ? undefined : ''}
    >
      <a className="skip" href="#main">
        Skip to content
      </a>
      <Hud
        {...{
          chapter,
          current,
          walk,
          canWalk,
          setView,
          theme,
          toggleTheme,
          sound,
          onToggleSound: toggleSound,
          onOpenResume: openResume,
        }}
      />
      {walk && (
        <>
          <canvas id="scene" aria-hidden="true" />
          <div className="poster" aria-hidden="true" />
        </>
      )}
      <main id="main" tabIndex={-1}>
        <HeroSection walk={walk} canWalk={canWalk} setView={setView} onOpenResume={openResume} />
        <AboutSection walk={walk} />
        <ExpertiseSection walk={walk} skill={skill} onOpenCase={openCase} />
        <ProjectsSection walk={walk} onOpenCase={openCase} />
        <JourneySection />
        <ContactSection onOpenResume={openResume} />
      </main>
      {walk && <Wayfinder current={current} chapter={chapter} />}
      <ErrorBoundary fallback={null} onError={closeCase}>
        <CaseStudy caseId={activeCase} onStep={stepCase} onClose={closeCase} onAfterClose={restoreFocus} />
      </ErrorBoundary>
      <ErrorBoundary fallback={null} onError={closeResume}>
        <ResumeSheet open={resumeOpen} onClose={closeResume} />
      </ErrorBoundary>
      {fineCursor && (
        <ErrorBoundary fallback={null}>
          <Suspense fallback={null}>
            <Cursor />
          </Suspense>
        </ErrorBoundary>
      )}
      <footer className="site-footer">
        <a className="link" href="#home">
          Back to top
        </a>
      </footer>
    </div>
  )
}
