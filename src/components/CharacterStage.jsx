import { useState } from 'react'
import { PROFILE } from '../utils/constants'
import small from '../assets/character/hemnath-480.webp'
import medium from '../assets/character/hemnath-800.webp'
import large from '../assets/character/hemnath-1200.webp'

function Portrait() {
  const [failed, setFailed] = useState(false)
  if (failed) return <span className="monogram">{PROFILE.initials}</span>
  return (
    <img
      src={medium}
      srcSet={`${small} 480w, ${medium} 800w, ${large} 1200w`}
      sizes="(max-width: 860px) min(64vw, 350px), min(32vw, 53vh, 620px)"
      alt={PROFILE.name + ' in a black suit and sunglasses'}
      width="1200"
      height="2040"
      fetchPriority="high"
      draggable="false"
      onError={() => setFailed(true)}
    />
  )
}

// Keep artwork and lighting independent of the renderer. A future GLB adapter
// can supply a model component here without changing the hero or loading Three.js now.
export default function CharacterStage({ mode = 'image', Model }) {
  return (
    <div className="character">
      <div className="aura" />
      <svg className="orbits" viewBox="0 0 640 640" fill="none" aria-hidden="true">
        <defs>
          <linearGradient id="trail" x2="1" y2="0.45">
            <stop stopColor="currentColor" stopOpacity="0.05" />
            <stop offset=".32" stopColor="currentColor" />
            <stop offset=".67" stopColor="currentColor" stopOpacity=".24" />
            <stop offset="1" stopColor="currentColor" />
          </linearGradient>
        </defs>
        <g transform="rotate(-31 320 320)" stroke="url(#trail)">
          <ellipse cx="320" cy="320" rx="347" ry="162" />
          <ellipse cx="320" cy="320" rx="376" ry="196" opacity=".45" />
          <ellipse cx="320" cy="320" rx="352" ry="169" opacity=".3" />
          <g fill="currentColor" stroke="none">
            <circle cx="-27" cy="320" r="3.5" />
            <circle cx="621" cy="239.4" r="4" />
            <circle cx="660" cy="403.7" r="2.5" />
          </g>
        </g>
        <circle cx="320" cy="320" r="264" stroke="currentColor" opacity=".22" strokeDasharray="2 7" />
        <path stroke="currentColor" d="M105 142h12m-6-6v12m432 310h12m-6-6v12M498 57h8m-4-4v8" />
      </svg>
      <div className="ground" />
      <div className="portrait">{mode === 'glb' && Model ? <Model /> : <Portrait />}</div>
    </div>
  )
}
