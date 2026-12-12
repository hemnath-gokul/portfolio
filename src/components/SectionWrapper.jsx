import { motion } from 'framer-motion'

const MotionSection = motion.section

const variants = {
  hidden: { opacity: 0, y: 28 },
  visible: { opacity: 1, y: 0 },
}

export default function SectionWrapper({ id, children, className = '' }) {
  return (
    <MotionSection
      id={id}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.2 }}
      variants={variants}
      transition={{ duration: 0.5, ease: 'easeOut' }}
      className={`scroll-mt-24 px-5 py-16 sm:px-8 lg:px-12 ${className}`}
    >
      {children}
    </MotionSection>
  )
}
