export default function FooterSection() {
  return (
    <footer className="border-t border-[var(--border)] px-5 py-8 sm:px-8">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 text-sm text-[var(--text)] sm:flex-row">
        <p>© {new Date().getFullYear()} Hemnath. All rights reserved.</p>
        <div className="flex items-center gap-4">
          <a
            href="https://github.com/hemnath-gokul"
            target="_blank"
            rel="noreferrer"
            className="hover:text-[var(--primary)]"
          >
            GitHub
          </a>
          <a
            href="https://www.linkedin.com/in/hemnathcs/"
            target="_blank"
            rel="noreferrer"
            className="hover:text-[var(--primary)]"
          >
            LinkedIn
          </a>
          <a href="mailto:hemsist@gmail.com" className="hover:text-[var(--primary)]">
            Email
          </a>
        </div>
      </div>
    </footer>
  )
}
