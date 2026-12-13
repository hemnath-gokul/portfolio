import { useState } from 'react'
import small from '../assets/character/hemnath-480.webp'
import medium from '../assets/character/hemnath-800.webp'
import large from '../assets/character/hemnath-1200.webp'
import { PROFILE } from '../utils/constants'

function ImagePortrait({ variant }) {
  const [failed, setFailed] = useState(false)
  const initials = PROFILE.name
    .split(' ')
    .map((part) => part[0])
    .join('')

  if (failed) {
    return (
      <span className="portrait-monogram" aria-hidden="true">
        {initials}
      </span>
    )
  }

  const sizes = variant === 'inset' ? '76px' : '(max-width: 56rem) min(72vw, 20rem), 22rem'
  return (
    <img
      src={variant === 'inset' ? small : medium}
      srcSet={`${small} 480w, ${medium} 800w, ${large} 1200w`}
      sizes={sizes}
      alt={PROFILE.name + ' portrait in a dark suit'}
      width="1200"
      height="2040"
      loading="lazy"
      decoding="async"
      draggable="false"
      onError={() => setFailed(true)}
    />
  )
}

// Extensible portrait frame: renders the cut-out portrait on a pale architectural slab so
// the dark suit maintains clear separation, with a slot ready for a future 3D GLB model.
export default function Portrait({ mode = 'image', Model, variant = 'full' }) {
  return (
    <div className={`portrait-frame portrait-${variant}`} data-mode={mode}>
      {mode === 'glb' && Model ? <Model /> : <ImagePortrait variant={variant} />}
    </div>
  )
}
