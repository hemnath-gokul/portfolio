import { useState } from 'react'
import { motion } from 'framer-motion'
import Icon from '../components/Icon'
import ResumeLink from '../components/ResumeLink'
import SectionWrapper from '../components/SectionWrapper'
import { PROFILE } from '../utils/constants'

const photos = import.meta.glob('../assets/profile.jpg', { eager: true, import: 'default' })
const MotionDiv = motion.div

function Portrait() {
  const [photo, setPhoto] = useState(photos['../assets/profile.jpg'])
  return (
    <MotionDiv className="portrait" initial={{ scale: 0.95 }} animate={{ scale: 1 }}
      transition={{ duration: 0.45, ease: 'easeOut' }}>
      <div className="portrait-core">
        {photo ? (
          <img src={photo} alt={PROFILE.name} width="400" height="400" fetchPriority="high"
            onError={() => setPhoto(null)} className="h-full w-full object-cover" />
        ) : <span aria-hidden="true">{PROFILE.initials}</span>}
      </div>
      {['code', 'database', 'branch'].map(name => (
        <span className={'orbit ' + name} key={name}><Icon name={name} size={30} /></span>
      ))}
    </MotionDiv>
  )
}

export default function HeroSection() {
  return (
    <SectionWrapper id="home">
      <div className="grid items-center gap-10 md:grid-cols-[1.55fr_1fr]">
        <div>
          <p className="badge">{PROFILE.badge}</p>
          <h1 className="mt-6">{PROFILE.name}</h1>
          <p className="mt-5 text-lg font-semibold text-[var(--text-strong)] lg:text-xl">{PROFILE.status}</p>
          <p className="mt-2 text-base leading-relaxed lg:text-lg">{PROFILE.summary}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a className="button primary" href="#projects">View Projects <Icon name="arrow" size={18} /></a>
            <a className="button secondary" href="#contact"><Icon name="mail" size={18} /> Contact Me</a>
            <ResumeLink />
          </div>
        </div>
        <Portrait />
      </div>
    </SectionWrapper>
  )
}
