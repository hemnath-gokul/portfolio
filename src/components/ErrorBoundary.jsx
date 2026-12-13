import { Component } from 'react'
import { PROFILE, SOCIALS } from '../utils/constants'

// Catches render errors in the app root or isolated interactive dialogs/enhancements so
// essential recruiter content and recovery navigation stay reachable.
export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { error: null }
  }

  static getDerivedStateFromError(error) {
    return { error }
  }

  componentDidCatch(error, info) {
    console.error('Portfolio boundary caught an error.', error, info?.componentStack)
    this.props.onError?.(error)
  }

  render() {
    if (!this.state.error) return this.props.children
    if (this.props.fallback !== undefined) {
      return typeof this.props.fallback === 'function'
        ? this.props.fallback(this.state.error, () => this.setState({ error: null }))
        : this.props.fallback
    }
    return (
      <main id="main" className="site flat error-fallback" data-tone="night">
        <section aria-labelledby="error-title">
          <div className="panel-body">
            <p className="figure muted">Recovery mode</p>
            <h1 id="error-title">{PROFILE.name}</h1>
            <p className="lead">{PROFILE.role}</p>
            <p>
              The interactive view ran into an unexpected error. You can reload the page or switch directly to the
              simple text view below.
            </p>
            <div className="actions">
              <button type="button" className="button" onClick={() => location.reload()}>
                Reload page
              </button>
              <a className="link" href="?view=flat">
                Open simple view
              </a>
            </div>
            <ul className="rows">
              {SOCIALS.map(({ label, href, text }) => (
                <li key={label}>
                  <span className="muted">{label}</span>
                  <a href={href}>{text}</a>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </main>
    )
  }
}
