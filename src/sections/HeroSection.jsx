import Beat from '../components/Beat'
import Headline from '../components/Headline'
import ResumeLink from '../components/ResumeLink'
import { PROFILE } from '../utils/constants'

export default function HeroSection({ walk, canWalk, setView }) {
  return (
    <section id="home" aria-labelledby="home-title">
      <Beat stop="home">
        <Headline as="h1" id="home-title">
          {PROFILE.name.split(' ')}
        </Headline>
        <p className="lead">{PROFILE.role}</p>
        <p>{PROFILE.statement}</p>
        <p className="muted">{PROFILE.status}</p>
        <div className="actions">
          <a className="button" href="#projects">
            View Projects
          </a>
          <ResumeLink />
          <a className="link" href="#contact">
            Contact
          </a>
          {canWalk && (
            <button className="link" type="button" onClick={() => setView(walk ? 'flat' : '3d')}>
              {walk ? 'Simple view' : '3D view'}
            </button>
          )}
        </div>
      </Beat>
    </section>
  )
}
