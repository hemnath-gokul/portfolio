export default function SectionWrapper({ id, children, className = '' }) {
  return (
    <section id={id} className={`scroll-mt-16 px-5 py-14 sm:px-8 lg:py-18 ${className}`}>
      <div className="mx-auto max-w-6xl">{children}</div>
    </section>
  )
}
