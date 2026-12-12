import { motion } from 'framer-motion'

const MotionArticle = motion.article

export default function ProjectCard({ title, description, stack, github }) {
  return (
    <MotionArticle
      whileHover={{ y: -8 }}
      transition={{ duration: 0.2 }}
      className="flex h-full flex-col rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm"
    >
      <h3 className="text-xl font-semibold text-[var(--text-strong)]">{title}</h3>
      <p className="mt-3 flex-1 text-[var(--text)]">{description}</p>
      <div className="mt-4 flex flex-wrap gap-2">
        {stack.map((item) => (
          <span
            key={item}
            className="rounded-full bg-[var(--primary-soft)] px-3 py-1 text-xs font-medium text-[var(--primary)]"
          >
            {item}
          </span>
        ))}
      </div>
      <a
        href={github}
        target="_blank"
        rel="noreferrer"
        className="mt-6 inline-flex w-fit items-center rounded-lg border border-[var(--border)] px-4 py-2 text-sm font-semibold text-[var(--text-strong)] transition hover:border-[var(--primary)] hover:text-[var(--primary)]"
      >
        View on GitHub
      </a>
    </MotionArticle>
  )
}
