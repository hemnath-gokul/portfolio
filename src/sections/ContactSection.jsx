import { useState } from 'react'
import SectionWrapper from '../components/SectionWrapper'
import Icon from '../components/Icon'
import { CONTACT, SOCIALS } from '../utils/constants'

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
        <label>Name<input name="name" autoComplete="name" required /></label>
        <label>Email<input type="email" name="email" autoComplete="email" required /></label>
        <label>Message<textarea rows={4} name="message" required /></label>
        <button type="submit" className="button primary justify-self-start">
          {sending ? 'Sending…' : 'Send message'} <Icon name="arrow" size={18} />
        </button>
      </fieldset>
      <p role="status" aria-live="polite" className="mt-3 min-h-6">{CONTACT.messages[status]}</p>
    </form>
  )
}

export default function ContactSection() {
  return (
    <SectionWrapper id="contact">
      <div className="grid gap-9 md:grid-cols-2">
        <div>
          <h2>{CONTACT.heading}</h2>
          <p className="mt-4">{CONTACT.invitation}</p>
        </div>
        <ul className={formId ? 'space-y-4 md:col-start-1' : 'space-y-4 md:justify-self-center'}>
          {SOCIALS.map(({ label, href, text }) => (
            <li key={label}>
              <a href={href} className="inline-link break-all sm:text-base">
                {text} <Icon name={label === 'Email' ? 'mail' : 'external'} size={17} />
              </a>
            </li>
          ))}
        </ul>
        {formId && <div className="md:col-start-2 md:row-start-1 md:row-span-2"><ContactForm /></div>}
      </div>
    </SectionWrapper>
  )
}
