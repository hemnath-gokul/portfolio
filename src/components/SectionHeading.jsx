export default function SectionHeading({ eyebrow, title, description }) {
  return (
    <div className="mb-10 max-w-2xl">
      <p className="mb-2 text-sm font-semibold uppercase tracking-[0.2em] text-[var(--primary)]">
        {eyebrow}
      </p>
      <h2 className="text-3xl font-bold text-[var(--text-strong)] sm:text-4xl">{title}</h2>
      {description && <p className="mt-3 text-[var(--text)]">{description}</p>}
    </div>
  )
}
