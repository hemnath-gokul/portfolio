import ThemeToggle from './ThemeToggle'

export default function Navbar({ links, activeSection, theme, onToggleTheme }) {
  return (
    <header className="sticky top-0 z-50 border-b border-[var(--border)] bg-[color:var(--nav-bg)] backdrop-blur-xl">
      <nav className="mx-auto flex w-full max-w-6xl items-center justify-between px-5 py-3 sm:px-8">
        <a href="#home" className="text-lg font-bold text-[var(--text-strong)]">
          Hemnath
        </a>

        <div className="hidden items-center gap-2 md:flex">
          {links.map((link) => {
            const isActive = activeSection === link.id
            return (
              <a
                key={link.id}
                href={`#${link.id}`}
                className={`rounded-full px-3 py-2 text-sm transition ${
                  isActive
                    ? 'bg-[var(--primary-soft)] text-[var(--primary)]'
                    : 'text-[var(--text)] hover:text-[var(--text-strong)]'
                }`}
              >
                {link.label}
              </a>
            )
          })}
        </div>

        <ThemeToggle theme={theme} onToggle={onToggleTheme} />
      </nav>
    </header>
  )
}
