import * as T from 'three'
import { clamp, mix, ramp } from '../../route'
import { BRASS, CRATES, DARK, LIGHT, lambert } from '../materials'

// StockLedger: two orders reach for the last bottle, and a lock lets only one of them have it.
export function inventory(kit, Q) {
  const { scene, add, box, put, paint, write, sheet, faceAisle, SANS } = kit
  put(1.5, 0.12, 2.2, LIGHT, -4.6, 1.5, Q)
  for (const s of [-1, 1]) put(1.2, 1.45, 0.12, DARK, -4.6, 0.72, Q + s * 0.9)
  const carton = paint(400, 360, (g, w, h) => {
    g.fillStyle = '#d1c8b6'
    g.fillRect(0, 0, w, h)
    g.fillStyle = '#14171a'
    write(g, 'Steel', w / 2, h * 0.34, 130, w * 0.8)
    write(g, 'bottle', w / 2, h * 0.68, 130, w * 0.8)
  })
  const kraft = lambert(CRATES[2])
  const front = lambert(0xffffff, { map: carton })
  const bottle = box(1, 0.95, 1.1, [front, kraft, kraft, kraft, kraft, kraft], -4.6, 0, Q)

  put(2, 0.25, 9, DARK, -5.6, 6.35, Q)
  for (const s of [-1, 1]) put(0.25, 6.4, 0.25, DARK, -6.2, 3.2, Q + s * 4.3)
  let soldOut = false
  const board = paint(1100, 400, (g, w, h) => {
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
  faceAisle(sheet(6.2, 2.25, board, -4.55, 5.35, Q, scene, true))

  const gate = new T.Group()
  gate.position.set(-4.4, 0, Q - 1.05)
  scene.add(gate)
  box(1.2, 2.6, 0.2, BRASS, 0, 0, 0, gate)
  const lock = paint(200, 200, (g) => {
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
  })
  faceAisle(sheet(0.95, 0.95, lock, 0.66, 0.3, 0, gate))

  // A robot arm. Returns a function that moves its hand to a place, given as z and height.
  const UPPER = 1.95
  const LOWER = 1.85
  function arm(z0, name) {
    const group = new T.Group()
    group.position.set(-4.5, 0, z0)
    scene.add(group)
    const steel = lambert(0xe4e4df)
    const dark = lambert(DARK)
    const base = add(new T.Mesh(new T.CylinderGeometry(0.5, 0.65, 0.9, 20), dark), 0, 0.45, 0, group)
    base.castShadow = true
    function limb(length, wide) {
      const part = new T.Group()
      group.add(part)
      box(wide, length, wide, steel, 0, length / 2, 0, part)
      const joint = new T.Mesh(new T.CylinderGeometry(wide * 0.78, wide * 0.78, wide * 1.35, 18), dark)
      joint.rotation.z = Math.PI / 2
      joint.castShadow = true
      part.add(joint)
      return part
    }
    const upper = limb(UPPER, 0.34)
    const lower = limb(LOWER, 0.27)
    upper.position.y = 1
    const hand = new T.Group()
    group.add(hand)
    box(0.75, 0.75, 0.12, dark, 0, 0, 0, hand)
    for (const y of [-0.32, 0.32]) box(0.6, 0.1, 0.4, BRASS, 0, y, -Math.sign(z0 - Q) * 0.2, hand)
    const tag = paint(400, 130, (g, w, h) => {
      g.fillStyle = '#fff'
      g.fillRect(0, 0, w, h)
      g.fillStyle = '#14171a'
      write(g, name, w / 2, h / 2 + 6, 110, w * 0.9)
    })
    faceAisle(sheet(1.7, 0.55, tag, 0.72, 1.25, 0, group))
    // The elbow follows from the lengths of the two limbs.
    return (z, y) => {
      const dz = z - z0
      const dy = y - 1
      const reach = Math.min(UPPER + LOWER - 0.02, Math.hypot(dz, dy))
      const towards = Math.atan2(dz, dy)
      const bend = Math.acos(clamp((UPPER ** 2 + reach ** 2 - LOWER ** 2) / (2 * UPPER * reach), -1, 1))
      const lean = towards - Math.sign(towards) * bend
      const elbow = { y: 1 + UPPER * Math.cos(lean), z: UPPER * Math.sin(lean) }
      upper.rotation.x = lean
      lower.position.set(0, elbow.y, elbow.z)
      lower.rotation.x = Math.atan2(dz - elbow.z, y - elbow.y)
      hand.position.set(0, y, dz)
    }
  }
  const armA = arm(Q + 3.4, 'Order A')
  const armB = arm(Q - 3.4, 'Order B')

  return {
    view: [[4.6, 3.2], [-4.6, 3.3, Q], [4.2, 3.2], [-4.6, 3.3, Q]],
    move(k) {
      const reach = ramp(0.05, 0.38, k)
      const lift = ramp(0.6, 0.92, k)
      const az = mix(mix(Q + 2.2, Q + 0.68, reach), Q + 1.7, lift)
      const ay = mix(mix(3.3, 2.05, reach), 3.35, lift)
      armA(az, ay)
      const near = ramp(0.1, 0.42, k)
      const away = 0.5 * ramp(0.6, 0.9, k)
      armB(mix(Q - 2.2, Q - 1.45, near) - away, mix(3.3, 2.15, near) + away)
      bottle.position.y = 2.04 + (lift > 0 ? ay - 2.05 : 0)
      bottle.position.z = Q + (lift > 0 ? az - Q - 0.68 : 0)
      gate.position.y = mix(5, 2.1, ramp(0.12, 0.34, k))
      gate.visible = k > 0.02
      const sold = k > 0.5
      if (sold !== soldOut) {
        soldOut = sold
        board.paint()
      }
    },
  }
}
