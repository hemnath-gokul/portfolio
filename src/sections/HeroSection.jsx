import { motion } from 'framer-motion'
import SectionWrapper from '../components/SectionWrapper'

const MotionDiv = motion.div

export default function HeroSection() {
  return (
    <SectionWrapper id="home" className="pt-24 sm:pt-28">
      <div className="mx-auto grid max-w-6xl items-center gap-10 md:grid-cols-2">
        <MotionDiv
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.7 }}
        >
          <p className="mb-4 inline-block rounded-full border border-[var(--border)] bg-[var(--surface)] px-4 py-1 text-sm text-[var(--text)]">
            Aspiring Software Engineer | Java Developer
          </p>
          <h1 className="text-4xl font-bold leading-tight text-[var(--text-strong)] sm:text-5xl lg:text-6xl">
            Hemnath
          </h1>
          <p className="mt-5 text-lg text-[var(--text)]">
            Passionate about problem-solving and scalable software development
          </p>
          <div className="mt-8 flex flex-wrap gap-4">
            <a
              href="#projects"
              className="rounded-xl bg-[var(--primary)] px-5 py-3 font-semibold text-white shadow-lg shadow-[var(--primary-shadow)] transition hover:-translate-y-0.5"
            >
              View Projects
            </a>
            <a
              href="#contact"
              className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-5 py-3 font-semibold text-[var(--text-strong)] transition hover:border-[var(--primary)] hover:text-[var(--primary)]"
            >
              Contact Me
            </a>
          </div>
        </MotionDiv>

        <MotionDiv
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.2 }}
          className="rounded-3xl border border-[var(--border)] bg-[var(--glass)] p-8 shadow-xl backdrop-blur-lg"
        >
          <h2 className="text-2xl font-semibold text-[var(--text-strong)]">Placement-Focused Profile</h2>
          <ul className="mt-5 space-y-3 text-[var(--text)]">
            <li>Final-year B.E CSE student with strong Java fundamentals.</li>
            <li>Consistent practice in DSA for coding interviews.</li>
            <li>Focused on building clean and scalable software projects.</li>
          </ul>
        </MotionDiv>
      </div>
    </SectionWrapper>
  )
}
