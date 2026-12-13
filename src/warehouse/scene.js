import * as T from 'three'
import { CERTIFICATIONS, EDUCATION, EMAIL, PROFILE, PROFILES, SKILLS } from '../utils/constants'
import { EXHIBITS, LENGTH, PLACES, SHELVES, ZONES } from './config'
import { MONITOR, zAt } from './plan'
import { clamp, metresAt, mix, nightAt, ramp, settle } from './route'

// Builds the pavilion. `stops` are the planned stops that the page shows, in order.
export function buildWarehouse(canvas, stops) {
  const ids = stops.map(({ id }) => id)
  const V = (x, y, z) => new T.Vector3(x, y, z)
  const BRASS = 0xc9a66b,
    DARK = 0x1a2128,
    LIGHT = 0xeae9e4,
    CONCRETE = 0xc7c8c3,
    SLATE = 0x3b4753,
    CRATES = [0xc4baa6, 0xb5aa94, 0xd1c8b6, 0xa99d86]
  // Signs use the same typefaces as the page.
  const page = getComputedStyle(document.documentElement),
    SANS = page.getPropertyValue('--sans'),
    MONO = page.getPropertyValue('--mono')
  const gl = new T.WebGLRenderer({ canvas, antialias: true })
  gl.shadowMap.enabled = true
  gl.shadowMap.type = T.PCFSoftShadowMap
  let ratio = Math.min(devicePixelRatio, innerWidth < 896 ? 1.2 : 1.5)

  const scene = new T.Scene(),
    cam = new T.PerspectiveCamera(50, 1, 0.1, 88)
  const day = new T.Color(0xe2e3df),
    dusk = new T.Color(0x53616d),
    night = new T.Color(0x111820),
    air = new T.Color()
  scene.background = air
  scene.fog = new T.Fog(air, 26, 82)
  // Fog copies the color it is given. Share it instead, so it follows the light.
  scene.fog.color = air
  const hemi = new T.HemisphereLight(0xffffff, 0xc6c6c9, 2.1),
    sun = new T.DirectionalLight(0xfffaf3, 2.3)
  sun.castShadow = true
  sun.shadow.mapSize.set(1024, 1024)
  sun.shadow.bias = -0.0006
  sun.shadow.normalBias = 0.03
  Object.assign(sun.shadow.camera, { left: -17, right: 17, top: 17, bottom: -17, near: 1, far: 50 })
  // One lamp stands in for all of them: it lights the exhibit nearest the visitor.
  const lamp = new T.SpotLight(0xfff3e2, 0, 24, 0.85, 0.9, 1.4)
  scene.add(hemi, sun, sun.target, lamp, lamp.target)

  const lambert = (color, extra) => new T.MeshLambertMaterial({ color, ...extra })
  const cube = new T.BoxGeometry(1, 1, 1)
  const add = (m, x, y, z, parent = scene) => {
    m.position.set(x, y, z)
    parent.add(m)
    return m
  }
  const box = (w, h, d, mat, x = 0, y = 0, z = 0, parent = scene) => {
    const m = add(
      new T.Mesh(cube, mat.isMaterial || Array.isArray(mat) ? mat : lambert(mat)),
      x,
      y,
      z,
      parent,
    )
    m.scale.set(w, h, d)
    m.castShadow = m.receiveShadow = true
    return m
  }
  /* Everything that never moves is collected in two lists and drawn in two goes. The
     building itself casts no shadows, so the sun reaches inside. */
  const still = [],
    building = [],
    put = (...part) => still.push(part),
    shell = (...part) => building.push(part)

  /* Text and drawings become textures. `prepare` draws them all before the first frame. */
  const pictures = []
  function paint(w, h, draw) {
    const c = document.createElement('canvas')
    c.width = w
    c.height = h
    const t = new T.CanvasTexture(c)
    t.colorSpace = T.SRGBColorSpace
    t.anisotropy = 8
    t.paint = () => {
      // Kept in ordinary memory, where the copy to a texture is many times faster.
      const g = c.getContext('2d', { willReadFrequently: true })
      g.clearRect(0, 0, w, h)
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      draw(g, w, h)
      t.needsUpdate = true
    }
    pictures.push(t)
    return t
  }
  const write = (g, s, x, y, size, max, font = SANS, weight = 600) => {
    g.font = `${weight} ${size}px ${font}`
    const w = g.measureText(s).width
    if (w > max) g.font = `${weight} ${(size * max) / w}px ${font}`
    g.fillText(s, x, y)
  }
  const sheet = (w, h, tex, x, y, z, parent = scene, basic) => {
    const M = basic ? T.MeshBasicMaterial : T.MeshLambertMaterial
    const m = add(
      new T.Mesh(new T.PlaneGeometry(w, h), new M({ map: tex, transparent: true })),
      x,
      y,
      z,
      parent,
    )
    m.receiveShadow = !basic
    return m
  }
  const sheetGeo = new T.PlaneGeometry(1, 1)
  const faceAisle = (m) => {
    m.rotation.y = Math.PI / 2
    return m
  }

  /* Building */
  const END = zAt(LENGTH) - 10
  const ground = new T.Mesh(new T.PlaneGeometry(240, 490), lambert(0x8b9194))
  ground.rotation.x = -Math.PI / 2
  ground.position.set(0, -0.03, -60)
  ground.receiveShadow = true
  scene.add(ground)
  // Rooms are pale, except the gallery, which is dark so that the lit exhibits stand out.
  for (const { night: dark, from, to } of ZONES.slice(1)) {
    const [walls, roof, floor] = dark === 1 ? [0x2d3740, 0x1d242b, 0x757d83] : [LIGHT, 0xdfe0dc, CONCRETE]
    const start = zAt(from),
      end = to === LENGTH ? END : zAt(to),
      middle = (start + end) / 2
    for (const s of [-1, 1]) shell(0.3, 9, start - end, walls, s * 9.4, 4.5, middle)
    shell(19, 0.2, start - end, roof, 0, 9, middle)
    shell(19, 0.2, start - end, floor, 0, -0.1, middle)
  }
  const glow = new T.MeshBasicMaterial({ color: 0xffffff })
  for (const x of [-5, 0, 5]) {
    const m = box(1, 0.08, -END - 4, glow, x, 8.84, END / 2)
    m.castShadow = m.receiveShadow = false
  }
  for (let z = -6; z > END; z -= 6) {
    put(18.6, 0.3, 0.18, SLATE, 0, 8.55, z)
    for (const x of [-9.15, 9.15]) put(0.22, 8.6, 0.3, SLATE, x, 4.3, z)
  }
  for (const x of [-1.55, 1.55]) put(0.1, 0.012, -END - 16, BRASS, x, 0.006, END / 2)

  /* Front of the building and the shutter with the name on it */
  const DOOR = 12.6,
    HIGH = 6.6
  for (const s of [-1, 1]) {
    shell(9, 9.6, 0.4, CONCRETE, s * (DOOR / 2 + 4.5), 4.8, 0)
    put(0.35, HIGH + 0.3, 0.7, DARK, s * (DOOR / 2 + 0.1), HIGH / 2, 0.1)
  }
  shell(DOOR, 9.6 - HIGH, 0.4, CONCRETE, 0, HIGH + (9.6 - HIGH) / 2, 0)
  put(31.2, 0.35, 0.7, DARK, 0, 9.7, 0.1)
  put(DOOR + 0.9, 0.5, 0.9, DARK, 0, HIGH + 0.2, 0.15)
  // Joints between the concrete panels.
  for (let x = -14.4; x <= 14.4; x += 2.4)
    if (Math.abs(x) > DOOR / 2 + 0.5) put(0.035, 9.5, 0.02, 0x9fa3a1, x, 4.75, 0.21)
    else put(0.035, 2.5, 0.02, 0x9fa3a1, x, HIGH + 1.7, 0.21)
  for (const s of [-1, 1]) {
    for (const y of [3.2, 6.4]) put(8.6, 0.035, 0.02, 0x9fa3a1, s * (DOOR / 2 + 4.7), y, 0.21)
    put(0.36, 1.1, 0.36, DARK, s * 7.6, 0.55, 2.4)
    put(0.38, 0.08, 0.38, BRASS, s * 7.6, 0.9, 2.4)
    put(0.6, 0.35, 0.5, DARK, s * 8.4, 5.4, 0.45)
  }
  const nameTex = paint(1536, 818, (g, w, h) => {
    g.fillStyle = '#3b4753'
    g.fillRect(0, 0, w, h)
    g.fillStyle = '#f5f5f0'
    const words = PROFILE.name.toUpperCase().split(' ')
    g.font = `600 300px ${SANS}`
    const size = (300 * w * 0.82) / Math.max(...words.map((word) => g.measureText(word).width))
    words.forEach((word, n) =>
      write(g, word, w / 2, h / 2 + (n - (words.length - 1) / 2) * size * 1.04, size, w),
    )
    for (let y = 0; y < h; y += h / 22) {
      g.fillStyle = 'rgba(17,24,32,.3)'
      g.fillRect(0, y, w, 5)
      g.fillStyle = 'rgba(255,255,255,.08)'
      g.fillRect(0, y + 5, w, 3)
    }
  })
  const shutter = box(
    DOOR - 0.3,
    HIGH,
    0.12,
    [0, 1, 2, 3].map(() => lambert(DARK)).concat(lambert(0xffffff, { map: nameTex }), lambert(BRASS)),
    0,
    HIGH / 2,
    -0.34,
  )
  shutter.castShadow = false

  /* Conveyor */
  const beltFrom = 22,
    beltTo = END + 5,
    belt = [beltFrom - beltTo, (beltFrom + beltTo) / 2]
  put(1.5, 0.1, belt[0], 0x2b333b, 0, 0.7, belt[1])
  for (const x of [-0.82, 0.82]) put(0.12, 0.2, belt[0], DARK, x, 0.72, belt[1])
  for (let z = beltFrom - 1; z > beltTo; z -= 3)
    for (const x of [-0.78, 0.78]) put(0.09, 0.64, 0.09, DARK, x, 0.32, z)
  for (let z = beltFrom - 0.4; z > beltTo; z -= 0.75) put(1.46, 0.03, 0.12, 0x5a646d, 0, 0.76, z)

  /* The carton you follow */
  const carton = new T.Group()
  scene.add(carton)
  box(1.15, 0.95, 1.15, BRASS, 0, 1.255, 0, carton)
  box(1.16, 0.955, 0.16, 0xe8d8b4, 0, 1.255, 0, carton)
  const stuck = []
  const label = paint(512, 340, (g, w, h) => {
    g.fillStyle = '#fff'
    g.fillRect(0, 0, w, h)
    g.fillStyle = '#14171a'
    write(g, PROFILE.name, w / 2, 62, 84, w * 0.9)
    write(g, EMAIL, w / 2, 150, 60, w * 0.9, MONO, 400)
    for (let x = 40, n = 7; x < w - 44; n = (n * 13 + 5) % 17) {
      g.fillRect(x, 208, 3 + (n % 6), 100)
      x += 8 + (n % 9)
    }
  })
  stuck.push(sheet(1, 0.664, label, 0, 1.28, 0.59, carton))
  const top = sheet(1, 0.664, label, 0, 1.742, 0, carton)
  top.rotation.x = -Math.PI / 2
  stuck.push(top)
  stuck.push(faceAisle(sheet(1, 0.664, label, 0.59, 1.28, 0, carton)))

  /* Entrance hall: a press stamps the label */
  const P = zAt(PLACES.press)
  for (const x of [-1.5, 1.5]) put(0.35, 4, 0.9, DARK, x, 2, P)
  put(3.35, 0.5, 1, DARK, 0, 4.1, P)
  const press = new T.Group()
  press.position.set(0, 0, P)
  scene.add(press)
  box(1.3, 0.3, 1.1, BRASS, 0, 0, 0, press)
  box(0.3, 2.2, 0.3, 0x87919a, 0, 1.2, 0, press)
  const sign = (s, z, y) => {
    put(5, 1.1, 0.2, DARK, -4.4, y, z)
    sheet(
      4.8,
      1,
      paint(960, 200, (g, w, h) => {
        g.fillStyle = '#fff'
        write(g, s, w / 2, h / 2 + 8, 170, w * 0.94)
      }),
      -4.4,
      y,
      z + 0.11,
    )
  }
  sign(ZONES[1].zone.toUpperCase(), P - 2.5, 6.4)
  put(3.2, 0.1, 1.3, 0x8f8672, -5, 1, P)
  for (const x of [-6.4, -3.6]) put(0.12, 1, 1.1, DARK, x, 0.5, P)
  put(1.1, 0.7, 0.06, DARK, -5.2, 1.55, P - 0.2)
  put(0.1, 0.3, 0.1, DARK, -5.2, 1.15, P - 0.2)
  put(0.8, 0.04, 0.3, LIGHT, -5.1, 1.07, P + 0.3)
  for (const [x, y, z, s] of [
    [-7.6, 0.5, -10, 1],
    [-7.4, 1.4, -10, 0.8],
    [-6.4, 0.45, -9.4, 0.9],
    [-7.7, 0.55, -16, 1.1],
    [4.6, 0.5, -15, 1],
    [5.8, 0.6, -15.2, 1.2],
    [5.3, 1.5, -15.1, 0.8],
  ])
    put(s, s, s, CRATES[Math.round(s * 10) % 4], x, y, z + P + 13)

  /* Racking */
  function rack(x, z, wide, fill, levels = [1, 2.75, 4.5]) {
    for (const s of [-1, 1])
      for (const d of [-0.6, 0.6]) put(0.12, 6, 0.12, DARK, x + d, 3, z + (s * wide) / 2)
    for (const y of levels) {
      put(1.4, 0.1, wide, 0x4a5560, x, y, z)
      for (const d of [-0.66, 0.66]) put(0.08, 0.2, wide, DARK, x + d, y - 0.05, z)
    }
    levels.forEach((y, n) => {
      for (let k = 0; k < fill[n]; k++) {
        const r = Math.abs(Math.sin(z * 7.1 + x * 3.3 + n * 5.7 + k * 2.9)),
          s = (wide / fill[n]) * (0.62 + r * 0.26),
          h = 0.65 + r * 0.7
        put(
          1.05,
          h,
          s,
          CRATES[(k + n + Math.round(r * 9)) % 4],
          x,
          y + 0.05 + h / 2,
          z + ((k + 0.5 - fill[n] / 2) * wide) / fill[n],
        )
      }
    })
  }
  const bayZ = SHELVES.map(zAt)
  const bays = SKILLS.map(({ category, items }, n) => {
    const z = bayZ[n]
    rack(-4.7, z, 5.8, [0, 0, 0])
    const boxes = items.map((s, k) => {
      const tint = CRATES[(k + n) % 4],
        plain = lambert(tint)
      const face = lambert(0xffffff, {
        map: paint(640, 320, (c, w, h) => {
          c.fillStyle = '#' + tint.toString(16).padStart(6, '0')
          c.fillRect(0, 0, w, h)
          c.fillStyle = 'rgba(255,255,255,.3)'
          c.fillRect(0, 0, w, 26)
          c.fillStyle = '#14171a'
          const words = s.split(/(?<=,|and) /)
          if (words.length > 1 && s.length > 14) {
            write(c, words[0], w / 2, h * 0.36, 118, w * 0.88)
            write(c, words[1], w / 2, h * 0.73, 118, w * 0.88)
          } else write(c, s, w / 2, h * 0.55, 140, w * 0.88)
        }),
      })
      const by = 1.7 + Math.floor(k / 2) * 1.75,
        bz = z + (k % 2 ? -1.37 : 1.37)
      box(1.15, 1.3, 2.6, plain, -4.6, by, bz)
      const front = faceAisle(add(new T.Mesh(sheetGeo, face), -4.02, by, bz))
      front.scale.set(2.6, 1.3, 1)
      front.receiveShadow = true
      return [face, plain, tint]
    })
    const lit = lambert(DARK)
    box(0.16, 0.85, 5.2, lit, -3.95, 6.55, z).castShadow = false
    const name = category
    faceAisle(
      sheet(
        5,
        0.8,
        paint(1000, 160, (c, w, h) => {
          c.fillStyle = '#fff'
          write(c, name, w / 2, h / 2 + 8, 130, w * 0.94)
        }),
        -3.86,
        6.55,
        z,
      ),
    )
    const strip = lambert(BRASS)
    const s = box(0.5, 0.02, 5.6, strip, -3.2, 0.012, z)
    s.castShadow = false
    return { boxes, lit, strip: s }
  })
  for (const z of bayZ) rack(6.6, z + 3, 5.8, [4, 3, 4])

  const plaque = (z, text, y = 5.5, width = 7, color = '#14171a') => {
    const texture = paint(1024, 180, (g, w, h) => {
      g.fillStyle = color
      g.fillRect(0, 0, w, h)
      g.fillStyle = '#fff'
      write(g, text, w / 2, h / 2 + 6, 138, w * 0.9)
    })
    faceAisle(sheet(width, 1.1, texture, -4.75, y, z, scene, true))
  }

  /* Exhibits. Each one is built around its place on the walk and returns how the camera
     sees it, and how it moves: `k` runs from 0 to 1 while the visitor is there, and
     `near` from -1 to 2 including the way in and out. */
  const hot = new T.MeshBasicMaterial({ color: BRASS })
  const exhibit = {
    // StockLedger: two robot arms, one box.
    inventory(Q) {
      put(1.5, 0.12, 2.2, LIGHT, -4.6, 1.5, Q)
      for (const s of [-1, 1]) put(1.2, 1.45, 0.12, DARK, -4.6, 0.72, Q + s * 0.9)
      const kraft = lambert(CRATES[2]),
        lastBox = box(
          1,
          0.95,
          1.1,
          [
            lambert(0xffffff, {
              map: paint(400, 360, (g, w, h) => {
                g.fillStyle = '#d1c8b6'
                g.fillRect(0, 0, w, h)
                g.fillStyle = '#14171a'
                write(g, 'Steel', w / 2, h * 0.34, 130, w * 0.8)
                write(g, 'bottle', w / 2, h * 0.68, 130, w * 0.8)
              }),
            }),
            kraft,
            kraft,
            kraft,
            kraft,
            kraft,
          ],
          -4.6,
          0,
          Q,
        )
      put(2, 0.25, 9, DARK, -5.6, 6.35, Q)
      for (const s of [-1, 1]) put(0.25, 6.4, 0.25, DARK, -6.2, 3.2, Q + s * 4.3)
      let soldOut = false
      const boardTex = paint(1100, 400, (g, w, h) => {
        g.fillStyle = '#14171a'
        g.fillRect(0, 0, w, h)
        g.textAlign = 'left'
        g.fillStyle = '#fff'
        write(g, 'Steel bottle', 50, 80, 110, 600)
        g.font = `500 50px ${SANS}`
        g.fillText(soldOut ? 'Order A  sold, −1' : 'Order A  asking for 1', 50, 205)
        g.fillStyle = soldOut ? '#e3c995' : '#fff'
        g.fillText(soldOut ? 'Order B  refused' : 'Order B  asking for 1', 50, 285)
        g.textAlign = 'center'
        g.fillStyle = soldOut ? '#c9a66b' : '#fff'
        write(g, soldOut ? '0' : '1', w - 180, h / 2 - 5, 330, 260)
        g.fillStyle = '#fff'
        g.font = `500 38px ${SANS}`
        g.fillText('in stock', w - 180, h - 42)
      })
      faceAisle(sheet(6.2, 2.25, boardTex, -4.55, 5.35, Q, scene, true))
      const gate = new T.Group()
      gate.position.set(-4.4, 0, Q - 1.05)
      scene.add(gate)
      box(1.2, 2.6, 0.2, BRASS, 0, 0, 0, gate)
      faceAisle(
        sheet(
          0.95,
          0.95,
          paint(200, 200, (g) => {
            g.fillStyle = '#14171a'
            g.beginPath()
            g.arc(100, 100, 98, 0, 7)
            g.fill()
            g.strokeStyle = '#fff'
            g.lineWidth = 15
            g.beginPath()
            g.arc(100, 82, 28, Math.PI, 0)
            g.lineTo(128, 100)
            g.moveTo(72, 82)
            g.lineTo(72, 100)
            g.stroke()
            g.fillStyle = '#fff'
            g.fillRect(58, 96, 84, 58)
          }),
          0.66,
          0.3,
          0,
          gate,
        ),
      )
      const L1 = 1.95,
        L2 = 1.85
      function arm(z0, name) {
        const g = new T.Group()
        g.position.set(-4.5, 0, z0)
        scene.add(g)
        const steel = lambert(0xe4e4df),
          dark = lambert(DARK)
        const base = add(new T.Mesh(new T.CylinderGeometry(0.5, 0.65, 0.9, 20), dark), 0, 0.45, 0, g)
        base.castShadow = true
        const limb = (len, w) => {
          const p = new T.Group()
          g.add(p)
          box(w, len, w, steel, 0, len / 2, 0, p)
          const j = new T.Mesh(new T.CylinderGeometry(w * 0.78, w * 0.78, w * 1.35, 18), dark)
          j.rotation.z = Math.PI / 2
          j.castShadow = true
          p.add(j)
          return p
        }
        const a = limb(L1, 0.34),
          b = limb(L2, 0.27)
        a.position.y = 1
        const hand = new T.Group()
        g.add(hand)
        box(0.75, 0.75, 0.12, dark, 0, 0, 0, hand)
        for (const y of [-0.32, 0.32]) box(0.6, 0.1, 0.4, BRASS, 0, y, -Math.sign(z0 - Q) * 0.2, hand)
        faceAisle(
          sheet(
            1.7,
            0.55,
            paint(400, 130, (c, w, h) => {
              c.fillStyle = '#fff'
              c.fillRect(0, 0, w, h)
              c.fillStyle = '#14171a'
              write(c, name, w / 2, h / 2 + 6, 110, w * 0.9)
            }),
            0.72,
            1.25,
            0,
            g,
          ),
        )
        return (z, y) => {
          const dz = z - z0,
            dy = y - 1,
            D = Math.min(L1 + L2 - 0.02, Math.hypot(dz, dy)),
            th = Math.atan2(dz, dy)
          const al = Math.acos(clamp((L1 * L1 + D * D - L2 * L2) / (2 * L1 * D), -1, 1)),
            q = th - Math.sign(th) * al
          const ey = 1 + L1 * Math.cos(q),
            ez = L1 * Math.sin(q)
          a.rotation.x = q
          b.position.set(0, ey, ez)
          b.rotation.x = Math.atan2(dz - ez, y - ey)
          hand.position.set(0, y, dz)
        }
      }
      const armA = arm(Q + 3.4, 'Order A'),
        armB = arm(Q - 3.4, 'Order B')
      return {
        view: [[4.6, 3.2], [-4.6, 3.3, Q], [4.2, 3.2], [-4.6, 3.3, Q]],
        move(k) {
          const reach = ramp(0.05, 0.38, k),
            lift = ramp(0.6, 0.92, k)
          const az = mix(mix(Q + 2.2, Q + 0.68, reach), Q + 1.7, lift),
            ay = mix(mix(3.3, 2.05, reach), 3.35, lift)
          armA(az, ay)
          armB(
            mix(Q - 2.2, Q - 1.45, ramp(0.1, 0.42, k)) - 0.5 * ramp(0.6, 0.9, k),
            mix(3.3, 2.15, ramp(0.1, 0.42, k)) + 0.5 * ramp(0.6, 0.9, k),
          )
          lastBox.position.y = 2.04 + (ay - 2.05) * (lift > 0 ? 1 : 0)
          lastBox.position.z = Q + (lift > 0 ? az - Q - 0.68 : 0)
          gate.position.y = mix(5, 2.1, ramp(0.12, 0.34, k))
          gate.visible = k > 0.02
          const sold = k > 0.5
          if (sold !== soldOut) {
            soldOut = sold
            boardTex.paint()
          }
        },
      }
    },
    // SleepSense: one night drawn as a glowing line.
    sleep(N) {
      const ZW = 9.6,
        stages = ['Wake', 'REM', 'N1', 'N2', 'N3'],
        lev = (n) => 5.35 - n * 1
      box(0.2, 6.2, 12.6, new T.MeshBasicMaterial({ color: 0x141c24 }), -6.3, 3.3, N + 0.5)
      const path = [
        [0, 0],
        [40, 2],
        [70, 3],
        [110, 4],
        [180, 3],
        [205, 1],
        [240, 3],
        [275, 4],
        [325, 3],
        [350, 1],
        [400, 3],
        [450, 2],
        [470, 1],
        [540, 2],
        [565, 0],
        [600, 0],
      ]
      const along = (x) => N + ZW / 2 - 1 - (x / 600) * (ZW - 1),
        segs = [],
        white = new T.MeshBasicMaterial({ color: 0xffffff })
      const faint = new T.MeshBasicMaterial({ color: 0x55636f })
      stages.forEach((s, n) => {
        const l = new T.Mesh(cube, faint)
        l.scale.set(0.02, 0.03, ZW - 1)
        add(l, -6.17, lev(n), along(300))
        faceAisle(
          sheet(
            1.5,
            0.6,
            paint(300, 120, (g, w, h) => {
              g.fillStyle = '#fff'
              g.textAlign = 'right'
              g.font = `66px ${MONO}`
              g.fillText(s, w - 10, h / 2)
            }),
            -6.1,
            lev(n),
            along(0) + 1.05,
            scene,
            true,
          ),
        )
      })
      path.slice(0, -1).forEach(([x, n], k) => {
        const [x2, n2] = path[k + 1],
          run = new T.Mesh(cube, n == 1 ? hot : white)
        scene.add(run)
        segs.push({
          m: run,
          x,
          x2,
          set: (f) => {
            const z = along(x),
              e = along(mix(x, x2, f))
            run.scale.set(0.1, n == 1 ? 0.22 : 0.13, Math.abs(e - z) + 0.13)
            run.position.set(-6, lev(n), (z + e) / 2)
          },
        })
        if (n2 != n) {
          const drop = new T.Mesh(cube, white)
          scene.add(drop)
          drop.scale.set(0.1, Math.abs(n2 - n), 0.13)
          drop.position.set(-6.01, (lev(n) + lev(n2)) / 2, along(x2))
          segs.push({ m: drop, x: x2, x2: x2, set() {} })
        }
      })
      const pen = new T.Mesh(new T.SphereGeometry(0.2, 20, 14), hot)
      scene.add(pen)
      return {
        view: [[6.2, 3.3], [-6, 3.2, N + 0.5], [5.8, 3.3], [-6, 3.2, N + 0.5]],
        move(k) {
          const x = mix(0.24, 1, ramp(0, 0.9, k)) * 600
          segs.forEach((g) => {
            g.m.visible = x > g.x || (x >= g.x && g.x == g.x2)
            if (g.m.visible) g.set(clamp((x - g.x) / (g.x2 - g.x || 1)))
          })
          let r = 0
          while (r < path.length - 2 && x >= path[r + 1][0]) r++
          pen.position.set(-5.95, lev(path[r][1]), along(x))
        },
      }
    },
    // Pedestrian detector.
    pedestrians(D) {
      put(0.2, 5.4, 15, 0xd9dad5, -8.6, 2.8, D)
      put(5.6, 0.02, 14, 0x515a62, -5, 0.012, D)
      for (let z = D - 6.3; z < D + 7; z += 1.4) put(5, 0.012, 0.7, LIGHT, -5, 0.026, z)
      const tag = paint(320, 80, (g, w, h) => {
        g.fillStyle = '#c9a66b'
        g.fillRect(0, 0, w, h)
        g.fillStyle = '#14171a'
        write(g, 'person', w / 2, h / 2 + 2, 74, w * 0.9)
      })
      const skin = [0x8d5a3b, 0xc98f67, 0x6e4530, 0xe0ae86, 0xa56f4b],
        wear = [0x3b4753, 0xeae9e4, 0x7b5b3a, 0x22282e, 0xc9a66b],
        legs = [0x22282e, 0x4c5a68, 0x2a3036, 0x87919a, 0x3b4753]
      const ball = new T.SphereGeometry(0.2, 18, 14),
        torso = new T.CapsuleGeometry(0.25, 0.5, 4, 14),
        leg = new T.CapsuleGeometry(0.1, 0.62, 3, 10)
      const people = [
        [-4, 4.6, -1],
        [-6, 2, 1],
        [-3.8, 0.1, 1],
        [-5.8, -2.4, -1],
        [-4.3, -4.6, 1],
      ].map(([x, z, dir], n) => {
        const g = new T.Group()
        g.position.set(x, 0, D + z)
        scene.add(g)
        const s = 0.94 + ((n * 37) % 5) * 0.03
        g.scale.setScalar(s * 1.15)
        const part = (geo, c, y, px = 0) => {
          const m = add(new T.Mesh(geo, lambert(c)), px, y, 0, g)
          m.castShadow = true
          return m
        }
        part(ball, skin[n], 1.72)
        part(torso, wear[n], 1.2)
        const hair = part(ball, 0x17191b, 1.78)
        hair.scale.set(1.04, 0.8, 1.04)
        const limbs = [-0.12, 0.12].map((px) => {
          const p = new T.Group()
          p.position.set(px, 0.92, 0)
          g.add(p)
          const m = add(new T.Mesh(leg, lambert(legs[n])), 0, -0.44, 0, p)
          m.castShadow = true
          return p
        })
        const arms = [-0.33, 0.33].map((px) => {
          const p = new T.Group()
          p.position.set(px, 1.48, 0)
          g.add(p)
          const m = add(new T.Mesh(leg, lambert(wear[n])), 0, -0.34, 0, p)
          m.scale.set(0.75, 0.8, 0.75)
          m.castShadow = true
          return p
        })
        const f = new T.Group()
        scene.add(f)
        const W = 1.15,
          H = 2.35
        for (const [w, h, y, z] of [
          [W, 0.07, H, 0],
          [W, 0.07, 0, 0],
          [0.07, H, H / 2, W / 2],
          [0.07, H, H / 2, -W / 2],
        ]) {
          const m = new T.Mesh(cube, hot)
          m.scale.set(0.05, h, w)
          add(m, 0, y - H / 2, z, f)
        }
        faceAisle(sheet(1.15, 0.29, tag, 0.03, H / 2 + 0.16, 0, f, true))
        return { g, f, x, z: D + z, dir, limbs, arms, n }
      })
      return {
        view: [[6.4, 3.9], [-5, 1.6, D + 0.2], [6, 3.8], [-5, 1.6, D - 0.2]],
        move(k, near) {
          people.forEach((m) => {
            const z = m.z + m.dir * (near - 0.5) * 2.2,
              w = Math.sin(z * 4.2) * 0.5
            m.g.position.z = z
            m.g.rotation.y = m.dir > 0 ? 0 : Math.PI
            m.limbs[0].rotation.x = w
            m.limbs[1].rotation.x = -w
            m.arms[0].rotation.x = -w * 0.8
            m.arms[1].rotation.x = w * 0.8
            const e = ramp(0.08 + m.n * 0.12, 0.2 + m.n * 0.12, k)
            m.f.visible = e > 0 && near < 1.4
            m.f.scale.setScalar((mix(1.7, 1, e) * m.g.scale.x) / 1.06)
            m.f.position.set(m.x + 0.55, 1.12 * m.g.scale.x, z)
          })
        },
      }
    },
    // A cutaway house with a changing repayment chart.
    loan(L) {
      put(5, 0.3, 11, DARK, -5, 0.3, L)
      put(3.2, 2.8, 3.8, LIGHT, -5, 1.85, L + 2.35)
      for (const side of [-1, 1]) {
        const slope = box(3.7, 0.22, 3, SLATE, -5, 4.05, L + 2.35 + side * 1.14)
        slope.rotation.x = side * 0.62
      }
      put(0.15, 1.9, 1, DARK, -3.36, 1.4, L + 3.15)
      put(0.15, 1.1, 1.3, 0x5f7484, -3.36, 2.05, L + 1.44)
      put(0.2, 1.1, 0.06, LIGHT, -3.27, 2.05, L + 1.44)
      put(0.2, 0.06, 1.3, LIGHT, -3.27, 2.05, L + 1.44)
      const bars = Array.from({ length: 8 }, (_, n) =>
        box(1.45, 1, 0.4, n === 7 ? BRASS : 0x566675, -4.5, 1, L - 0.95 - n * 0.52),
      )
      plaque(L, 'HOME LOAN EMI', 6)
      return {
        view: [[5, 3.85], [-4.5, 3.2, L], [4.4, 3.75], [-4.5, 3.2, L]],
        move(k) {
          bars.forEach((bar, n) => {
            const h = 0.4 + (n + 1) * 0.48 * ramp(n * 0.065, 0.5 + n * 0.065, k)
            bar.scale.y = h
            bar.position.y = 0.45 + h / 2
          })
        },
      }
    },
    // Filing drawers slide outward as a student record is selected.
    student(S) {
      const drawers = []
      for (let k = 0; k < 3; k++) {
        const z = S + (1 - k) * 2.75
        put(2.24, 4.3, 2.7, SLATE, -5.6, 2.2, z)
        for (let j = 0; j < 4; j++) {
          const drawer = new T.Group()
          drawer.position.set(-5.6, 0.66 + j * 1.03, z)
          scene.add(drawer)
          box(2.4, 0.94, 2.56, j === 2 ? BRASS : LIGHT, 0, 0, 0, drawer)
          box(0.18, 0.15, 0.78, DARK, 1.24, 0, 0, drawer)
          for (let f = 0; f < 4; f++) box(0.06, 0.7, 2, 0xd8c8a4, -0.6 + f * 0.4, 0.22, 0, drawer)
          drawers.push(drawer)
        }
      }
      plaque(S, 'STUDENT RECORDS')
      return {
        view: [[5, 3.85], [-4.5, 3.2, S], [4.4, 3.75], [-4.5, 3.2, S]],
        move(k) {
          drawers.forEach((drawer, n) => {
            drawer.position.x = -5.6 + 1.75 * ramp(0.72, 0, Math.abs(n - k * 11))
          })
        },
      }
    },
  }
  const built = EXHIBITS.map(({ id, at }) => ({ id, index: ids.indexOf(id), ...exhibit[id](zAt(at)) }))

  /* Corridor: the graduation cap, then any certificates and the public profiles */
  const SCHOOL = zAt(PLACES.school)
  const cap = new T.Group()
  scene.add(cap)
  cap.position.set(-4.8, 3.8, SCHOOL)
  add(new T.Mesh(new T.CylinderGeometry(1.45, 1.3, 1.1, 32), lambert(DARK)), 0, -0.6, 0, cap)
  const tile = box(4, 0.18, 4, 0x2a333b, 0, 0, 0, cap)
  tile.rotation.y = Math.PI / 4
  box(0.065, 0.065, 2.4, BRASS, 0, 0.16, 1.2, cap)
  box(0.065, 1.6, 0.065, BRASS, 0, -0.63, 2.4, cap)
  box(0.2, 0.56, 0.2, BRASS, 0, -1.5, 2.4, cap)
  plaque(SCHOOL, 'CLASS OF ' + EDUCATION.year, 1.2, 6)
  if (CERTIFICATIONS.length) {
    const z = zAt(PLACES.certificates)
    put(0.25, 5, 7, DARK, -5.3, 3, z)
    put(0.2, 4.6, 6.6, LIGHT, -5.1, 3, z)
    plaque(z, 'CERTIFICATIONS', 3, 5.6, '#3b4753')
  }
  const monitors = PROFILES.map(({ name }, index) => {
    const z = zAt(PLACES.profiles) + ((PROFILES.length - 1) / 2 - index) * MONITOR
    put(0.5, 2.35, 3.14, DARK, -5, 3.15, z)
    put(0.5, 1.5, 0.36, DARK, -5, 1.3, z)
    put(2, 0.15, 2.3, DARK, -5, 0.65, z)
    put(3, 0.4, 3.3, 0xaeb1ad, -5, 0.38, z)
    const screen = paint(512, 332, (ctx, w, h) => {
      ctx.fillStyle = '#111820'
      ctx.fillRect(0, 0, w, h)
      ctx.fillStyle = '#c9a66b'
      write(ctx, '</>', w / 2, 110, 150, 400)
      ctx.fillStyle = '#fff'
      write(ctx, name, w / 2, 248, 88, 450)
    })
    return faceAisle(sheet(2.96, 2.12, screen, -4.72, 3.15, z, scene, true))
  })

  /* Terrace door and the truck outside */
  const DW = 8,
    DH = 5.4
  for (const s of [-1, 1]) {
    shell(5.5, 9, 0.4, LIGHT, s * (DW / 2 + 2.75), 4.5, END)
    put(0.3, DH, 0.6, DARK, s * (DW / 2 + 0.1), DH / 2, END + 0.1)
  }
  shell(DW, 9 - DH, 0.4, LIGHT, 0, DH + (9 - DH) / 2, END)
  put(DW + 0.8, 0.4, 0.8, DARK, 0, DH + 0.15, END + 0.1)
  sheet(
    6,
    1,
    paint(1200, 200, (g, w, h) => {
      g.fillStyle = '#14171a'
      write(g, ZONES.at(-1).zone.toUpperCase(), w / 2, h / 2 + 8, 190, w * 0.9)
    }),
    0,
    DH + 1.5,
    END + 0.22,
  )
  const exit = box(DW, DH, 0.1, CONCRETE, 0, DH / 2, END + 0.3)
  exit.castShadow = false
  put(3.6, 3.6, 0.1, DARK, 0, 2.5, END - 9)
  put(4, 0.25, 9, DARK, 0, 0.62, END - 13)
  for (const s of [-1, 1]) {
    put(0.2, 3.9, 9, LIGHT, s * 1.9, 2.6, END - 9.5)
    put(1.8, 3.8, 0.12, LIGHT, s * 2.85, 2.6, END - 5)
    put(0.4, 1, 1, DARK, s * 1.5, 0.5, END - 7)
  }
  put(4, 0.2, 9, LIGHT, 0, 4.6, END - 9.5)
  for (const [x, w, h] of [
    [-26, 12, 9],
    [-13, 9, 6],
    [15, 12, 7],
    [29, 10, 11],
  ])
    put(w, h, 8, 0xb4b9b9, x, h / 2, END - 44)

  /* Draw all still objects as two instanced meshes */
  for (const parts of [still, building]) {
    const mass = new T.InstancedMesh(cube, lambert(0xffffff), parts.length),
      mat = new T.Matrix4(),
      q0 = new T.Quaternion(),
      tint = new T.Color()
    parts.forEach(([w, h, d, c, x, y, z], n) => {
      mass.setMatrixAt(n, mat.compose(V(x, y, z), q0, V(w, h, d)))
      mass.setColorAt(n, tint.set(c))
    })
    mass.castShadow = parts === still
    mass.receiveShadow = true
    mass.frustumCulled = false
    scene.add(mass)
  }

  /* ---------- Camera ---------- */
  // Each stop starts and ends with the camera at [side, height], looking at a point.
  // The plan decides how far along the walk the camera is.
  const gallery = zAt(ZONES.find(({ id }) => id === 'projects').from)
  const last = zAt(PLACES.profiles ?? PLACES.certificates ?? PLACES.school)
  const views = {
    home: [[0, 3.4], [0, 3.5, 0], [0, 3.1], [0, 2.4, -6]],
    about: [[4.2, 3.5], [-1, 1.9, P], [3.9, 3.1], [-1, 1.8, P - 1]],
    approach: [[3.4, 2.8], [-0.4, 1.7, P - 7], [3.2, 2.6], [-0.4, 1.7, P - 9.5]],
    expertise: [[4.8, 3.6], [-4.7, 3.6, bayZ[0]], [4.8, 3.6], [-4.7, 3.6, bayZ.at(-1)]],
    projects: [[1.8, 3.4], [-0.6, 2.7, gallery - 18], [1.6, 3.3], [-0.6, 2.7, gallery - 20]],
    ...Object.fromEntries(built.map(({ id, view }) => [id, view])),
    journey: [[5, 3.9], [-4.5, 3.25, SCHOOL], [4.4, 3], [-4.5, 2.6, last]],
    contact: [[2.7, 2.9], [0, 1.9, END + 4.5], [1.9, 2.5], [0, 1.9, END + 4.5]],
  }
  const shots = ids.map((id) => views[id].map(([x, y, z = 0]) => V(x, y, z)))

  // The parcel stays ahead of the camera and never turns back.
  const parcel = {
    home: (t) => mix(16, -1, ramp(0.2, 1, t)),
    about: (t) => mix(P + 4.5, P, ramp(0, 0.4, t)) - 2 * ramp(0.72, 1, t),
    approach: (t) => P - mix(5.5, 8, t),
    expertise: (t) => mix(bayZ[0], bayZ.at(-1), t) - 1.6,
    projects: (t) => zAt(EXHIBITS[0].at) + mix(5, 4, t),
    ...Object.fromEntries(EXHIBITS.map(({ id, at }) => [id, (t) => zAt(at) + mix(3.5, -3.5, t)])),
    journey: (t) => mix(SCHOOL + 3.5, last - 3.5, t),
    contact: (t) => END + mix(7.5, 6.4, t),
  }
  const pos = V(0, 0, 0),
    look = V(0, 0, 0)
  let W = 1,
    H = 1,
    frames = []

  function pose({ i, t, u }, metres) {
    const e = settle(t, stops[i].pauses)
    const a = shots[i]
    pos.lerpVectors(a[0], a[2], e)
    look.lerpVectors(a[1], a[3], e)
    let f = frames[i],
      z = parcel[ids[i]](e)
    if (u > 0) {
      const e = ramp(0, 1, u),
        b = shots[i + 1],
        g = frames[i + 1]
      pos.lerp(b[0], e)
      look.lerp(b[1], e)
      // Turn to face the way ahead between stops.
      const turn = Math.sin(Math.PI * e)
      look.x = mix(look.x, 0, turn * 0.6)
      look.z -= turn * 7
      z = mix(z, parcel[ids[i + 1]](0), e)
      f = { x: mix(f.x, g.x, e), y: mix(f.y, g.y, e), w: mix(f.w, g.w, e), h: mix(f.h, g.h, e) }
    }
    pos.z = zAt(metres)
    /* Field of view wide enough for the part of the screen the text leaves free */
    const half = Math.max((0.56 * H) / f.w, (0.4 * H) / f.h)
    cam.fov = Math.min(130, (2 * Math.atan(half) * 180) / Math.PI)
    cam.aspect = W / H
    cam.setViewOffset(W, H, W / 2 - f.x, H / 2 - f.y, W, H)
    cam.position.copy(pos)
    cam.lookAt(look)
    carton.position.z = z
  }
  function act({ i, t, u }) {
    const id = ids[i]
    const at = (name) => {
      const index = ids.indexOf(name)
      return i === index ? t : i > index ? 1 : 0
    }
    const open = 1 - 0.97 * ramp(0.08, 0.7, at('home'))
    shutter.scale.y = HIGH * open
    shutter.position.y = HIGH * (1 - open / 2)
    nameTex.repeat.y = open
    const s = at('about'),
      hit = ramp(0.45, 0.55, s) - ramp(0.62, 0.75, s)
    press.position.y = 3.1 - hit * 1.2
    stuck.forEach((m) => (m.visible = s > 0.55))

    const b = id === 'expertise' ? Math.round(t * (bays.length - 1)) : -1
    bays.forEach((y, n) => {
      const on = n == b
      y.lit.color.set(on ? 0x7a5c2c : DARK)
      y.strip.visible = on
      y.boxes.forEach(([face, plain, c]) => {
        face.color.setScalar(on ? 1 : 0.8)
        plain.color.set(c).multiplyScalar(on ? 1 : 0.8)
      })
    })

    for (const { index, move } of built) {
      const near = i === index - 1 ? u - 1 : i === index ? t + u : i < index ? -1 : 2
      move(clamp(near), near)
    }

    const c = clamp(at('journey') / 0.45)
    cap.position.y = 3.5 + Math.sin(c * Math.PI) * 1.4
    cap.rotation.y = c * Math.PI * 2
    cap.rotation.z = 0.16
    const m = ramp(0.55, 1, at('journey')) * (monitors.length - 1)
    monitors.forEach((screen, n) =>
      screen.material.color.setScalar(0.48 + 0.52 * ramp(0.8, 0, Math.abs(n - m))),
    )
    exit.position.y =
      DH / 2 + (i === ids.length - 2 ? ramp(0.3, 1, u) : id === 'contact' ? 1 : 0) * (DH - 0.2)
  }
  function light(metres) {
    const n = nightAt(metres, ZONES)
    if (n < 0.7) air.lerpColors(day, dusk, n / 0.7)
    else air.lerpColors(dusk, night, (n - 0.7) / 0.3)
    hemi.intensity = mix(2.5, 0.8, n)
    sun.intensity = mix(2.7, 0.4, n)
    glow.color.setHex(0xffffff).lerp(night, n * 0.8)
    const z = Math.round((pos.z - 5) * 2) / 2
    sun.position.set(9, 17, z + 13)
    sun.target.position.set(-1, 0, z)

    const from = (exhibit) => Math.abs(exhibit.at - metres)
    const nearest = EXHIBITS.reduce((a, b) => (from(b) < from(a) ? b : a))
    lamp.intensity = 110 * n * ramp(9, 2, from(nearest))
    lamp.position.set(2.5, 8.3, zAt(nearest.at))
    lamp.target.position.set(-5, 2, zAt(nearest.at))
  }

  let compiled
  return {
    // The slow work before the first frame. The graphics driver compiles in the background
    // and the pictures are drawn a few at a time, so the page stays responsive. Set the size
    // first: changing it later would make the page wait for all of this work to finish.
    async prepare(signal) {
      compiled = gl.compileAsync(scene, cam)
      let slice = performance.now()
      for (const picture of pictures) {
        if (signal.aborted) return
        picture.paint()
        if (performance.now() - slice < 8) continue
        await new Promise((next) => setTimeout(next))
        slice = performance.now()
      }
      await compiled
    },
    // Three.js keeps checking on the shaders until they are compiled, so they have to stay until then.
    async dispose() {
      await compiled
      scene.traverse((obj) => {
        obj.geometry?.dispose()
        obj.dispose?.()
        for (const material of [obj.material].flat()) {
          material?.map?.dispose()
          material?.dispose()
        }
      })
      gl.dispose()
    },
    resize(w, h, f) {
      W = w
      H = h
      frames = f
      gl.setDrawingBufferSize(W, H, ratio)
    },
    draw(position) {
      const metres = metresAt(position, stops)
      pose(position, metres)
      act(position)
      light(metres)
      gl.render(scene, cam)
    },
    cheaper() {
      if (ratio > 0.8) {
        ratio = Math.max(0.75, ratio * 0.8)
        gl.setDrawingBufferSize(W, H, ratio)
      }
    },
  }
}
