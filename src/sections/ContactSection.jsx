import SectionHeading from '../components/SectionHeading'
import SectionWrapper from '../components/SectionWrapper'
export default function ContactSection() {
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
                >
                  github.com/hemnath-gokul
                </a>
              </li>
            </ul>
          </div>

          <form className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6" action="mailto:hemsist@gmail.com" method="post" encType="text/plain">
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
