import { useRef, useState } from 'react'
import Beat from '../components/Beat'
import Headline from '../components/Headline'
import Icon from '../components/Icon'
import ResumeLink from '../components/ResumeLink'
import { CONTACT, PROFILE, SOCIALS } from '../utils/constants'

const formId = import.meta.env.VITE_FORMSPREE_ID?.trim()

function ContactForm() {
  const [status, setStatus] = useState('idle')
  const sending = status === 'sending'

  async function send(event) {
    event.preventDefault()
    if (sending) return
    const form = event.currentTarget
    const data = new FormData(form)
    for (const [name, value] of data) {
      if (!value.trim()) {
        form.elements.namedItem(name).focus()
        setStatus('empty')
        return
      }
      data.set(name, value.trim())
    }

    setStatus('sending')
    try {
      const result = await fetch('https://formspree.io/f/' + encodeURIComponent(formId), {
        method: 'POST',
        headers: { Accept: 'application/json' },
        body: data,
        signal: AbortSignal.timeout(20000),
      })
      if (!result.ok) {
        setStatus(result.status === 429 ? 'limited' : 'error')
        return
      }
      form.reset()
      setStatus('success')
    } catch {
      setStatus('error')
    }
  }

  return (
    <form onSubmit={send}>
      <fieldset className="grid gap-4" disabled={sending}>
        <legend className="sr-only">Send a message</legend>
        <label>
          Name
          <input name="name" autoComplete="name" required />
        </label>
        <label>
          Email
          <input type="email" name="email" autoComplete="email" required />
        </label>
        <label>
          Message
          <textarea rows={4} name="message" required />
        </label>
        <button type="submit" className="button justify-self-start">
          {sending ? 'Sending…' : 'Send message'}
        </button>
      </fieldset>
      <p role="status" aria-live="polite" className="mt-3 min-h-6">
        {CONTACT.messages[status]}
      </p>
    </form>
  )
}

export default function ContactSection({ onOpenResume }) {
  const dialog = useRef(null)
  return (
    <section id="contact" aria-labelledby="contact-title">
      <Beat stop="contact" align="right">
        <Headline id="contact-title">{CONTACT.heading}</Headline>
        <p>
          {PROFILE.availability}. {CONTACT.invitation}
        </p>
        <ul className="rows">
          {SOCIALS.map(({ label, href, text }) => (
            <li key={label}>
              <span className="muted">{label}</span>
              <a href={href}>{text}</a>
            </li>
          ))}
        </ul>
        <div className="actions">
          {formId && (
            <button type="button" className="button" onClick={() => dialog.current.showModal()}>
              Send a message
            </button>
          )}
          <ResumeLink onOpenResume={onOpenResume} />
        </div>
        {formId && (
          <dialog ref={dialog} className="sheet" aria-label="Send a message">
            <div className="dialog-head">
              Send a message
              <button
                type="button"
                className="icon-button"
                aria-label="Close form"
                onClick={() => dialog.current.close()}
              >
                <Icon name="close" />
              </button>
            </div>
            <ContactForm />
          </dialog>
        )}
      </Beat>
    </section>
  )
}
