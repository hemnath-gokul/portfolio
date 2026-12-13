import * as T from 'three'
import portraitUrl from '../../../assets/character/hemnath-800.webp'
import { PROFILE } from '../../../utils/constants'
import { PLACES, ZONES } from '../../config'
import { zAt } from '../../plan'
import { ramp } from '../../route'
import { BRASS, CONCRETE, DARK, FINISH, LIGHT, SLATE, lambert } from '../materials'

// Entrance hall: an architectural press stamps the parcel beside a pale portrait slab.
export function hall({ scene, track, box, put, paint, write, atlasSign, pictures, quality }) {
  const P = zAt(PLACES.press)

  // Press portal frame and moving stamper.
  for (const x of [-1.5, 1.5]) put(0.35, 4, 0.9, DARK, x, 2, P, FINISH.slate)
  put(3.35, 0.5, 1, DARK, 0, 4.1, P, FINISH.slate)
  const press = new T.Group()
  press.position.set(0, 0, P)
  scene.add(press)
  box(1.3, 0.3, 1.1, BRASS, 0, 0, 0, press)
  box(0.3, 2.2, 0.3, 0x87919a, 0, 1.2, 0, press)

  // Entrance Hall frieze sign packed into the shared atlas.
  put(5, 1.1, 0.2, DARK, -4.4, 6.4, P - 2.5, FINISH.slate)
  atlasSign(
    4.8,
    1,
    960,
    200,
    (g, w, h) => {
      g.fillStyle = '#fff'
      write(g, ZONES[1].zone.toUpperCase(), w / 2, h / 2 + 8, 170, w * 0.94)
    },
    -4.4,
    6.4,
    P - 2.5 + 0.11,
    { lit: false },
  )

  // Pale architectural portrait slab displaying the cut-out portrait on light stone.
  const slab = new T.Group()
  slab.position.set(-5.3, 0, P + 1.4)
  slab.rotation.y = 0.48
  scene.add(slab)
  box(2.7, 0.36, 0.72, DARK, 0, 0.18, 0, slab)
  box(2.5, 4.2, 0.24, LIGHT, 0, 2.46, 0, slab)
  box(0.08, 4.2, 0.26, BRASS, 1.29, 2.46, 0, slab)

  const portraitCanvas = document.createElement('canvas')
  portraitCanvas.width = 600
  portraitCanvas.height = 1020
  const pg = portraitCanvas.getContext('2d')
  pg.fillStyle = '#eae9e4'
  pg.fillRect(0, 0, 600, 1020)
  pg.fillStyle = '#3b4753'
  pg.textAlign = 'center'
  pg.textBaseline = 'middle'
  pg.font = '600 132px sans-serif'
  pg.fillText(
    PROFILE.name
      .split(' ')
      .map((w) => w[0])
      .join(''),
    300,
    510,
  )
  const portraitTex = track(new T.CanvasTexture(portraitCanvas))
  portraitTex.colorSpace = T.SRGBColorSpace
  portraitTex.anisotropy = quality.anisotropy

  // Load portrait asynchronously during prepare() without failing the 3D scene if blocked.
  pictures.push({
    paint() {},
    async load(signal) {
      try {
        const img = new Image()
        img.decoding = 'async'
        await new Promise((resolve, reject) => {
          const onAbort = () => reject(new Error('aborted'))
          signal?.addEventListener('abort', onAbort, { once: true })
          img.onload = () => {
            signal?.removeEventListener('abort', onAbort)
            resolve()
          }
          img.onerror = () => {
            signal?.removeEventListener('abort', onAbort)
            reject(new Error('portrait load failed'))
          }
          img.src = portraitUrl
        })
        if (signal?.aborted) return
        pg.fillStyle = '#eae9e4'
        pg.fillRect(0, 0, 600, 1020)
        pg.drawImage(img, 24, 24, 552, 972)
        portraitTex.needsUpdate = true
      } catch {
        // Monogram fallback remains cleanly painted on pale stone.
      }
    },
  })

  const portraitMat = track(lambert(0xffffff, { map: portraitTex }))
  const portraitPlane = new T.Mesh(track(new T.PlaneGeometry(2.26, 3.84)), portraitMat)
  portraitPlane.position.set(0, 2.46, 0.13)
  portraitPlane.receiveShadow = quality.shadows
  slab.add(portraitPlane)

  // Architectural bench & monitor vignette plus cast-concrete specimen plinths.
  put(3.2, 0.1, 1.3, 0x8f8672, -5, 1, P - 2.6, FINISH.concrete)
  for (const x of [-6.4, -3.6]) put(0.12, 1, 1.1, DARK, x, 0.5, P - 2.6, FINISH.slate)
  put(1.1, 0.7, 0.06, DARK, -5.2, 1.55, P - 2.8, FINISH.slate)
  put(0.1, 0.3, 0.1, DARK, -5.2, 1.15, P - 2.8, FINISH.slate)
  put(0.8, 0.04, 0.3, LIGHT, -5.1, 1.07, P - 2.3, FINISH.paper)

  for (const [x, h, z, color] of [
    [-7.4, 1.2, P - 7.5, CONCRETE],
    [-7.4, 0.75, P - 9.2, SLATE],
    [5.4, 1.35, P - 10.5, CONCRETE],
    [5.4, 0.9, P - 12.2, SLATE],
  ])
    put(1.1, h, 1.1, color, x, h / 2, z, color === SLATE ? FINISH.slate : FINISH.concrete)

  // Reference paint helper kept available if needed.
  void paint

  return ({ at }) => {
    const t = at('about')
    const hit = ramp(0.45, 0.55, t) - ramp(0.62, 0.75, t)
    press.position.y = 3.1 - hit * 1.2
  }
}
