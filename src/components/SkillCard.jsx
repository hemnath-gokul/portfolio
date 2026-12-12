import { motion } from 'framer-motion'

const MotionArticle = motion.article

export default function SkillCard({ icon, name, type }) {
  return (
    <MotionArticle
      whileHover={{ y: -6, scale: 1.01 }}
      transition={{ duration: 0.2 }}
      className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm"
    >
      <p className="mb-3 text-2xl">{icon}</p>
      <h3 className="text-lg font-semibold text-[var(--text-strong)]">{name}</h3>
      <p className="text-sm text-[var(--text)]">{type}</p>
    </MotionArticle>
  )
}
