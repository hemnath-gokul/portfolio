import SectionHeading from '../components/SectionHeading'
import SectionWrapper from '../components/SectionWrapper'
import { useEffect } from 'react'

// #region agent log
fetch('http://127.0.0.1:7505/ingest/89bc2772-ede5-484f-8cc8-c73836cc84b7', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json', 'X-Debug-Session-Id': '0ca1bc' },
  body: JSON.stringify({
    sessionId: '0ca1bc',
    runId: 'pre-fix',
    hypothesisId: 'H12',
    location: 'ContactSection.jsx:6',
    message: 'Contact module loaded',
    data: {},
    timestamp: Date.now(),
  }),
}).catch(() => {})
// #endregion

export default function ContactSection() {
  // #region agent log
  const debugLog = (hypothesisId, location, message, data = {}) => {
    fetch('http://127.0.0.1:7505/ingest/89bc2772-ede5-484f-8cc8-c73836cc84b7', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Debug-Session-Id': '0ca1bc' },
      body: JSON.stringify({
        sessionId: '0ca1bc',
        runId: 'pre-fix',
        hypothesisId,
        location,
        message,
        data,
        timestamp: Date.now(),
      }),
    }).catch(() => {})
  }
  // #endregion

  // #region agent log
  const handleFormSubmit = (event) => {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    const name = formData.get('name')?.toString().trim() ?? ''
    const email = formData.get('email')?.toString().trim() ?? ''
    const message = formData.get('message')?.toString().trim() ?? ''

    debugLog('H1', 'ContactSection.jsx:25', 'Form submit handler triggered', {
      defaultPrevented: event.defaultPrevented,
      hasName: Boolean(name),
      hasEmail: Boolean(email),
      hasMessage: Boolean(message),
    })

    const subject = encodeURIComponent(`Portfolio Contact from ${name || 'Visitor'}`)
    const body = encodeURIComponent(
      `Name: ${name || 'N/A'}\nEmail: ${email || 'N/A'}\n\nMessage:\n${message || 'N/A'}`,
    )
    window.location.href = `mailto:hemsist@gmail.com?subject=${subject}&body=${body}`
  }
  // #endregion

  // #region agent log
  const handleSubmitButtonClick = () => {
    debugLog('H2', 'ContactSection.jsx:34', 'Submit button clicked', {
      buttonType: 'button',
    })
  }
  // #endregion

  // #region agent log
  useEffect(() => {
    debugLog('H6', 'ContactSection.jsx:42', 'Contact section mounted', {
      pathname: window.location.pathname,
    })
  }, [])
  // #endregion

  return (
    <SectionWrapper id="contact">
      <div className="mx-auto max-w-6xl">
        <SectionHeading
          eyebrow="Contact"
          title="Let us connect"
          description="I am open to placement opportunities, internships, and collaborative projects."
        />
        <div className="grid gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6">
            <h3 className="text-xl font-semibold text-[var(--text-strong)]">Professional Links</h3>
            <ul className="mt-4 space-y-3 text-[var(--text)]">
              <li>
                Email:{' '}
                <a
                  href="mailto:hemsist@gmail.com"
                  className="text-[var(--primary)] hover:underline"
                  onClick={() =>
                    debugLog('H3', 'ContactSection.jsx:49', 'Email link clicked', { href: 'mailto:hemsist@gmail.com' })
                  }
                >
                  hemsist@gmail.com
                </a>
              </li>
              <li>
                LinkedIn:{' '}
                <a
                  href="https://www.linkedin.com/in/hemnathcs/"
                  target="_blank"
                  rel="noreferrer"
                  className="text-[var(--primary)] hover:underline"
                  onClick={() =>
                    debugLog('H4', 'ContactSection.jsx:63', 'LinkedIn link clicked', {
                      href: 'https://www.linkedin.com/in/hemnathcs/',
                    })
                  }
                >
                  linkedin.com/in/hemnathcs
                </a>
              </li>
              <li>
                GitHub:{' '}
                <a
                  href="https://github.com/hemnath-gokul"
                  target="_blank"
                  rel="noreferrer"
                  className="text-[var(--primary)] hover:underline"
                  onClick={() =>
                    debugLog('H5', 'ContactSection.jsx:79', 'GitHub link clicked', {
                      href: 'https://github.com/hemnath-gokul',
                    })
                  }
                >
                  github.com/hemnath-gokul
                </a>
              </li>
            </ul>
          </div>

          <form className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6" onSubmit={handleFormSubmit}>
            <h3 className="text-xl font-semibold text-[var(--text-strong)]">Send a Message</h3>
            <div className="mt-4 space-y-4">
              <input
                type="text"
                name="name"
                placeholder="Your Name"
                className="w-full rounded-lg border border-[var(--border)] bg-transparent px-4 py-2 text-[var(--text-strong)] outline-none focus:border-[var(--primary)]"
              />
              <input
                type="email"
                name="email"
                placeholder="Your Email"
                className="w-full rounded-lg border border-[var(--border)] bg-transparent px-4 py-2 text-[var(--text-strong)] outline-none focus:border-[var(--primary)]"
              />
              <textarea
                rows={4}
                name="message"
                placeholder="Your Message"
                className="w-full rounded-lg border border-[var(--border)] bg-transparent px-4 py-2 text-[var(--text-strong)] outline-none focus:border-[var(--primary)]"
              />
              <button
                type="submit"
                onClick={handleSubmitButtonClick}
                className="rounded-lg bg-[var(--primary)] px-4 py-2 font-semibold text-white transition hover:opacity-95"
              >
                Submit
              </button>
            </div>
          </form>
        </div>
      </div>
    </SectionWrapper>
  )
}
