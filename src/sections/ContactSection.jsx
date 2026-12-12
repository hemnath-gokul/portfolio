import { EMAIL, SOCIALS } from '../utils/constants'
import SectionHeading from '../components/SectionHeading'
import SectionWrapper from '../components/SectionWrapper'
export default function ContactSection() {
  return (
    <SectionWrapper id="contact">
      <div className="mx-auto max-w-6xl">
        <SectionHeading
          eyebrow="Contact"
          title="Open to fresher roles and opportunities"
        />
        <div className="grid gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6">
            <h3 className="text-xl font-semibold text-[var(--text-strong)]">Professional Links</h3>
            <ul className="mt-4 space-y-3 text-[var(--text)]">
              {SOCIALS.map(({ label, href, text }) => (
                <li key={label}><a href={href}>{text}</a></li>
              ))}
            </ul>
          </div>

          <form className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6" action={'mailto:' + EMAIL} method="post" encType="text/plain">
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
