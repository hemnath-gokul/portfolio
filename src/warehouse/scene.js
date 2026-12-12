import * as T from 'three'
import { CERTIFICATIONS, EDUCATION, EMAIL, PROFILE, PROFILES, SKILLS } from '../utils/constants'

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const mix = (a, b, t) => a + (b - a) * t
function ramp(a, b, t) {
  const x = clamp((t - a) / (b - a))
  return x * x * (3 - 2 * x)
}

export function buildWarehouse(canvas, stops) {
  const V = (x, y, z) => new T.Vector3(x, y, z)
  const BLUE = 0x347fff,
    BLACK = 0x0d1626,
    WHITE = 0xe2edff,
    CARTONS = [0xb4c9ef, 0x95b6ed, 0xccdef8, 0x83a8df]
  const BODY = '"Instrument Sans", system-ui, sans-serif'
  const gl = new T.WebGLRenderer({ canvas, antialias: true })
  gl.shadowMap.enabled = true
  gl.shadowMap.type = T.PCFSoftShadowMap
  let ratio = Math.min(devicePixelRatio, innerWidth < 896 ? 1.2 : 1.5)

  const scene = new T.Scene(),
    cam = new T.PerspectiveCamera(50, 1, 0.1, 88)
  const day = new T.Color(0xe6f1ff),
    night = new T.Color(0x0b1428),
    air = new T.Color()
  scene.background = air
  scene.fog = new T.Fog(air, 26, 82)
  const hemi = new T.HemisphereLight(0xffffff, 0xbccff6, 2.1),
    sun = new T.DirectionalLight(0xe7f1ff, 2.3)
  sun.castShadow = true
  sun.shadow.mapSize.set(1024, 1024)
  sun.shadow.bias = -0.0006
  sun.shadow.normalBias = 0.03
  Object.assign(sun.shadow.camera, { left: -17, right: 17, top: 17, bottom: -17, near: 1, far: 50 })
  scene.add(hemi, sun, sun.target)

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
  /* Everything that never moves is collected here and drawn in one go */
  const still = [],
    put = (w, h, d, color, x, y, z) => still.push([w, h, d, color, x, y, z])

  /* Text and drawings become textures */
  const redraw = []
  function paint(w, h, draw) {
    const c = document.createElement('canvas')
    c.width = w
    c.height = h
    const t = new T.CanvasTexture(c)
    t.colorSpace = T.SRGBColorSpace
    t.anisotropy = 8
    const go = () => {
      const g = c.getContext('2d')
      g.clearRect(0, 0, w, h)
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      draw(g, w, h)
      t.needsUpdate = true
    }
    go()
    redraw.push(go)
    return t
  }
  const write = (g, s, x, y, size, max, font = BODY, weight = 700) => {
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
  const END = -198
  const wall = lambert(WHITE)
  const ground = new T.Mesh(new T.PlaneGeometry(240, 490), lambert(0xa9bbd4))
  ground.rotation.x = -Math.PI / 2
  ground.position.set(0, -0.03, -60)
  ground.receiveShadow = true
  scene.add(ground)
  const floor = new T.Mesh(new T.PlaneGeometry(19, -END), lambert(0xc5d6ed))
  floor.rotation.x = -Math.PI / 2
  floor.position.set(0, 0, END / 2)
  floor.receiveShadow = true
  scene.add(floor)
  const shell = (w, h, d, c, x, y, z) => {
    const m = box(w, h, d, c, x, y, z)
    m.castShadow = false
    return m
  }
  shell(0.3, 9, -END, wall, -9.4, 4.5, END / 2)
  shell(0.3, 9, -END, wall, 9.4, 4.5, END / 2)
  shell(19, 0.2, -END, wall, 0, 9, END / 2)
  const glow = new T.MeshBasicMaterial({ color: 0xffffff })
  for (const x of [-5, 0, 5]) {
    const m = shell(1, 0.08, -END - 4, glow, x, 8.84, END / 2)
    m.receiveShadow = false
  }
  for (let z = -6; z > END; z -= 6) {
    put(18.6, 0.3, 0.18, BLACK, 0, 8.55, z)
    for (const x of [-9.15, 9.15]) put(0.22, 8.6, 0.3, BLACK, x, 4.3, z)
  }
  for (const x of [-1.55, 1.55]) put(0.1, 0.012, -END - 16, BLUE, x, 0.006, END / 2)

  /* Front of the building and the shutter with the name on it */
  const DOOR = 12.6,
    HIGH = 6.6
  for (const s of [-1, 1]) {
    shell(9, 9.6, 0.4, wall, s * (DOOR / 2 + 4.5), 4.8, 0)
    put(0.35, HIGH + 0.3, 0.7, BLACK, s * (DOOR / 2 + 0.1), HIGH / 2, 0.1)
  }
  shell(DOOR, 9.6 - HIGH, 0.4, wall, 0, HIGH + (9.6 - HIGH) / 2, 0)
  put(31.2, 0.35, 0.7, BLACK, 0, 9.7, 0.1)
  put(DOOR + 0.9, 0.5, 0.9, BLACK, 0, HIGH + 0.2, 0.15)
  for (let x = -15.2; x <= 15.2; x += 0.8)
    if (Math.abs(x) > DOOR / 2 + 0.5) put(0.07, 9.5, 0.06, 0x7387aa, x, 4.75, 0.22)
    else put(0.07, 2.5, 0.06, 0x7387aa, x, HIGH + 1.7, 0.22)
  for (const s of [-1, 1]) {
    shell(0.055, HIGH, 0.06, glow, s * (DOOR / 2 - 0.03), HIGH / 2, 0.44)
    put(0.36, 1.1, 0.36, BLUE, s * 7.6, 0.55, 2.4)
    put(0.38, 0.16, 0.38, WHITE, s * 7.6, 0.75, 2.4)
    put(0.6, 0.35, 0.5, BLACK, s * 8.4, 5.4, 0.45)
  }
  const nameTex = paint(1536, 818, (g, w, h) => {
    const blue = g.createRadialGradient(w / 2, h, 0, w / 2, h, w * 0.78)
    blue.addColorStop(0, '#2369ed')
    blue.addColorStop(0.65, '#103376')
    blue.addColorStop(1, '#081833')
    g.fillStyle = blue
    g.fillRect(0, 0, w, h)
    g.fillStyle = '#f4f7ff'
    const [first, last] = PROFILE.name.split(' ')
    write(g, first, w / 2, h * 0.31, 300, w * 0.85)
    write(g, last + '.', w / 2, h * 0.68, 300, w * 0.85)
    for (let y = 0; y < h; y += h / 22) {
      g.fillStyle = 'rgba(4,10,22,.19)'
      g.fillRect(0, y, w, 5)
      g.fillStyle = 'rgba(187,218,255,.12)'
      g.fillRect(0, y + 5, w, 3)
    }
  })
  const shutter = box(
    DOOR - 0.3,
    HIGH,
    0.12,
    [0, 1, 2, 3]
      .map(() => lambert(0x17479c))
      .concat(new T.MeshBasicMaterial({ map: nameTex }), lambert(BLUE)),
    0,
    HIGH / 2,
    -0.34,
  )
  shutter.castShadow = false

  /* Conveyor */
  const beltTo = END + 5
  put(1.5, 0.1, 14 - beltTo, 0x233652, 0, 0.7, (14 + beltTo) / 2)
  for (const x of [-0.82, 0.82]) put(0.12, 0.2, 14 - beltTo, BLACK, x, 0.72, (14 + beltTo) / 2)
  for (let z = 13; z > beltTo; z -= 3) for (const x of [-0.78, 0.78]) put(0.09, 0.64, 0.09, BLACK, x, 0.32, z)
  for (let z = 13.6; z > beltTo; z -= 0.75) put(1.46, 0.03, 0.12, 0x617798, 0, 0.76, z)

  /* The carton you follow */
  const carton = new T.Group()
  scene.add(carton)
  box(1.15, 0.95, 1.15, BLUE, 0, 1.255, 0, carton)
  box(1.16, 0.955, 0.16, 0xa9d7ff, 0, 1.255, 0, carton)
  const stuck = []
  const label = paint(512, 340, (g, w, h) => {
    g.fillStyle = '#fff'
    g.fillRect(0, 0, w, h)
    g.fillStyle = '#09142b'
    write(g, PROFILE.name, w / 2, 62, 84, w * 0.9)
    write(g, EMAIL, w / 2, 150, 60, w * 0.9, BODY, 600)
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

  /* Receiving: a press stamps the label */
  const P = -95
  for (const x of [-1.5, 1.5]) put(0.35, 4, 0.9, BLACK, x, 2, P)
  put(3.35, 0.5, 1, BLACK, 0, 4.1, P)
  const press = new T.Group()
  press.position.set(0, 0, P)
  scene.add(press)
  box(1.3, 0.3, 1.1, BLUE, 0, 0, 0, press)
  box(0.3, 2.2, 0.3, 0x8d8580, 0, 1.2, 0, press)
  const sign = (s, z, y = 5.3) => {
    put(5, 1.1, 0.2, BLACK, -4.4, y, z)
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
  sign('RECEIVING', P - 2.5)
  put(3.2, 0.1, 1.3, 0x617798, -5, 1, P)
  for (const x of [-6.4, -3.6]) put(0.12, 1, 1.1, BLACK, x, 0.5, P)
  put(1.1, 0.7, 0.06, BLACK, -5.2, 1.55, P - 0.2)
  put(0.1, 0.3, 0.1, BLACK, -5.2, 1.15, P - 0.2)
  put(0.8, 0.04, 0.3, WHITE, -5.1, 1.07, P + 0.3)
  for (const [x, y, z, s] of [
    [-7.6, 0.5, -10, 1],
    [-7.4, 1.4, -10, 0.8],
    [-6.4, 0.45, -9.4, 0.9],
    [-7.7, 0.55, -16, 1.1],
    [4.6, 0.5, -15, 1],
    [5.8, 0.6, -15.2, 1.2],
    [5.3, 1.5, -15.1, 0.8],
  ])
    put(s, s, s, CARTONS[Math.round(s * 10) % 4], x, y, z + P + 13)

  /* Racking */
  function rack(x, z, wide, fill, levels = [1, 2.75, 4.5]) {
    for (const s of [-1, 1])
      for (const d of [-0.6, 0.6]) put(0.12, 6, 0.12, BLACK, x + d, 3, z + (s * wide) / 2)
    for (const y of levels) {
      put(1.4, 0.1, wide, 0x304662, x, y, z)
      for (const d of [-0.66, 0.66]) put(0.08, 0.2, wide, BLACK, x + d, y - 0.05, z)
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
          CARTONS[(k + n + Math.round(r * 9)) % 4],
          x,
          y + 0.05 + h / 2,
          z + ((k + 0.5 - fill[n] / 2) * wide) / fill[n],
        )
      }
    })
  }
  const bayZ = SKILLS.map((_, i) => -106 - 6 * i)
  const bays = SKILLS.map(({ category, items }, n) => {
    const z = bayZ[n]
    rack(-4.7, z, 5.8, [0, 0, 0])
    const boxes = items.map((s, k) => {
      const tint = CARTONS[(k + n) % 4],
        plain = lambert(tint)
      const face = new T.MeshBasicMaterial({
        map: paint(640, 320, (c, w, h) => {
          c.fillStyle = '#' + tint.toString(16).padStart(6, '0')
          c.fillRect(0, 0, w, h)
          c.fillStyle = 'rgba(255,255,255,.3)'
          c.fillRect(0, 0, w, 26)
          c.fillStyle = '#09142b'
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
      return [face, plain, tint]
    })
    const lit = lambert(BLACK)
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
    const strip = lambert(BLUE)
    const s = box(0.5, 0.02, 5.6, strip, -3.2, 0.012, z)
    s.castShadow = false
    return { boxes, lit, strip: s }
  })
  for (let z = -103; z > -141; z -= 6) rack(6.6, z, 5.8, [4, 3, 4])

  /* StockLedger: two robot arms, one box */
  const Q = -34
  put(1.5, 0.12, 2.2, WHITE, -4.6, 1.5, Q)
  for (const s of [-1, 1]) put(1.2, 1.45, 0.12, BLACK, -4.6, 0.72, Q + s * 0.9)
  const cartonSide = lambert(CARTONS[2]),
    lastBox = box(
      1,
      0.95,
      1.1,
      [
        lambert(0xffffff, {
          map: paint(400, 360, (g, w, h) => {
            g.fillStyle = '#b3c7eb'
            g.fillRect(0, 0, w, h)
            g.fillStyle = '#09142b'
            write(g, 'Steel', w / 2, h * 0.34, 130, w * 0.8)
            write(g, 'bottle', w / 2, h * 0.68, 130, w * 0.8)
          }),
        }),
        cartonSide,
        cartonSide,
        cartonSide,
        cartonSide,
        cartonSide,
      ],
      -4.6,
      0,
      Q,
    )
  put(2, 0.25, 9, BLACK, -5.6, 6.35, Q)
  for (const s of [-1, 1]) put(0.25, 6.4, 0.25, BLACK, -6.2, 3.2, Q + s * 4.3)
  let soldOut = false
  const boardAt = redraw.length
  const boardTex = paint(1100, 400, (g, w, h) => {
    const sold = soldOut
    g.fillStyle = '#09142b'
    g.fillRect(0, 0, w, h)
    g.textAlign = 'left'
    g.fillStyle = '#fff'
    write(g, 'Steel bottle', 50, 80, 110, 600)
    g.font = `600 52px ${BODY}`
    g.fillText(sold ? 'Order A  sold, −1' : 'Order A  asking for 1', 50, 205)
    g.fillStyle = sold ? '#a8cfff' : '#fff'
    g.fillText(sold ? 'Order B  refused' : 'Order B  asking for 1', 50, 285)
    g.textAlign = 'center'
    g.fillStyle = sold ? '#77adff' : '#fff'
    write(g, sold ? '0' : '1', w - 180, h / 2 - 5, 330, 260)
    g.fillStyle = '#fff'
    g.font = `600 38px ${BODY}`
    g.fillText('in stock', w - 180, h - 42)
  })
  faceAisle(sheet(6.2, 2.25, boardTex, -4.55, 5.35, Q, scene, true))
  const gate = new T.Group()
  gate.position.set(-4.4, 0, Q - 1.05)
  scene.add(gate)
  box(1.2, 2.6, 0.2, BLUE, 0, 0, 0, gate)
  faceAisle(
    sheet(
      0.95,
      0.95,
      paint(200, 200, (g) => {
        g.fillStyle = '#09142b'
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
    const steel = lambert(0xf2efea),
      dark = lambert(BLACK)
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
    for (const y of [-0.32, 0.32]) box(0.6, 0.1, 0.4, BLUE, 0, y, -Math.sign(z0 - Q) * 0.2, hand)
    faceAisle(
      sheet(
        1.7,
        0.55,
        paint(400, 130, (c, w, h) => {
          c.fillStyle = '#fff'
          c.fillRect(0, 0, w, h)
          c.fillStyle = '#09142b'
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

  /* SleepSense: one night drawn as a glowing line */
  const N = -16,
    ZW = 9.6,
    stages = ['Wake', 'REM', 'N1', 'N2', 'N3'],
    lev = (n) => 5.35 - n * 1
  shell(0.2, 6.2, 12.6, new T.MeshBasicMaterial({ color: 0x0c2043 }), -6.3, 3.3, N + 0.5)
  const route = [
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
  const zAt = (x) => N + ZW / 2 - 1 - (x / 600) * (ZW - 1),
    segs = [],
    white = new T.MeshBasicMaterial({ color: 0xffffff }),
    hot = new T.MeshBasicMaterial({ color: BLUE })
  const faint = new T.MeshBasicMaterial({ color: 0x23477b })
  stages.forEach((s, n) => {
    const l = new T.Mesh(cube, faint)
    l.scale.set(0.02, 0.03, ZW - 1)
    add(l, -6.17, lev(n), zAt(300))
    faceAisle(
      sheet(
        1.5,
        0.6,
        paint(300, 120, (g, w, h) => {
          g.fillStyle = '#fff'
          g.textAlign = 'right'
          g.font = `600 76px ${BODY}`
          g.fillText(s, w - 10, h / 2)
        }),
        -6.1,
        lev(n),
        zAt(0) + 1.05,
        scene,
        true,
      ),
    )
  })
  route.slice(0, -1).forEach(([x, n], k) => {
    const [x2, n2] = route[k + 1],
      run = new T.Mesh(cube, n == 1 ? hot : white)
    scene.add(run)
    segs.push({
      m: run,
      x,
      x2,
      set: (f) => {
        const z = zAt(x),
          e = zAt(mix(x, x2, f))
        run.scale.set(0.1, n == 1 ? 0.22 : 0.13, Math.abs(e - z) + 0.13)
        run.position.set(-6, lev(n), (z + e) / 2)
      },
    })
    if (n2 != n) {
      const drop = new T.Mesh(cube, white)
      scene.add(drop)
      drop.scale.set(0.1, Math.abs(n2 - n), 0.13)
      drop.position.set(-6.01, (lev(n) + lev(n2)) / 2, zAt(x2))
      segs.push({ m: drop, x: x2, x2: x2, set() {} })
    }
  })
  const pen = new T.Mesh(new T.SphereGeometry(0.2, 20, 14), hot)
  scene.add(pen)
  for (const s of [-1, 1]) rack(-6.6, N + 0.5 + s * 8.6, 4, [3, 2, 3])

  /* Pedestrian detector */
  const D = -50.5
  put(0.2, 5.4, 15, 0x6883ab, -8.6, 2.8, D)
  put(5.6, 0.02, 14, 0x28364f, -5, 0.012, D)
  for (let z = D - 6.3; z < D + 7; z += 1.4) put(5, 0.012, 0.7, WHITE, -5, 0.026, z)
  const tag = paint(320, 80, (g, w, h) => {
    g.fillStyle = '#77adff'
    g.fillRect(0, 0, w, h)
    g.fillStyle = '#09142b'
    write(g, 'person', w / 2, h / 2 + 2, 74, w * 0.9)
  })
  const skin = [0x8d5a3b, 0xc98f67, 0x6e4530, 0xe0ae86, 0xa56f4b],
    wear = [0x24346f, 0xf2efea, 0x8a2f1a, 0x2b2522, 0xc9a24b],
    legs = [0x2b2522, 0x3d4a78, 0x2b2522, 0x8d8580, 0x24346f]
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
    const hair = part(ball, 0x1b1614, 1.78)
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

  // Place the new exhibits along the conveyor, facing the camera in the aisle.
  const LOAN = -66,
    RECORDS = -80,
    CODE = -149,
    SCHOOL = -163,
    CERT = -177
  const plaque = (z, text, y = 5.5, width = 7, color = '#09142b') => {
    const texture = paint(1024, 180, (g, w, h) => {
      g.fillStyle = color
      g.fillRect(0, 0, w, h)
      g.fillStyle = '#fff'
      write(g, text, w / 2, h / 2 + 6, 138, w * 0.9)
    })
    faceAisle(sheet(width, 1.1, texture, -4.75, y, z, scene, true))
  }
  // A cutaway house with a changing repayment chart.
  put(5, 0.3, 11, BLACK, -5, 0.3, LOAN)
  put(3.2, 2.8, 3.8, WHITE, -5, 1.85, LOAN + 2.35)
  for (const side of [-1, 1]) {
    const slope = box(3.7, 0.22, 3, BLUE, -5, 4.05, LOAN + 2.35 + side * 1.14)
    slope.rotation.x = side * 0.62
  }
  put(0.15, 1.9, 1, BLACK, -3.36, 1.4, LOAN + 3.15)
  put(0.15, 1.1, 1.3, 0x357680, -3.36, 2.05, LOAN + 1.44)
  put(0.2, 1.1, 0.06, WHITE, -3.27, 2.05, LOAN + 1.44)
  put(0.2, 0.06, 1.3, WHITE, -3.27, 2.05, LOAN + 1.44)
  const bars = Array.from({ length: 8 }, (_, n) =>
    box(1.45, 1, 0.4, n === 7 ? BLUE : 0x7d9bcd, -4.5, 1, LOAN - 0.95 - n * 0.52),
  )
  plaque(LOAN, 'HOME LOAN  /  EMI', 6)
  // Filing drawers slide outward as a student record is selected.
  const drawers = []
  for (let k = 0; k < 3; k++) {
    const z = RECORDS + (1 - k) * 2.75
    put(2.24, 4.3, 2.7, 0x23395a, -5.6, 2.2, z)
    for (let j = 0; j < 4; j++) {
      const drawer = new T.Group()
      drawer.position.set(-5.6, 0.66 + j * 1.03, z)
      scene.add(drawer)
      box(2.4, 0.94, 2.56, j === 2 ? BLUE : 0xebeaf6, 0, 0, 0, drawer)
      box(0.18, 0.15, 0.78, BLACK, 1.24, 0, 0, drawer)
      for (let f = 0; f < 4; f++) box(0.06, 0.7, 2, 0x91b9ff, -0.6 + f * 0.4, 0.22, 0, drawer)
      drawers.push(drawer)
    }
  }
  plaque(RECORDS, 'STUDENT RECORDS')
  // Repository terminals, followed by the graduation display.
  const monitors = PROFILES.map(({ name }, index) => {
    const z = CODE + 3.35 - index * 3.35
    put(0.5, 2.35, 3.14, BLACK, -5, 3.15, z)
    put(0.5, 1.5, 0.36, BLACK, -5, 1.3, z)
    put(2, 0.15, 2.3, BLACK, -5, 0.65, z)
    put(3, 0.4, 3.3, 0xb3c7eb, -5, 0.38, z)
    const screen = paint(512, 332, (ctx, w, h) => {
      ctx.fillStyle = '#14233e'
      ctx.fillRect(0, 0, w, h)
      ctx.fillStyle = '#77adff'
      write(ctx, '</>', w / 2, 110, 150, 400)
      ctx.fillStyle = '#fff'
      write(ctx, name, w / 2, 248, 88, 450)
    })
    return faceAisle(sheet(2.96, 2.12, screen, -4.72, 3.15, z, scene, true))
  })
  const cap = new T.Group()
  scene.add(cap)
  cap.position.set(-4.8, 3.8, SCHOOL)
  add(new T.Mesh(new T.CylinderGeometry(1.45, 1.3, 1.1, 32), lambert(BLACK)), 0, -0.6, 0, cap)
  const tile = box(4, 0.18, 4, 0x4664a6, 0, 0, 0, cap)
  tile.rotation.y = Math.PI / 4
  box(0.065, 0.065, 2.4, BLUE, 0, 0.16, 1.2, cap)
  box(0.065, 1.6, 0.065, BLUE, 0, -0.63, 2.4, cap)
  box(0.2, 0.56, 0.2, BLUE, 0, -1.5, 2.4, cap)
  plaque(SCHOOL, 'CLASS OF ' + EDUCATION.year, 1.2, 6)
  if (CERTIFICATIONS.length) {
    put(0.25, 5, 7, BLACK, -5.3, 3, CERT)
    put(0.2, 4.6, 6.6, WHITE, -5.1, 3, CERT)
    plaque(CERT, 'CERTIFICATIONS', 3, 5.6, '#253449')
  }
  for (let z = -143; z > -190; z -= 6) rack(6.6, z, 5.8, [4, 3, 4])

  /* Dispatch door and the truck outside */
  const DW = 8,
    DH = 5.4
  for (const s of [-1, 1]) {
    shell(5.5, 9, 0.4, wall, s * (DW / 2 + 2.75), 4.5, END)
    put(0.3, DH, 0.6, BLACK, s * (DW / 2 + 0.1), DH / 2, END + 0.1)
  }
  shell(DW, 9 - DH, 0.4, wall, 0, DH + (9 - DH) / 2, END)
  put(DW + 0.8, 0.4, 0.8, BLACK, 0, DH + 0.15, END + 0.1)
  sheet(
    6,
    1,
    paint(1200, 200, (g, w, h) => {
      g.fillStyle = '#09142b'
      write(g, 'DISPATCH', w / 2, h / 2 + 8, 190, w * 0.9)
    }),
    0,
    DH + 1.5,
    END + 0.22,
  )
  const exit = box(DW, DH, 0.1, 0x8096ba, 0, DH / 2, END + 0.3)
  exit.castShadow = false
  put(3.6, 3.6, 0.1, 0x101c2d, 0, 2.5, END - 9)
  put(4, 0.25, 9, BLACK, 0, 0.62, END - 13)
  for (const s of [-1, 1]) {
    put(0.2, 3.9, 9, WHITE, s * 1.9, 2.6, END - 9.5)
    put(1.8, 3.8, 0.12, WHITE, s * 2.85, 2.6, END - 5)
    put(0.4, 1, 1, BLACK, s * 1.5, 0.5, END - 7)
  }
  put(4, 0.2, 9, WHITE, 0, 4.6, END - 9.5)
  for (const [x, w, h] of [
    [-26, 12, 9],
    [-13, 9, 6],
    [15, 12, 7],
    [29, 10, 11],
  ])
    put(w, h, 8, 0xc3cdd2, x, h / 2, END - 44)

  /* Draw all still objects as one instanced mesh */
  const mass = new T.InstancedMesh(cube, lambert(0xffffff), still.length),
    mat = new T.Matrix4(),
    q0 = new T.Quaternion(),
    tint = new T.Color()
  still.forEach(([w, h, d, c, x, y, z], n) => {
    mass.setMatrixAt(n, mat.compose(V(x, y, z), q0, V(w, h, d)))
    mass.setColorAt(n, tint.set(c))
  })
  mass.castShadow = mass.receiveShadow = true
  mass.frustumCulled = false
  scene.add(mass)

  /* ---------- Camera route: [position, look at] at the start and end of each stop ---------- */
  const key = (a, b, c, d) => [V(...a), V(...b), V(...c), V(...d)]
  const station = (z, y = 3.2) =>
    key([5, y + 0.65, z + 1.25], [-4.5, y, z], [4.4, y + 0.55, z - 0.9], [-4.5, y, z])
  const shots = {
    home: key([0, 3.4, 15.5], [0, 3.5, 0], [0, 3.1, 9], [0, 2.4, -6]),
    sleep: key([4.4, 3.2, N + 1], [-6, 3.3, N + 0.8], [4.4, 3.2, N + 0.7], [-6, 3.3, N + 0.6]),
    inventory: key([4.6, 3.2, Q], [-4.6, 3.3, Q], [4.2, 3.2, Q], [-4.6, 3.3, Q]),
    pedestrians: key([4.6, 3.7, D + 0.6], [-5, 1.5, D + 0.2], [4.2, 3.6, D - 0.4], [-5, 1.5, D - 0.2]),
    loan: station(LOAN),
    student: station(RECORDS),
    about: key([4.2, 3.5, P + 6.8], [-1, 1.9, P], [3.9, 3.1, P + 5.6], [-1, 1.8, P - 1]),
    skills: key([4.8, 3.6, bayZ[0]], [-4.7, 3.6, bayZ[0]], [4.8, 3.6, bayZ.at(-1)], [-4.7, 3.6, bayZ.at(-1)]),
    coding: station(CODE, 2.5),
    education: station(SCHOOL, 3.25),
    certifications: station(CERT),
    contact: key([2.7, 2.9, END + 11.6], [0, 1.9, END + 4.5], [1.9, 2.5, END + 10.2], [0, 1.9, END + 4.5]),
  }
  const R = stops.map((id) => shots[id] ?? shots.inventory)
  function parcelZ(i, t) {
    const id = stops[i]
    if (id === 'home') return mix(8.2, -1, ramp(0.35, 1, t))
    if (id === 'about') return mix(P + 4.5, P, ramp(0, 0.4, t)) - 2 * ramp(0.72, 1, t)
    if (id === 'skills') return mix(bayZ[0], bayZ.at(-1), t) - 1.6
    if (id === 'contact') return END + mix(7.5, 6.4, t)
    return R[i][1].z + mix(3.5, -3.5, t)
  }
  const pos = V(0, 0, 0),
    look = V(0, 0, 0)
  let W = 1,
    H = 1,
    frames = [],
    sold = null

  function pose({ i, t, u }) {
    const a = R[i]
    // Pause in front of each labelled shelf before travelling to the next.
    if (stops[i] === 'skills') {
      const slot = t * (bays.length - 1)
      const start = Math.floor(slot)
      t = (start + ramp(0.25, 0.75, slot - start)) / (bays.length - 1)
    }
    pos.lerpVectors(a[0], a[2], t)
    look.lerpVectors(a[1], a[3], t)
    let f = frames[i],
      z = parcelZ(i, t)
    if (u > 0) {
      const e = ramp(0, 1, u),
        b = R[i + 1],
        g = frames[i + 1]
      pos.lerp(b[0], e)
      look.lerp(b[1], e)
      z = mix(z, parcelZ(i + 1, 0), e)
      f = { x: mix(f.x, g.x, e), y: mix(f.y, g.y, e), w: mix(f.w, g.w, e), h: mix(f.h, g.h, e) }
    }
    /* Field of view wide enough for the part of the screen the panel leaves free */
    const half = Math.max((0.56 * H) / f.w, (0.4 * H) / f.h)
    cam.fov = Math.min(130, (2 * Math.atan(half) * 180) / Math.PI)
    cam.aspect = W / H
    cam.setViewOffset(W, H, W / 2 - f.x, H / 2 - f.y, W, H)
    cam.position.copy(pos)
    cam.lookAt(look)
    carton.position.z = z
  }
  function act({ i, t, u }) {
    const at = (id) => {
      const index = stops.indexOf(id)
      return i === index ? t : i > index ? 1 : 0
    }
    bars.forEach((bar, n) => {
      const h = 0.4 + (n + 1) * 0.48 * ramp(n * 0.065, 0.5 + n * 0.065, at('loan'))
      bar.scale.y = h
      bar.position.y = 0.45 + h / 2
    })
    drawers.forEach((drawer, n) => {
      drawer.position.x = -5.6 + 1.75 * ramp(0.72, 0, Math.abs(n - at('student') * 11))
    })
    monitors.forEach((screen, n) =>
      screen.material.color.setScalar(0.48 + 0.52 * ramp(0.8, 0, Math.abs(n - at('coding') * 2))),
    )
    cap.position.y = 3.5 + Math.sin(at('education') * Math.PI) * 1.4
    cap.rotation.y = at('education') * Math.PI * 2
    cap.rotation.z = 0.16

    const open = 1 - 0.97 * ramp(0.08, 0.7, at('home'))
    shutter.scale.y = HIGH * open
    shutter.position.y = HIGH * (1 - open / 2)
    nameTex.repeat.y = open
    const s = at('about'),
      hit = ramp(0.45, 0.55, s) - ramp(0.62, 0.75, s)
    press.position.y = 3.1 - hit * 1.2
    stuck.forEach((m) => (m.visible = s > 0.55))
    const b = stops[i] === 'skills' ? Math.round(t * (bays.length - 1)) : -1
    bays.forEach((y, n) => {
      const on = n == b
      y.lit.color.set(on ? 0x175cf0 : BLACK)
      y.strip.visible = on
      y.boxes.forEach(([face, plain, c]) => {
        face.color.setScalar(on ? 1 : 0.8)
        plain.color.set(c).multiplyScalar(on ? 1 : 0.8)
      })
    })

    const k = at('inventory'),
      reach = ramp(0.05, 0.38, k),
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
    const now = k > 0.5
    if (now != sold) {
      sold = soldOut = now
      redraw[boardAt]()
    }

    const x = mix(0.24, 1, ramp(0, 0.9, at('sleep'))) * 600
    segs.forEach((g) => {
      g.m.visible = x > g.x || (x >= g.x && g.x == g.x2)
      if (g.m.visible) g.set(clamp((x - g.x) / (g.x2 - g.x || 1)))
    })
    let r = 0
    while (r < route.length - 2 && x >= route[r + 1][0]) r++
    pen.position.set(-5.95, lev(route[r][1]), zAt(x))

    const d =
      at('pedestrians') + (stops[i] === 'inventory' ? u - 1 : 0) + (stops[i] === 'pedestrians' ? u : 0)
    people.forEach((m) => {
      const z = m.z + m.dir * (d - 0.5) * 2.2,
        w = Math.sin(z * 4.2) * 0.5
      m.g.position.z = z
      m.g.rotation.y = m.dir > 0 ? 0 : Math.PI
      m.limbs[0].rotation.x = w
      m.limbs[1].rotation.x = -w
      m.arms[0].rotation.x = -w * 0.8
      m.arms[1].rotation.x = w * 0.8
      const e = ramp(0.08 + m.n * 0.12, 0.2 + m.n * 0.12, at('pedestrians'))
      m.f.visible = e > 0
      m.f.scale.setScalar((mix(1.7, 1, e) * m.g.scale.x) / 1.06)
      m.f.position.set(m.x + 0.55, 1.12 * m.g.scale.x, z)
    })
    exit.position.y =
      DH / 2 + (i === stops.length - 2 ? ramp(0.3, 1, u) : stops[i] === 'contact' ? 1 : 0) * (DH - 0.2)
  }
  function light() {
    const n = Math.max(dark ? 0.7 : 0, ramp(12, 5, Math.abs(pos.z - N)))
    air.lerpColors(day, night, dark ? 1 : n)
    scene.fog.color.copy(air)
    wall.color.setHex(dark ? 0x253957 : WHITE)
    ground.material.color.setHex(dark ? 0x1d2b43 : 0xa9bbd4)
    floor.material.color.setHex(dark ? 0x293e60 : 0xc5d6ed)
    hemi.intensity = mix(2.5, 0.8, n)
    sun.intensity = mix(2.7, 0.4, n)
    glow.color.setHex(dark ? 0x66afff : 0x1f61ea)
    const z = Math.round((pos.z - 5) * 2) / 2
    sun.position.set(9, 17, z + 13)
    sun.target.position.set(-1, 0, z)
  }
  let dark = false
  const api = {
    dispose() {
      scene.traverse((obj) => {
        obj.geometry?.dispose()
        for (const material of [obj.material].flat()) {
          material?.map?.dispose()
          material?.dispose()
        }
      })
      sun.shadow.dispose()
      gl.dispose()
    },
    resize(w, h, f) {
      W = w
      H = h
      frames = f
      gl.setPixelRatio(ratio)
      gl.setSize(W, H, false)
    },
    draw(at, nightMode) {
      dark = nightMode
      pose(at)
      act(at)
      light()
      gl.render(scene, cam)
    },
    cheaper() {
      if (ratio > 0.8) {
        ratio = Math.max(0.75, ratio * 0.8)
        gl.setPixelRatio(ratio)
        gl.setSize(W, H, false)
      }
    },
  }
  return api
}
