export default function SectionWrapper({ id, children, className = '' }) {
  return (
    <section id={id} data-scene className={'stop ' + className}>
      <div className="panel">{children}</div>
    </section>
  )
}
