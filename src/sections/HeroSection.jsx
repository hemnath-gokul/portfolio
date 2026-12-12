import { useState } from 'react'
import { PROFILE } from '../utils/constants'
import Icon from '../components/Icon'
import ResumeLink from '../components/ResumeLink'
import SectionWrapper from '../components/SectionWrapper'

const photos = import.meta.glob('../assets/profile.jpg', { eager: true, import: 'default' })
export default function HeroSection() {
  const [photo, setPhoto] = useState(photos['../assets/profile.jpg'])
  return (
    <SectionWrapper id="home" className="hero">
      <div className="identity">
        {photo ? (
          <img
            src={photo}
            alt={PROFILE.name}
            width="56"
            height="56"
            fetchPriority="high"
            onError={() => setPhoto(null)}
          />
        ) : (
          <span aria-hidden="true">{PROFILE.initials}</span>
        )}
        <p>{PROFILE.badge}</p>
      </div>
      <h1>{PROFILE.name}</h1>
      <p className="value">{PROFILE.status}</p>
      <p>{PROFILE.summary}</p>
      <div className="actions">
        <a className="button primary" href="#projects">
          View Projects <Icon name="arrow" size={17} />
        </a>
        <a className="button" href="#contact">
          Contact Me
        </a>
        <ResumeLink />
      </div>
      <p className="scroll-hint">
        <span aria-hidden="true">↓</span> Scroll to follow the parcel
      </p>
    </SectionWrapper>
  )
}
