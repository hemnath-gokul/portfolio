import { PROFILE, SOCIALS } from '../utils/constants'
import Icon from '../components/Icon'
import ResumeLink from '../components/ResumeLink'
import CharacterStage from '../components/CharacterStage'

export default function HeroSection({ walk }) {
  return (
    <section id="home" data-scene className="hero" aria-labelledby="hero-name">
      <div className="panel">
        <div className="hero-copy">
          <p className="availability">{PROFILE.status}</p>
          <h1 id="hero-name">
            {PROFILE.name}
            <span aria-hidden="true">.</span>
          </h1>
          <p className="role">{PROFILE.title}</p>
          <p className="intro">{PROFILE.introduction}</p>
          <div className="actions">
            <a className="button primary" href="#projects">
              View Projects <Icon name="arrow" size={19} />
            </a>
            <a className="button" href="#contact">
              <Icon name="mail" size={18} /> Contact Me
            </a>
            <ResumeLink />
          </div>
          <div className="networks">
            {SOCIALS.filter(({ label }) => label !== 'Email').map(({ label, href }) => (
              <a key={label} href={href} target="_blank" rel="noreferrer">
                <Icon name={label} size={21} /> {label}
                <Icon name="external" size={14} />
              </a>
            ))}
          </div>
        </div>
        <CharacterStage />
        {walk && (
          <a className="enter" href="#warehouse">
            <Icon name="down" size={17} /> Enter 3D warehouse
          </a>
        )}
      </div>
      {walk && <div id="warehouse" aria-hidden="true" />}
    </section>
  )
}
