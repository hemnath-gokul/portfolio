import { PROFILE, SOCIALS } from '../utils/constants'

export default function FooterSection() {
  return (
    <footer className="border-t border-[var(--border)] px-5 py-8">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 text-sm">
        <p>© {new Date().getFullYear()} {PROFILE.name}</p>
        <div className="flex gap-5">
          {SOCIALS.map(({ label, href }) => <a key={label} href={href}>{label}</a>)}
        </div>
      </div>
    </footer>
  )
}
