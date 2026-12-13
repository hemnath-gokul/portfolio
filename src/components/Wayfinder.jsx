import { LENGTH, STOPS, ZONES } from '../warehouse/config'
import Icon from './Icon'

// The distance meter. While scrolling, the walkthrough writes the zone and the distance and
// stretches the walked line straight on these elements.
export default function Wayfinder({ current, chapter }) {
  const index = STOPS.findIndex(({ id }) => id === current)
  const previous = STOPS[index - 1]
  const next = STOPS[index + 1] ?? STOPS[0]
  return (
    <nav className="meter" aria-label="Distance walked">
      <p className="readout" aria-hidden="true">
        <span data-zone>{ZONES[0].zone}</span> <span className="dash">— </span>
        <span data-metres>000</span> / {Math.round(LENGTH)} M
      </p>
      <ol className="scale">
        {ZONES.map(({ id, label, from }) => (
          <li key={id} style={{ '--at': from / LENGTH }}>
            <a
              href={'#' + id}
              aria-label={label + ', at ' + Math.round(from) + ' metres'}
              aria-current={chapter === id ? 'location' : undefined}
            >
              <span>{label}</span>
            </a>
          </li>
        ))}
      </ol>
      <span className="walked" aria-hidden="true" />
      <div className="steps">
        {previous && (
          <a className="back" href={'#' + previous.id} aria-label={'Previous: ' + previous.label}>
            <Icon name="arrow" size={18} />
          </a>
        )}
        <a href={'#' + next.id} aria-label={'Next: ' + next.label}>
          <Icon name="arrow" size={18} />
        </a>
      </div>
    </nav>
  )
}
