import { STOPS, ZONES } from '../warehouse/config'

// One stop of the walk: text beside the part of the building it describes. The
// walkthrough marks the stop the visitor is at with `data-active`.
export default function Beat({
  stop,
  align = 'left',
  as = 'div',
  className = '',
  media,
  children,
  ...rest
}) {
  const Tag = as
  const { chapter } = STOPS.find(({ id }) => id === stop)
  const { night } = ZONES.find(({ id }) => id === chapter)
  return (
    <Tag
      className={('beat ' + className).trim()}
      data-scene={stop}
      data-align={align}
      data-tone={night > 0.5 ? 'night' : 'day'}
      data-active={stop === 'home' ? '' : undefined}
      {...rest}
    >
      <div className="panel">
        {media}
        <div className="panel-body">{children}</div>
      </div>
    </Tag>
  )
}
