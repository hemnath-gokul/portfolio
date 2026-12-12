export default function SkillCard({ category, items }) {
  return (
    <article className="border-t border-[var(--border)] py-5">
      <h3>{category}</h3>
      <ul className="mt-4 flex flex-wrap gap-2">
        {items.map(item => <li key={item} className="tag">{item}</li>)}
      </ul>
    </article>
  )
}
