import Icon from './Icon'

export default function SoundToggle({ sound, onToggle, className = '' }) {
  return (
    <button
      type="button"
      className={('sound-toggle ' + className).trim()}
      aria-pressed={sound}
      aria-label={sound ? 'Mute ambient sound' : 'Play ambient sound'}
      onClick={onToggle}
      data-cursor="OPEN"
    >
      <Icon name={sound ? 'soundOn' : 'soundOff'} size={17} />
      <span className="sound-label">{sound ? 'Sound on' : 'Sound'}</span>
    </button>
  )
}
